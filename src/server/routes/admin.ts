import { Router } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { asc, count, desc, eq, isNull } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../../db/index.ts';
import {
  articles,
  auditLogs,
  contentSources,
  districts,
  divisions,
  historicalEvents,
  historicalPeriods,
  historicalPlaces,
  languages,
  localUnits,
  mediaAssets,
  personalities,
  placeTimelineEvents,
  quizAttempts,
  quizCategories,
  quizQuestions,
  siteSettings,
  sources,
  translations,
  travelItineraries,
  travelReviews,
  userContributions,
  users,
} from '../../db/schema.ts';
import { ADMIN_PANEL_ROLES, AuthRequest, requireAuth, requireRole } from '../../middleware/auth.ts';
import { runAiTranslation, runResearchAssistant } from '../ai.ts';
import { getPerformanceSnapshot, invalidateCache } from '../cache.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOADS_ROOT = path.resolve(__dirname, '../../../public/uploads');

const router = Router();

router.use(requireAuth);
router.use(requireRole(ADMIN_PANEL_ROLES));

function isSafeMediaUrl(url: string | null | undefined): boolean {
  if (!url) return true;
  const trimmed = url.trim();
  if (!trimmed) return true;
  return (
    trimmed.startsWith('/') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://')
  );
}

function sanitizeServerHtml(raw: string | null | undefined): string | null {
  if (!raw || !raw.trim()) return null;
  let clean = raw
    .replace(/<(script|iframe|object|embed|form|style|link|meta|base|svg|math|applet|template)[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<(script|iframe|object|embed|form|style|link|meta|base|svg|math|applet|template)[^>]*\/?>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src)\s*=\s*(["'])\s*(?:javascript|vbscript|data\s*:\s*text\/html)[^"']*\2/gi, '$1="#"')
    .replace(/style\s*=\s*(["'])([\s\S]*?)\1/gi, (_m, q, css) => {
      const safeCss = String(css)
        .replace(/expression\s*\(/gi, '')
        .replace(/javascript\s*:/gi, '')
        .replace(/vbscript\s*:/gi, '')
        .replace(/@import/gi, '')
        .replace(/url\s*\([^)]*\)/gi, '');
      return `style=${q}${safeCss}${q}`;
    });
  if (clean.length > 50_000) clean = clean.slice(0, 50_000);
  return clean.trim() || null;
}

function detectImageExtension(buf: Buffer): '.jpg' | '.png' | '.webp' | '.gif' | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return '.jpg';
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return '.png';
  const ascii4 = buf.subarray(0, 4).toString('ascii');
  const ascii6 = buf.subarray(0, 6).toString('ascii');
  if (ascii6 === 'GIF87a' || ascii6 === 'GIF89a') return '.gif';
  if (ascii4 === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP') return '.webp';
  return null;
}

function sanitizeChaptersPayload(chapters: any[] | null | undefined) {
  if (!Array.isArray(chapters)) return chapters;
  return chapters.slice(0, 40).map((ch, idx) => ({
    id: String(ch?.id || `sec-${idx + 1}`).slice(0, 64),
    key: String(ch?.key || `custom_${idx + 1}`).slice(0, 64),
    titleBn: String(ch?.titleBn || '').slice(0, 300),
    titleEn: String(ch?.titleEn || ch?.titleBn || '').slice(0, 300),
    contentBn: String(ch?.contentBn || '').slice(0, 20000),
    contentEn: ch?.contentEn ? String(ch.contentEn).slice(0, 20000) : '',
    htmlContent: sanitizeServerHtml(ch?.htmlContent),
    sectionStyle: ['editorial', 'highlight_card', 'timeline_note', 'fact_grid', 'custom_html'].includes(
      String(ch?.sectionStyle || '')
    )
      ? String(ch.sectionStyle)
      : 'editorial',
    sortOrder: Number.isFinite(Number(ch?.sortOrder)) ? Number(ch.sortOrder) : idx + 1,
    visible: ch?.visible !== false,
  }));
}

// 0. Secure Admin Image Upload (Magic-byte verified JPEG/PNG/WebP/GIF, max 4MB binary)
router.post('/upload-image', requireRole(['super_admin', 'admin', 'editor', 'researcher']), async (req: AuthRequest, res) => {
  try {
    const schema = z.object({
      dataUrl: z.string().min(30).max(6_200_000),
      label: z.string().max(120).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid image upload payload (max 4MB image supported).' });
    }

    const match = /^data:image\/(?:jpeg|jpg|png|webp|gif);base64,([A-Za-z0-9+/=\s]+)$/i.exec(
      parsed.data.dataUrl.trim()
    );
    if (!match) {
      return res.status(400).json({ error: 'Only JPEG, PNG, WebP, or GIF image uploads are permitted.' });
    }

    const buffer = Buffer.from(match[1], 'base64');
    if (buffer.length === 0 || buffer.length > 4 * 1024 * 1024) {
      return res.status(400).json({ error: 'Image size must be under 4 MB.' });
    }

    const ext = detectImageExtension(buffer);
    if (!ext) {
      return res.status(400).json({ error: 'Uploaded file failed image signature verification.' });
    }

    fs.mkdirSync(UPLOADS_ROOT, { recursive: true });
    const filename = `place-${Date.now()}-${crypto.randomBytes(8).toString('hex')}${ext}`;
    const targetPath = path.resolve(UPLOADS_ROOT, filename);
    const rootWithSep = UPLOADS_ROOT.endsWith(path.sep) ? UPLOADS_ROOT : UPLOADS_ROOT + path.sep;
    if (!targetPath.startsWith(rootWithSep)) {
      return res.status(400).json({ error: 'Invalid upload destination.' });
    }

    await fs.promises.writeFile(targetPath, buffer);
    const publicUrl = `/uploads/${filename}`;
    await logAudit(req, 'UPLOAD_IMAGE', 'media', filename, { bytes: buffer.length, label: parsed.data.label || null });
    res.status(201).json({ url: publicUrl, bytes: buffer.length });
  } catch (error) {
    console.error('Admin image upload error:', error);
    res.status(500).json({ error: 'Failed to save uploaded image.' });
  }
});

async function logAudit(
  req: AuthRequest,
  action: string,
  entityType: string,
  entityId?: string | number,
  details?: Record<string, any>
) {
  try {
    await db.insert(auditLogs).values({
      userId: req.dbUser?.id || null,
      userEmail: req.dbUser?.email || null,
      action,
      entityType,
      entityId: entityId !== undefined ? String(entityId) : null,
      details: details || null,
    });
  } catch (err) {
    console.error('Audit log insert failed:', err);
  }
}

// 1. Admin Dashboard Overview (with Quiz, Travel & Review KPIs)
router.get('/overview', async (_req, res) => {
  try {
    const [
      divCount,
      distCount,
      unitCount,
      placeCount,
      articleList,
      userCount,
      contribList,
      transList,
      sourceList,
      recentAudits,
      mediaCount,
      quizQCount,
      quizAttemptCount,
      reviewList,
      itineraryCount,
    ] = await Promise.all([
      db.select({ value: count() }).from(divisions),
      db.select({ value: count() }).from(districts),
      db.select({ value: count() }).from(localUnits),
      db.select({ value: count() }).from(historicalPlaces),
      db.select().from(articles),
      db.select({ value: count() }).from(users),
      db.select().from(userContributions).orderBy(desc(userContributions.createdAt)),
      db.select().from(translations).orderBy(desc(translations.updatedAt)),
      db.select().from(sources),
      db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(25),
      db.select({ value: count() }).from(mediaAssets),
      db.select({ value: count() }).from(quizQuestions),
      db.select({ value: count() }).from(quizAttempts),
      db.select().from(travelReviews).orderBy(desc(travelReviews.createdAt)),
      db.select({ value: count() }).from(travelItineraries),
    ]);

    const publishedArticles = articleList.filter((a) => a.status === 'published').length;
    const draftArticles = articleList.filter((a) => a.status === 'draft').length;
    const pendingTravelReviews = reviewList.filter((r) => r.status === 'pending' || r.reportCount > 0).length;
    const pendingReviews =
      contribList.filter((c) => c.status === 'pending' || c.status === 'under_review').length +
      transList.filter((t) => t.reviewStatus === 'pending_review').length +
      pendingTravelReviews;

    res.json({
      metrics: {
        divisions: Number(divCount[0]?.value || 0),
        districts: Number(distCount[0]?.value || 0),
        localUnits: Number(unitCount[0]?.value || 0),
        places: Number(placeCount[0]?.value || 0),
        articlesTotal: articleList.length,
        publishedArticles,
        draftArticles,
        users: Number(userCount[0]?.value || 0),
        contributionsTotal: contribList.length,
        pendingContributions: contribList.filter((c) => c.status === 'pending').length,
        pendingTranslations: transList.filter((t) => t.reviewStatus === 'pending_review').length,
        approvedTranslations: transList.filter((t) => t.reviewStatus === 'approved').length,
        pendingReviews,
        pendingTravelReviews,
        totalTravelReviews: reviewList.length,
        totalItineraries: Number(itineraryCount[0]?.value || 0),
        quizQuestionsTotal: Number(quizQCount[0]?.value || 0),
        quizAttemptsTotal: Number(quizAttemptCount[0]?.value || 0),
        sourcesTotal: sourceList.length,
        verifiedSources: sourceList.filter((s) => s.verificationStatus === 'verified').length,
        mediaTotal: Number(mediaCount[0]?.value || 0),
      },
      recentContributions: contribList.slice(0, 10),
      recentAudits,
    });
  } catch (error) {
    console.error('Admin overview error:', error);
    res.status(500).json({ error: 'Failed to load admin overview.' });
  }
});

// 1b. Performance Monitoring Dashboard (Live Telemetry + Phase 1/2 Audit Report)
router.get('/performance', async (_req, res) => {
  try {
    res.json(getPerformanceSnapshot());
  } catch (error) {
    console.error('Admin performance telemetry error:', error);
    res.status(500).json({ error: 'Failed to load performance metrics.' });
  }
});

// 1c. BongoAtlas Research Coverage & Verification Audit Dashboard (100% Real PostgreSQL Metrics)
router.get('/research-coverage', async (_req, res) => {
  try {
    const [
      divList,
      distList,
      unitList,
      placeList,
      personList,
      periodList,
      eventList,
      articleList,
      sourceList,
      contentSourceList,
      transList,
      contribList,
    ] = await Promise.all([
      db.select().from(divisions).orderBy(asc(divisions.id)),
      db.select().from(districts).orderBy(asc(districts.nameEn)),
      db.select().from(localUnits),
      db.select().from(historicalPlaces).where(isNull(historicalPlaces.deletedAt)),
      db.select().from(personalities),
      db.select().from(historicalPeriods),
      db.select().from(historicalEvents),
      db.select().from(articles),
      db.select().from(sources),
      db.select().from(contentSources),
      db.select().from(translations),
      db.select().from(userContributions),
    ]);

    const citedSet = new Set(contentSourceList.map((cs) => `${cs.entityType}:${cs.entityId}`));
    const districtsMissingCitations = distList.filter((d) => !citedSet.has(`district:${d.id}`)).length;
    const placesMissingCitations = placeList.filter((p) => !citedSet.has(`place:${p.id}`)).length;
    const articlesMissingCitations = articleList.filter((a) => !citedSet.has(`article:${a.id}`)).length;
    const unitsMissingCitations = unitList.filter((u) => !citedSet.has(`local_unit:${u.id}`)).length;

    const unitBreakdown = {
      upazila: unitList.filter((u) => u.unitType === 'upazila').length,
      union: unitList.filter((u) => u.unitType === 'union').length,
      mouza: unitList.filter((u) => u.unitType === 'mouza').length,
      village: unitList.filter((u) => u.unitType === 'village').length,
      local_area: unitList.filter((u) => u.unitType === 'local_area').length,
    };

    const districtsResearched = distList.filter(
      (d) => Boolean(d.ancientHistoryBn || d.medievalHistoryBn || d.colonialHistoryBn || d.modernHistoryBn)
    ).length;
    const verifiedDistricts = distList.filter((d) => d.verificationStatus === 'verified').length;
    const verifiedPlaces = placeList.filter((p) => p.verificationStatus === 'verified').length;
    const verifiedArticles = articleList.filter((a) => a.verificationStatus === 'verified').length;
    const verifiedUnits = unitList.filter((u) => u.verificationStatus === 'verified').length;
    const pendingResearchRecords =
      distList.filter((d) => d.verificationStatus !== 'verified').length +
      placeList.filter((p) => p.verificationStatus !== 'verified').length +
      articleList.filter((a) => a.verificationStatus !== 'verified').length +
      unitList.filter((u) => u.verificationStatus !== 'verified').length;

    const approvedTranslations = transList.filter((t) => t.reviewStatus === 'approved').length;
    const translationCompletionPct =
      transList.length > 0 ? Math.round((approvedTranslations / transList.length) * 100) : 0;

    const divById = new Map(divList.map((d) => [d.id, d]));
    const placesByDistrict: Record<number, number> = {};
    for (const p of placeList) placesByDistrict[p.districtId] = (placesByDistrict[p.districtId] || 0) + 1;
    const peopleByDistrict: Record<number, number> = {};
    for (const p of personList) {
      if (p.districtId) peopleByDistrict[p.districtId] = (peopleByDistrict[p.districtId] || 0) + 1;
    }
    const unitsByDistrict: Record<number, number> = {};
    for (const u of unitList) unitsByDistrict[u.districtId] = (unitsByDistrict[u.districtId] || 0) + 1;
    const eventsByDistrict: Record<number, number> = {};
    for (const e of eventList) {
      if (e.districtId) eventsByDistrict[e.districtId] = (eventsByDistrict[e.districtId] || 0) + 1;
    }

    const districtAudit = distList.map((d) => {
      const div = divById.get(d.divisionId);
      const hasHistory = Boolean(d.ancientHistoryBn || d.medievalHistoryBn || d.colonialHistoryBn || d.modernHistoryBn);
      const hasCitation = citedSet.has(`district:${d.id}`);
      const placeCount = placesByDistrict[d.id] || 0;
      const personalityCount = peopleByDistrict[d.id] || 0;
      const localUnitCount = unitsByDistrict[d.id] || 0;
      const eventCount = eventsByDistrict[d.id] || 0;
      return {
        id: d.id,
        slug: d.slug,
        nameBn: d.nameBn,
        nameEn: d.nameEn,
        divisionBn: div?.nameBn || '',
        divisionEn: div?.nameEn || '',
        verificationStatus: d.verificationStatus,
        hasHistory,
        hasCitation,
        placeCount,
        personalityCount,
        localUnitCount,
        eventCount,
      };
    });

    res.json({
      generatedAt: new Date().toISOString(),
      bbsNationalVillageBaseline: 90049,
      metrics: {
        totalGeographicRecords: divList.length + distList.length + unitList.length,
        divisions: divList.length,
        districtsTotal: distList.length,
        districtsResearched,
        verifiedDistricts,
        localUnitsTotal: unitList.length,
        verifiedLocalUnits: verifiedUnits,
        unitBreakdown,
        historicalPlacesTotal: placeList.length,
        verifiedPlaces,
        touristDestinationsTotal: placeList.filter((p) => Boolean(p.travelCategory)).length,
        personalitiesTotal: personList.length,
        historicalPeriodsTotal: periodList.length,
        historicalEventsTotal: eventList.length,
        articlesTotal: articleList.length,
        publishedArticles: articleList.filter((a) => a.status === 'published').length,
        verifiedArticles,
        sourcesTotal: sourceList.length,
        verifiedSources: sourceList.filter((s) => s.verificationStatus === 'verified').length,
        contentCitationsLinked: contentSourceList.length,
        pendingResearchRecords,
        missingReferences: {
          total: districtsMissingCitations + placesMissingCitations + articlesMissingCitations + unitsMissingCitations,
          districts: districtsMissingCitations,
          places: placesMissingCitations,
          articles: articlesMissingCitations,
          localUnits: unitsMissingCitations,
        },
        translations: {
          total: transList.length,
          approved: approvedTranslations,
          pending: transList.filter((t) => t.reviewStatus === 'pending_review').length,
          completionPct: translationCompletionPct,
        },
        contributions: {
          total: contribList.length,
          pending: contribList.filter((c) => c.status === 'pending' || c.status === 'under_review').length,
          approved: contribList.filter((c) => c.status === 'approved').length,
        },
      },
      districtAudit,
    });
  } catch (error) {
    console.error('Admin research coverage error:', error);
    res.status(500).json({ error: 'Failed to load research coverage dashboard.' });
  }
});

router.post('/cache/clear', requireRole(['super_admin', 'admin']), async (req: AuthRequest, res) => {
  invalidateCache();
  await logAudit(req, 'CLEAR_CACHE', 'system', 'all');
  res.json({ success: true, message: 'Server cache cleared successfully.' });
});

// 2. Geographic Management: Local Units CRUD
const localUnitCreateSchema = z.object({
  districtId: z.number().int().positive(),
  parentId: z.number().int().positive().nullable().optional(),
  unitType: z.enum(['upazila', 'union', 'mouza', 'village', 'local_area']),
  slug: z.string().min(2).max(160).regex(/^[a-z0-9-]+$/),
  nameBn: z.string().min(2).max(200),
  nameEn: z.string().min(2).max(200),
  alternativeSpellings: z.string().max(300).optional().nullable(),
  previousNames: z.string().max(300).optional().nullable(),
  nameOriginBn: z.string().max(3000).optional().nullable(),
  establishmentHistoryBn: z.string().max(3000).optional().nullable(),
  foundingStoriesBn: z.string().max(3000).optional().nullable(),
  foundingStoryEpistemic: z.enum(['documented_fact', 'oral_tradition', 'unverified']).default('documented_fact'),
  landmarksBn: z.string().max(2000).optional().nullable(),
  nearbyRiversBn: z.string().max(1000).optional().nullable(),
  latitude: z.number().min(20).max(27).nullable().optional(),
  longitude: z.number().min(87).max(93).nullable().optional(),
});

router.post('/local-units', requireRole(['super_admin', 'admin', 'editor', 'researcher']), async (req: AuthRequest, res) => {
  try {
    const parsed = localUnitCreateSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid location fields.', details: parsed.error.flatten() });
    const [created] = await db.insert(localUnits).values(parsed.data).returning();
    invalidateCache();
    await logAudit(req, 'CREATE_LOCAL_UNIT', 'local_unit', created.id, { slug: created.slug });
    res.status(201).json(created);
  } catch (error: any) {
    console.error('Create local unit error:', error);
    res.status(500).json({ error: 'Failed to create local unit (slug may already exist).' });
  }
});

router.delete('/local-units/:id', requireRole(['super_admin', 'admin']), async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid ID.' });

    const children = await db.select().from(localUnits).where(eq(localUnits.parentId, id));
    if (children.length > 0) {
      return res.status(409).json({
        error: 'এই অঞ্চলের অধীনে উপ-অঞ্চল (ইউনিয়ন/গ্রাম) যুক্ত রয়েছে। প্রথমে অধীনস্থ রেকর্ড অপসারণ করুন।',
      });
    }
    await db.delete(localUnits).where(eq(localUnits.id, id));
    invalidateCache();
    await logAudit(req, 'DELETE_LOCAL_UNIT', 'local_unit', id);
    res.json({ success: true });
  } catch (error) {
    console.error('Delete local unit error:', error);
    res.status(500).json({ error: 'Failed to delete location.' });
  }
});

// District update endpoint
const districtUpdateSchema = z.object({
  formerNames: z.string().max(300).optional().nullable(),
  nameOriginBn: z.string().max(3000).optional().nullable(),
  summaryBn: z.string().max(3000).optional().nullable(),
  summaryEn: z.string().max(3000).optional().nullable(),
  ancientHistoryBn: z.string().max(5000).optional().nullable(),
  medievalHistoryBn: z.string().max(5000).optional().nullable(),
  colonialHistoryBn: z.string().max(5000).optional().nullable(),
  modernHistoryBn: z.string().max(5000).optional().nullable(),
  traditionalFoodBn: z.string().max(2000).optional().nullable(),
  touristAttractionsBn: z.string().max(2000).optional().nullable(),
  verificationStatus: z.enum(['unverified', 'under_review', 'verified', 'needs_correction', 'rejected']).optional(),
});

router.patch('/districts/:id', requireRole(['super_admin', 'admin', 'editor', 'researcher']), async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    const parsed = districtUpdateSchema.safeParse(req.body);
    if (!Number.isInteger(id) || !parsed.success) return res.status(400).json({ error: 'Invalid district update.' });

    const [updated] = await db
      .update(districts)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(districts.id, id))
      .returning();
    invalidateCache();
    await logAudit(req, 'UPDATE_DISTRICT', 'district', id, { fields: Object.keys(parsed.data) });
    res.json(updated);
  } catch (error) {
    console.error('Update district error:', error);
    res.status(500).json({ error: 'Failed to update district.' });
  }
});

// 3. Historical Places CRUD + Full Museum Metadata & Timeline Roadmap Editor
router.get('/places', async (_req, res) => {
  try {
    const list = await db.select().from(historicalPlaces).orderBy(asc(historicalPlaces.id));
    res.json(list);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load places.' });
  }
});

const galleryItemSchema = z.object({
  url: z.string().min(1).max(600).refine(isSafeMediaUrl, 'Invalid image URL'),
  captionBn: z.string().max(300).default(''),
  captionEn: z.string().max(300).optional(),
  year: z.string().max(60).optional(),
  credit: z.string().max(200).optional(),
  category: z.string().max(60).optional(),
});

const placeCreateSchema = z.object({
  slug: z.string().min(2).max(160).regex(/^[a-z0-9-]+$/),
  districtId: z.number().int().positive(),
  periodId: z.number().int().positive().nullable().optional(),
  category: z.string().min(2).max(60),
  travelCategory: z.string().max(60).optional().nullable(),
  bestSeason: z.string().max(40).optional().nullable(),
  nameBn: z.string().min(2).max(200),
  nameEn: z.string().min(2).max(200),
  exactLocationBn: z.string().max(300).optional().nullable(),
  exactLocationEn: z.string().max(300).optional().nullable(),
  latitude: z.number().min(20).max(27),
  longitude: z.number().min(87).max(93),
  establishedPeriodBn: z.string().max(200).optional().nullable(),
  establishedPeriodEn: z.string().max(200).optional().nullable(),
  founderBn: z.string().max(240).optional().nullable(),
  founderEn: z.string().max(240).optional().nullable(),
  purposeBn: z.string().max(3000).optional().nullable(),
  nameOriginBn: z.string().max(3000).optional().nullable(),
  nameOriginEn: z.string().max(3000).optional().nullable(),
  preservationStatusBn: z.string().max(240).optional().nullable(),
  preservationStatusEn: z.string().max(240).optional().nullable(),
  summaryBn: z.string().min(5).max(3000),
  summaryEn: z.string().min(5).max(3000),
  historicalBackgroundBn: z.string().max(12000).optional().nullable(),
  architecturalDetailsBn: z.string().max(8000).optional().nullable(),
  historicalImportanceBn: z.string().max(5000).optional().nullable(),
  currentConditionBn: z.string().max(5000).optional().nullable(),
  visitingInfoBn: z.string().max(3000).optional().nullable(),
  coverImage: z.string().max(600).refine(isSafeMediaUrl, 'Invalid cover image URL').optional().nullable(),
  gallery: z.array(galleryItemSchema).max(30).optional().nullable(),
  chaptersJson: z.array(z.any()).max(40).optional().nullable(),
  isFeatured: z.boolean().optional(),
  isPublished: z.boolean().optional(),
  verificationStatus: z.enum(['unverified', 'under_review', 'verified', 'needs_correction', 'rejected']).default('verified'),
});

router.post('/places', requireRole(['super_admin', 'admin', 'editor', 'researcher']), async (req: AuthRequest, res) => {
  try {
    const parsed = placeCreateSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid place data.', details: parsed.error.flatten() });
    const payload: any = {
      ...parsed.data,
      chaptersJson: sanitizeChaptersPayload(parsed.data.chaptersJson),
    };
    const [created] = await db.insert(historicalPlaces).values(payload).returning();
    invalidateCache();
    await logAudit(req, 'CREATE_PLACE', 'place', created.id, { slug: created.slug });
    res.status(201).json(created);
  } catch (error) {
    console.error('Create place error:', error);
    res.status(500).json({ error: 'Failed to create historical place (slug may already exist).' });
  }
});

const placeUpdateSchema = z.object({
  districtId: z.number().int().positive().optional(),
  periodId: z.number().int().positive().nullable().optional(),
  nameBn: z.string().min(2).max(200).optional(),
  nameEn: z.string().min(2).max(200).optional(),
  category: z.string().max(60).optional(),
  travelCategory: z.string().max(60).optional().nullable(),
  bestSeason: z.string().max(40).optional().nullable(),
  exactLocationBn: z.string().max(300).optional().nullable(),
  exactLocationEn: z.string().max(300).optional().nullable(),
  latitude: z.number().min(20).max(27).optional(),
  longitude: z.number().min(87).max(93).optional(),
  establishedPeriodBn: z.string().max(200).optional().nullable(),
  establishedPeriodEn: z.string().max(200).optional().nullable(),
  founderBn: z.string().max(240).optional().nullable(),
  founderEn: z.string().max(240).optional().nullable(),
  purposeBn: z.string().max(3000).optional().nullable(),
  nameOriginBn: z.string().max(3000).optional().nullable(),
  nameOriginEn: z.string().max(3000).optional().nullable(),
  preservationStatusBn: z.string().max(240).optional().nullable(),
  preservationStatusEn: z.string().max(240).optional().nullable(),
  summaryBn: z.string().max(3000).optional(),
  summaryEn: z.string().max(3000).optional(),
  historicalBackgroundBn: z.string().max(12000).optional().nullable(),
  architecturalDetailsBn: z.string().max(8000).optional().nullable(),
  historicalImportanceBn: z.string().max(5000).optional().nullable(),
  currentConditionBn: z.string().max(5000).optional().nullable(),
  visitingInfoBn: z.string().max(3000).optional().nullable(),
  coverImage: z.string().max(600).refine(isSafeMediaUrl, 'Invalid cover image URL').optional().nullable(),
  gallery: z.array(galleryItemSchema).max(30).optional().nullable(),
  chaptersJson: z.array(z.any()).max(40).optional().nullable(),
  architectureJson: z.record(z.string(), z.any()).optional().nullable(),
  thenVsNowJson: z.record(z.string(), z.any()).optional().nullable(),
  travelInfoJson: z.record(z.string(), z.any()).optional().nullable(),
  isFeatured: z.boolean().optional(),
  isPublished: z.boolean().optional(),
  verificationStatus: z.enum(['unverified', 'under_review', 'verified', 'needs_correction', 'rejected']).optional(),
});

router.patch('/places/:id', requireRole(['super_admin', 'admin', 'editor', 'researcher']), async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    const parsed = placeUpdateSchema.safeParse(req.body);
    if (!Number.isInteger(id) || !parsed.success) {
      return res.status(400).json({ error: 'Invalid place update.', details: parsed.success ? undefined : parsed.error.flatten() });
    }

    const updatePayload: any = {
      ...parsed.data,
      updatedAt: new Date(),
    };
    if (parsed.data.chaptersJson !== undefined) {
      updatePayload.chaptersJson = sanitizeChaptersPayload(parsed.data.chaptersJson);
    }

    const [updated] = await db
      .update(historicalPlaces)
      .set(updatePayload)
      .where(eq(historicalPlaces.id, id))
      .returning();
    invalidateCache();
    await logAudit(req, 'UPDATE_PLACE', 'place', id, { fields: Object.keys(parsed.data) });
    res.json(updated);
  } catch (error) {
    console.error('Update place error:', error);
    res.status(500).json({ error: 'Failed to update place.' });
  }
});

router.delete('/places/:id', requireRole(['super_admin', 'admin']), async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid ID.' });
    await db
      .update(historicalPlaces)
      .set({ deletedAt: new Date(), isPublished: false })
      .where(eq(historicalPlaces.id, id));
    invalidateCache();
    await logAudit(req, 'SOFT_DELETE_PLACE', 'place', id);
    res.json({ success: true });
  } catch (error) {
    console.error('Delete place error:', error);
    res.status(500).json({ error: 'Failed to archive historical place.' });
  }
});

// 3b. Place Historical Roadmap & Timeline Events CRUD
router.get('/places/:placeId/timeline', async (req, res) => {
  try {
    const placeId = Number(req.params.placeId);
    if (!Number.isInteger(placeId)) return res.status(400).json({ error: 'Invalid place ID.' });
    const events = await db
      .select()
      .from(placeTimelineEvents)
      .where(eq(placeTimelineEvents.placeId, placeId))
      .orderBy(asc(placeTimelineEvents.sortOrder), asc(placeTimelineEvents.id));
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load place timeline.' });
  }
});

const placeTimelineSchema = z.object({
  yearLabel: z.string().min(1).max(80),
  sortOrder: z.number().int().min(0).max(500).default(1),
  periodLabelBn: z.string().max(120).optional().nullable(),
  periodLabelEn: z.string().max(120).optional().nullable(),
  titleBn: z.string().min(2).max(240),
  titleEn: z.string().min(2).max(240),
  descriptionBn: z.string().min(5).max(3000),
  descriptionEn: z.string().max(3000).optional().nullable(),
  relatedPersonalities: z.string().max(300).optional().nullable(),
  sourceReference: z.string().max(400).optional().nullable(),
  isMajorMilestone: z.boolean().default(false),
  isPublished: z.boolean().default(true),
});

router.post('/places/:placeId/timeline', requireRole(['super_admin', 'admin', 'editor', 'researcher']), async (req: AuthRequest, res) => {
  try {
    const placeId = Number(req.params.placeId);
    const parsed = placeTimelineSchema.safeParse(req.body);
    if (!Number.isInteger(placeId) || !parsed.success) {
      return res.status(400).json({ error: 'Invalid timeline event data.' });
    }
    const [created] = await db
      .insert(placeTimelineEvents)
      .values({ placeId, ...parsed.data })
      .returning();
    invalidateCache('public:place:');
    await logAudit(req, 'CREATE_PLACE_TIMELINE', 'place_timeline', created.id, { placeId });
    res.status(201).json(created);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create timeline event.' });
  }
});

router.patch('/places/timeline/:eventId', requireRole(['super_admin', 'admin', 'editor', 'researcher']), async (req: AuthRequest, res) => {
  try {
    const eventId = Number(req.params.eventId);
    const parsed = placeTimelineSchema.partial().safeParse(req.body);
    if (!Number.isInteger(eventId) || !parsed.success) return res.status(400).json({ error: 'Invalid update.' });
    const [updated] = await db
      .update(placeTimelineEvents)
      .set(parsed.data)
      .where(eq(placeTimelineEvents.id, eventId))
      .returning();
    invalidateCache('public:place:');
    await logAudit(req, 'UPDATE_PLACE_TIMELINE', 'place_timeline', eventId);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update timeline event.' });
  }
});

router.delete('/places/timeline/:eventId', requireRole(['super_admin', 'admin', 'editor']), async (req: AuthRequest, res) => {
  try {
    const eventId = Number(req.params.eventId);
    if (!Number.isInteger(eventId)) return res.status(400).json({ error: 'Invalid event ID.' });
    await db.delete(placeTimelineEvents).where(eq(placeTimelineEvents.id, eventId));
    invalidateCache('public:place:');
    await logAudit(req, 'DELETE_PLACE_TIMELINE', 'place_timeline', eventId);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete timeline event.' });
  }
});

// 4. Articles CMS
router.get('/articles', async (_req, res) => {
  try {
    const list = await db.select().from(articles).orderBy(desc(articles.updatedAt));
    res.json(list);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load articles.' });
  }
});

const articleCreateSchema = z.object({
  slug: z.string().min(2).max(160).regex(/^[a-z0-9-]+$/),
  contentType: z.enum(['article', 'archaeology', 'culture', 'food', 'document', 'research_paper', 'oral_history', 'legend', 'map_record']),
  titleBn: z.string().min(3).max(260),
  titleEn: z.string().min(3).max(260),
  excerptBn: z.string().min(10).max(1000),
  excerptEn: z.string().min(10).max(1000),
  bodyBn: z.string().min(20).max(20000),
  bodyEn: z.string().max(20000).optional().nullable(),
  districtId: z.number().int().positive().nullable().optional(),
  status: z.enum(['draft', 'under_review', 'published', 'archived']).default('draft'),
  verificationStatus: z.enum(['unverified', 'under_review', 'verified', 'needs_correction', 'rejected']).default('under_review'),
  epistemicStatus: z.enum(['documented_fact', 'scholarly_interpretation', 'oral_tradition', 'disputed_account']).default('documented_fact'),
  tags: z.array(z.string()).optional(),
});

router.post('/articles', requireRole(['super_admin', 'admin', 'editor', 'researcher']), async (req: AuthRequest, res) => {
  try {
    const parsed = articleCreateSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid article payload.', details: parsed.error.flatten() });
    const [created] = await db
      .insert(articles)
      .values({
        ...parsed.data,
        authorId: req.dbUser!.id,
        authorCredit: req.dbUser!.displayName || req.dbUser!.email,
      })
      .returning();
    invalidateCache();
    await logAudit(req, 'CREATE_ARTICLE', 'article', created.id, { slug: created.slug, status: created.status });
    res.status(201).json(created);
  } catch (error) {
    console.error('Create article error:', error);
    res.status(500).json({ error: 'Failed to create article.' });
  }
});

router.patch('/articles/:id/status', requireRole(['super_admin', 'admin', 'editor', 'moderator']), async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    const schema = z.object({
      status: z.enum(['draft', 'under_review', 'published', 'archived']).optional(),
      verificationStatus: z.enum(['unverified', 'under_review', 'verified', 'needs_correction', 'rejected']).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!Number.isInteger(id) || !parsed.success) return res.status(400).json({ error: 'Invalid status update.' });
    const [updated] = await db
      .update(articles)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(articles.id, id))
      .returning();
    invalidateCache();
    await logAudit(req, 'UPDATE_ARTICLE_STATUS', 'article', id, parsed.data);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update article status.' });
  }
});

// 5. Sources & Verification Management
router.get('/sources', async (_req, res) => {
  try {
    const list = await db.select().from(sources).orderBy(desc(sources.id));
    res.json(list);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load sources.' });
  }
});

const sourceCreateSchema = z.object({
  title: z.string().min(3).max(400),
  authorOrInstitution: z.string().min(2).max(250),
  publicationYear: z.string().max(40).optional().nullable(),
  publisher: z.string().max(240).optional().nullable(),
  sourceUrl: z.string().url().or(z.literal('')).optional().nullable(),
  pageOrDocRef: z.string().max(240).optional().nullable(),
  sourceType: z.enum(['book', 'government_record', 'archive', 'journal', 'encyclopedia', 'museum', 'oral_record']),
  verificationStatus: z.enum(['unverified', 'under_review', 'verified', 'needs_correction', 'rejected']).default('under_review'),
  adminNotes: z.string().max(1000).optional().nullable(),
});

router.post('/sources', requireRole(['super_admin', 'admin', 'editor', 'researcher']), async (req: AuthRequest, res) => {
  try {
    const parsed = sourceCreateSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid source data.' });
    const [created] = await db.insert(sources).values(parsed.data).returning();
    invalidateCache('public:sources');
    await logAudit(req, 'CREATE_SOURCE', 'source', created.id, { title: created.title });
    res.status(201).json(created);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add source.' });
  }
});

router.patch('/sources/:id', requireRole(['super_admin', 'admin', 'editor', 'researcher']), async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    const schema = z.object({
      verificationStatus: z.enum(['unverified', 'under_review', 'verified', 'needs_correction', 'rejected']),
      adminNotes: z.string().max(1000).optional().nullable(),
    });
    const parsed = schema.safeParse(req.body);
    if (!Number.isInteger(id) || !parsed.success) return res.status(400).json({ error: 'Invalid verification update.' });
    const [updated] = await db.update(sources).set(parsed.data).where(eq(sources.id, id)).returning();
    invalidateCache('public:sources');
    await logAudit(req, 'VERIFY_SOURCE', 'source', id, parsed.data);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update source.' });
  }
});

// 6. Translations & AI-Assisted Translation Workflow
router.get('/translations', async (_req, res) => {
  try {
    const list = await db.select().from(translations).orderBy(desc(translations.updatedAt));
    res.json(list);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load translations.' });
  }
});

const aiTranslateSchema = z.object({
  entityType: z.enum(['division', 'district', 'local_unit', 'place', 'article']),
  entityId: z.number().int().positive(),
  targetLanguageCode: z.string().min(2).max(10),
});

router.post('/ai/translate', requireRole(['super_admin', 'admin', 'editor', 'translator']), async (req: AuthRequest, res) => {
  try {
    const parsed = aiTranslateSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid translation request.' });
    const { entityType, entityId, targetLanguageCode } = parsed.data;

    const langRows = await db.select().from(languages).where(eq(languages.code, targetLanguageCode)).limit(1);
    if (!langRows.length) return res.status(400).json({ error: 'Unsupported language code.' });

    let sourceTitleBn = '';
    let sourceSummaryBn = '';
    let sourceBodyBn = '';

    if (entityType === 'place') {
      const rows = await db.select().from(historicalPlaces).where(eq(historicalPlaces.id, entityId)).limit(1);
      if (!rows.length) return res.status(404).json({ error: 'Place not found.' });
      sourceTitleBn = rows[0].nameBn;
      sourceSummaryBn = rows[0].summaryBn;
      sourceBodyBn = rows[0].historicalBackgroundBn || '';
    } else if (entityType === 'district') {
      const rows = await db.select().from(districts).where(eq(districts.id, entityId)).limit(1);
      if (!rows.length) return res.status(404).json({ error: 'District not found.' });
      sourceTitleBn = `${rows[0].nameBn} জেলা`;
      sourceSummaryBn = rows[0].summaryBn || '';
      sourceBodyBn = rows[0].nameOriginBn || '';
    } else if (entityType === 'division') {
      const rows = await db.select().from(divisions).where(eq(divisions.id, entityId)).limit(1);
      if (!rows.length) return res.status(404).json({ error: 'Division not found.' });
      sourceTitleBn = rows[0].nameBn;
      sourceSummaryBn = rows[0].historicalBackgroundBn || '';
      sourceBodyBn = rows[0].culturalIdentityBn || '';
    } else if (entityType === 'article') {
      const rows = await db.select().from(articles).where(eq(articles.id, entityId)).limit(1);
      if (!rows.length) return res.status(404).json({ error: 'Article not found.' });
      sourceTitleBn = rows[0].titleBn;
      sourceSummaryBn = rows[0].excerptBn;
      sourceBodyBn = rows[0].bodyBn;
    } else {
      const rows = await db.select().from(localUnits).where(eq(localUnits.id, entityId)).limit(1);
      if (!rows.length) return res.status(404).json({ error: 'Local unit not found.' });
      sourceTitleBn = rows[0].nameBn;
      sourceSummaryBn = rows[0].nameOriginBn || '';
      sourceBodyBn = rows[0].establishmentHistoryBn || '';
    }

    const aiDraft = await runAiTranslation({
      sourceTitleBn,
      sourceSummaryBn,
      sourceBodyBn,
      targetLanguageName: langRows[0].name,
      targetLanguageCode,
    });

    const [saved] = await db
      .insert(translations)
      .values({
        entityType,
        entityId,
        languageCode: targetLanguageCode,
        translatedTitle: aiDraft.translatedTitle,
        translatedSummary: aiDraft.translatedSummary,
        translatedBody: aiDraft.translatedBody,
        preservedBanglaTerms: aiDraft.preservedBanglaTerms || [],
        aiAssisted: true,
        reviewStatus: 'pending_review',
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [translations.entityType, translations.entityId, translations.languageCode],
        set: {
          translatedTitle: aiDraft.translatedTitle,
          translatedSummary: aiDraft.translatedSummary,
          translatedBody: aiDraft.translatedBody,
          preservedBanglaTerms: aiDraft.preservedBanglaTerms || [],
          aiAssisted: true,
          reviewStatus: 'pending_review',
          updatedAt: new Date(),
        },
      })
      .returning();

    await logAudit(req, 'AI_DRAFT_TRANSLATION', 'translation', saved.id, { entityType, entityId, targetLanguageCode });
    res.json(saved);
  } catch (error: any) {
    console.error('AI translation error:', error);
    res.status(500).json({ error: error.message || 'AI translation failed.' });
  }
});

router.patch('/translations/:id/review', requireRole(['super_admin', 'admin', 'editor', 'translator']), async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    const schema = z.object({
      translatedTitle: z.string().min(1).max(300).optional(),
      translatedSummary: z.string().max(3000).optional(),
      translatedBody: z.string().max(20000).optional(),
      reviewStatus: z.enum(['pending_review', 'approved', 'rejected']),
    });
    const parsed = schema.safeParse(req.body);
    if (!Number.isInteger(id) || !parsed.success) return res.status(400).json({ error: 'Invalid review update.' });

    const [updated] = await db
      .update(translations)
      .set({
        ...parsed.data,
        reviewedBy: req.dbUser!.id,
        updatedAt: new Date(),
      })
      .where(eq(translations.id, id))
      .returning();
    invalidateCache();
    await logAudit(req, 'REVIEW_TRANSLATION', 'translation', id, { reviewStatus: parsed.data.reviewStatus });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update translation review.' });
  }
});

// 7. AI Research Assistant
router.post('/ai/research', requireRole(['super_admin', 'admin', 'editor', 'researcher']), async (req: AuthRequest, res) => {
  try {
    const schema = z.object({
      notes: z.string().min(15).max(12000),
      task: z.enum(['organize', 'citation_check', 'summarize', 'extract_timeline']),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Please provide research notes (min 15 characters).' });
    const out = await runResearchAssistant(parsed.data);
    res.json(out);
  } catch (error: any) {
    console.error('AI research assistant error:', error);
    res.status(500).json({ error: error.message || 'AI Research Assistant failed.' });
  }
});

// 8. Community Contribution Moderation Queue
router.get('/contributions', async (_req, res) => {
  try {
    const list = await db.select().from(userContributions).orderBy(desc(userContributions.createdAt));
    res.json(list);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load contribution queue.' });
  }
});

router.patch('/contributions/:id', requireRole(['super_admin', 'admin', 'editor', 'moderator']), async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    const schema = z.object({
      status: z.enum(['pending', 'under_review', 'approved', 'rejected']),
      moderatorNotes: z.string().max(1000).optional().nullable(),
    });
    const parsed = schema.safeParse(req.body);
    if (!Number.isInteger(id) || !parsed.success) return res.status(400).json({ error: 'Invalid moderation update.' });
    const [updated] = await db
      .update(userContributions)
      .set({
        ...parsed.data,
        reviewedBy: req.dbUser!.id,
        updatedAt: new Date(),
      })
      .where(eq(userContributions.id, id))
      .returning();
    await logAudit(req, 'MODERATE_CONTRIBUTION', 'contribution', id, { status: parsed.data.status });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to moderate contribution.' });
  }
});

// 8b. Travel Reviews Moderation Queue
router.get('/reviews', async (_req, res) => {
  try {
    const rows = await db
      .select({
        id: travelReviews.id,
        placeId: travelReviews.placeId,
        placeNameBn: historicalPlaces.nameBn,
        placeNameEn: historicalPlaces.nameEn,
        placeSlug: historicalPlaces.slug,
        authorName: travelReviews.authorName,
        rating: travelReviews.rating,
        title: travelReviews.title,
        comment: travelReviews.comment,
        travelTips: travelReviews.travelTips,
        visitDate: travelReviews.visitDate,
        status: travelReviews.status,
        reportCount: travelReviews.reportCount,
        moderatorNotes: travelReviews.moderatorNotes,
        createdAt: travelReviews.createdAt,
      })
      .from(travelReviews)
      .innerJoin(historicalPlaces, eq(travelReviews.placeId, historicalPlaces.id))
      .orderBy(desc(travelReviews.createdAt))
      .limit(100);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load travel reviews.' });
  }
});

router.patch('/reviews/:id', requireRole(['super_admin', 'admin', 'editor', 'moderator']), async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    const schema = z.object({
      status: z.enum(['pending', 'approved', 'rejected', 'flagged']),
      moderatorNotes: z.string().max(1000).optional().nullable(),
      clearReports: z.boolean().optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!Number.isInteger(id) || !parsed.success) return res.status(400).json({ error: 'Invalid review update.' });
    const [updated] = await db
      .update(travelReviews)
      .set({
        status: parsed.data.status,
        moderatorNotes: parsed.data.moderatorNotes ?? undefined,
        ...(parsed.data.clearReports ? { reportCount: 0 } : {}),
      })
      .where(eq(travelReviews.id, id))
      .returning();
    invalidateCache('public:place:');
    await logAudit(req, 'MODERATE_TRAVEL_REVIEW', 'travel_review', id, { status: parsed.data.status });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to moderate travel review.' });
  }
});

// 8c. History Quiz Management (Categories, Questions CRUD, Bulk JSON/CSV Import)
router.get('/quiz/questions', async (_req, res) => {
  try {
    const [cats, questions] = await Promise.all([
      db.select().from(quizCategories).orderBy(asc(quizCategories.sortOrder)),
      db.select().from(quizQuestions).orderBy(desc(quizQuestions.id)).limit(250),
    ]);
    const catById = new Map(cats.map((c) => [c.id, c]));
    res.json({
      categories: cats,
      questions: questions.map((q) => ({
        ...q,
        category: catById.get(q.categoryId) || null,
      })),
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load quiz questions.' });
  }
});

const quizQuestionSchema = z.object({
  categoryId: z.number().int().positive(),
  districtId: z.number().int().positive().nullable().optional(),
  placeId: z.number().int().positive().nullable().optional(),
  questionType: z.enum(['mcq', 'true_false', 'image', 'timeline']).default('mcq'),
  difficulty: z.enum(['beginner', 'easy', 'intermediate', 'advanced', 'expert']).default('easy'),
  questionBn: z.string().min(5).max(800),
  questionEn: z.string().min(5).max(800),
  imageUrl: z.string().max(500).nullable().optional(),
  optionsJson: z
    .array(
      z.object({
        id: z.string().min(1).max(20),
        textBn: z.string().min(1).max(300),
        textEn: z.string().min(1).max(300),
      })
    )
    .min(2)
    .max(6),
  correctOptionId: z.string().min(1).max(80),
  explanationBn: z.string().min(5).max(2000),
  explanationEn: z.string().min(5).max(2000),
  sourceReference: z.string().max(400).nullable().optional(),
  relatedRoute: z.string().max(240).nullable().optional(),
  timeLimitSec: z.number().int().min(10).max(180).default(30),
  isDailyEligible: z.boolean().default(true),
  status: z.enum(['draft', 'approved', 'archived']).default('draft'),
});

router.post('/quiz/questions', requireRole(['super_admin', 'admin', 'editor', 'researcher']), async (req: AuthRequest, res) => {
  try {
    const parsed = quizQuestionSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid quiz question.', details: parsed.error.flatten() });
    const [created] = await db.insert(quizQuestions).values(parsed.data).returning();
    invalidateCache('quiz:');
    invalidateCache('public:bootstrap');
    await logAudit(req, 'CREATE_QUIZ_QUESTION', 'quiz_question', created.id);
    res.status(201).json(created);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create quiz question.' });
  }
});

router.patch('/quiz/questions/:id', requireRole(['super_admin', 'admin', 'editor', 'researcher']), async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    const parsed = quizQuestionSchema.partial().safeParse(req.body);
    if (!Number.isInteger(id) || !parsed.success) return res.status(400).json({ error: 'Invalid question update.' });
    const [updated] = await db
      .update(quizQuestions)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(quizQuestions.id, id))
      .returning();
    invalidateCache('quiz:');
    invalidateCache('public:bootstrap');
    await logAudit(req, 'UPDATE_QUIZ_QUESTION', 'quiz_question', id, { status: parsed.data.status });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update quiz question.' });
  }
});

router.delete('/quiz/questions/:id', requireRole(['super_admin', 'admin']), async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid ID.' });
    await db.delete(quizQuestions).where(eq(quizQuestions.id, id));
    invalidateCache('quiz:');
    invalidateCache('public:bootstrap');
    await logAudit(req, 'DELETE_QUIZ_QUESTION', 'quiz_question', id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete quiz question.' });
  }
});

// Bulk import quiz questions (JSON array, saved as draft or approved after validation)
router.post('/quiz/questions/bulk-import', requireRole(['super_admin', 'admin', 'editor']), async (req: AuthRequest, res) => {
  try {
    const items = Array.isArray(req.body?.items) ? req.body.items : [];
    if (!items.length || items.length > 100) {
      return res.status(400).json({ error: 'Provide 1 to 100 quiz question objects.' });
    }
    const cats = await db.select().from(quizCategories);
    const catBySlug = new Map(cats.map((c) => [c.slug, c.id]));

    const validRows: any[] = [];
    const errors: Array<{ index: number; message: string }> = [];

    items.forEach((raw: any, index: number) => {
      const catId = raw.categoryId || (raw.categorySlug ? catBySlug.get(raw.categorySlug) : null);
      if (!catId) {
        errors.push({ index, message: 'Missing or unknown categorySlug/categoryId' });
        return;
      }
      const parsed = quizQuestionSchema.safeParse({ ...raw, categoryId: catId, status: raw.status || 'draft' });
      if (!parsed.success) {
        errors.push({ index, message: 'Invalid question fields' });
        return;
      }
      validRows.push(parsed.data);
    });

    let insertedCount = 0;
    if (validRows.length > 0) {
      const inserted = await db.insert(quizQuestions).values(validRows).returning();
      insertedCount = inserted.length;
      invalidateCache('quiz:');
      invalidateCache('public:bootstrap');
      await logAudit(req, 'BULK_IMPORT_QUIZ', 'quiz_question', undefined, { insertedCount });
    }

    res.json({ insertedCount, errorCount: errors.length, errors });
  } catch (error) {
    res.status(500).json({ error: 'Quiz bulk import failed.' });
  }
});

// 9. Bulk Import Local Units
const bulkItemSchema = z.object({
  districtSlug: z.string().min(2),
  unitType: z.enum(['upazila', 'union', 'mouza', 'village', 'local_area']),
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/),
  nameBn: z.string().min(2),
  nameEn: z.string().min(2),
  nameOriginBn: z.string().optional(),
  establishmentHistoryBn: z.string().optional(),
  latitude: z.number().min(20).max(27).optional().nullable(),
  longitude: z.number().min(87).max(93).optional().nullable(),
});

router.post('/bulk-import/local-units', requireRole(['super_admin', 'admin', 'editor']), async (req: AuthRequest, res) => {
  try {
    const dryRun = Boolean(req.body?.dryRun);
    const items = Array.isArray(req.body?.items) ? req.body.items : [];
    if (!items.length || items.length > 200) {
      return res.status(400).json({ error: 'Provide between 1 and 200 JSON records.' });
    }

    const [allDistricts, existingUnits] = await Promise.all([
      db.select().from(districts),
      db.select({ slug: localUnits.slug }).from(localUnits),
    ]);
    const distBySlug = new Map(allDistricts.map((d) => [d.slug, d.id]));
    const existingSlugs = new Set(existingUnits.map((u) => u.slug));

    const validRows: Array<any> = [];
    const duplicates: string[] = [];
    const errors: Array<{ index: number; message: string }> = [];

    items.forEach((item: any, index: number) => {
      const parsed = bulkItemSchema.safeParse(item);
      if (!parsed.success) {
        errors.push({ index, message: 'Invalid required fields or slug format' });
        return;
      }
      const distId = distBySlug.get(parsed.data.districtSlug);
      if (!distId) {
        errors.push({ index, message: `Unknown districtSlug: ${parsed.data.districtSlug}` });
        return;
      }
      if (existingSlugs.has(parsed.data.slug)) {
        duplicates.push(parsed.data.slug);
        return;
      }
      validRows.push({
        districtId: distId,
        unitType: parsed.data.unitType,
        slug: parsed.data.slug,
        nameBn: parsed.data.nameBn,
        nameEn: parsed.data.nameEn,
        nameOriginBn: parsed.data.nameOriginBn || null,
        establishmentHistoryBn: parsed.data.establishmentHistoryBn || null,
        latitude: parsed.data.latitude ?? null,
        longitude: parsed.data.longitude ?? null,
        verificationStatus: 'under_review',
      });
    });

    if (dryRun) {
      return res.json({
        dryRun: true,
        validCount: validRows.length,
        duplicateCount: duplicates.length,
        errorCount: errors.length,
        duplicates,
        errors,
        preview: validRows.slice(0, 20),
      });
    }

    let insertedCount = 0;
    if (validRows.length > 0) {
      const inserted = await db.insert(localUnits).values(validRows).onConflictDoNothing().returning();
      insertedCount = inserted.length;
      invalidateCache();
      await logAudit(req, 'BULK_IMPORT_LOCAL_UNITS', 'local_unit', undefined, { insertedCount, duplicates: duplicates.length });
    }

    res.json({
      dryRun: false,
      insertedCount,
      duplicateCount: duplicates.length,
      errorCount: errors.length,
      errors,
    });
  } catch (error) {
    console.error('Bulk import error:', error);
    res.status(500).json({ error: 'Bulk import failed.' });
  }
});

// 10. User Management (RBAC)
router.get('/users', requireRole(['super_admin', 'admin']), async (_req, res) => {
  try {
    const list = await db.select().from(users).orderBy(asc(users.id));
    res.json(list);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load users.' });
  }
});

router.patch('/users/:id/role', requireRole(['super_admin', 'admin']), async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    const schema = z.object({
      role: z.enum(['super_admin', 'admin', 'editor', 'researcher', 'translator', 'contributor', 'moderator', 'viewer']),
    });
    const parsed = schema.safeParse(req.body);
    if (!Number.isInteger(id) || !parsed.success) return res.status(400).json({ error: 'Invalid role.' });
    if (parsed.data.role === 'super_admin' && req.dbUser!.role !== 'super_admin') {
      return res.status(403).json({ error: 'Only Super Admin can assign Super Admin role.' });
    }
    const [updated] = await db
      .update(users)
      .set({ role: parsed.data.role, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    await logAudit(req, 'UPDATE_USER_ROLE', 'user', id, { role: parsed.data.role });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update user role.' });
  }
});

// 11. Site Settings & Language Toggle
router.get('/settings', async (_req, res) => {
  try {
    const [settingsRows, langRows] = await Promise.all([
      db.select().from(siteSettings),
      db.select().from(languages).orderBy(asc(languages.sortOrder)),
    ]);
    res.json({ settings: settingsRows, languages: langRows });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load settings.' });
  }
});

router.put('/settings/:key', requireRole(['super_admin', 'admin']), async (req: AuthRequest, res) => {
  try {
    const key = req.params.key;
    if (!/^[a-z0-9_-]{2,60}$/.test(key)) return res.status(400).json({ error: 'Invalid setting key.' });
    const value = req.body?.value;
    if (typeof value !== 'object' || value === null) return res.status(400).json({ error: 'Setting value must be an object.' });

    const [saved] = await db
      .insert(siteSettings)
      .values({ key, value, updatedAt: new Date() })
      .onConflictDoUpdate({
        target: siteSettings.key,
        set: { value, updatedAt: new Date() },
      })
      .returning();
    invalidateCache('public:bootstrap');
    await logAudit(req, 'UPDATE_SETTING', 'site_settings', key);
    res.json(saved);
  } catch (error) {
    res.status(500).json({ error: 'Failed to save site settings.' });
  }
});

// 12. Media Management
router.post('/media', requireRole(['super_admin', 'admin', 'editor', 'researcher']), async (req: AuthRequest, res) => {
  try {
    const schema = z.object({
      titleBn: z.string().min(2).max(240),
      titleEn: z.string().min(2).max(240),
      mediaType: z.enum(['photo', 'archival_photo', 'document', 'map']).default('archival_photo'),
      url: z.string().min(5).max(500),
      captionBn: z.string().max(1000).optional().nullable(),
      captionEn: z.string().max(1000).optional().nullable(),
      credit: z.string().max(240).optional().nullable(),
      captureYear: z.string().max(60).optional().nullable(),
      collectionName: z.string().max(160).optional().nullable(),
      districtId: z.number().int().positive().nullable().optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid media asset.' });
    const u = parsed.data.url.trim();
    if (!(u.startsWith('/') || u.startsWith('https://') || u.startsWith('http://'))) {
      return res.status(400).json({ error: 'Only relative or http(s) URLs are allowed.' });
    }
    const [created] = await db.insert(mediaAssets).values(parsed.data).returning();
    invalidateCache();
    await logAudit(req, 'CREATE_MEDIA', 'media', created.id);
    res.status(201).json(created);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add media asset.' });
  }
});

// 13. Full JSON Export / Backup (Super Admin / Admin)
router.get('/backup/export', requireRole(['super_admin', 'admin']), async (req: AuthRequest, res) => {
  try {
    const [divs, dists, units, places, placeTimelines, periods, events, people, arts, srcs, trans, qCats, qQuestions] =
      await Promise.all([
        db.select().from(divisions),
        db.select().from(districts),
        db.select().from(localUnits),
        db.select().from(historicalPlaces),
        db.select().from(placeTimelineEvents),
        db.select().from(historicalPeriods),
        db.select().from(historicalEvents),
        db.select().from(personalities),
        db.select().from(articles),
        db.select().from(sources),
        db.select().from(translations),
        db.select().from(quizCategories),
        db.select().from(quizQuestions),
      ]);
    await logAudit(req, 'EXPORT_BACKUP', 'system', 'full-json');
    res.json({
      exportedAt: new Date().toISOString(),
      version: '2.0',
      counts: {
        divisions: divs.length,
        districts: dists.length,
        localUnits: units.length,
        places: places.length,
        placeTimelines: placeTimelines.length,
        periods: periods.length,
        events: events.length,
        personalities: people.length,
        articles: arts.length,
        sources: srcs.length,
        translations: trans.length,
        quizCategories: qCats.length,
        quizQuestions: qQuestions.length,
      },
      data: {
        divisions: divs,
        districts: dists,
        localUnits: units,
        historicalPlaces: places,
        placeTimelineEvents: placeTimelines,
        historicalPeriods: periods,
        historicalEvents: events,
        personalities: people,
        articles: arts,
        sources: srcs,
        translations: trans,
        quizCategories: qCats,
        quizQuestions: qQuestions,
      },
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to export database backup.' });
  }
});

// 14. Audit Logs
router.get('/audit-logs', requireRole(['super_admin', 'admin']), async (_req, res) => {
  try {
    const logs = await db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(100);
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load audit logs.' });
  }
});

// 15. Admin Map & GIS Management (Styles, Layers, GeoJSON Boundaries, Coordinate Editing & Data Integrity Audit)
const BD_BOUNDS = { minLat: 20.3, maxLat: 26.75, minLng: 87.9, maxLng: 92.85 };

function isWithinBangladesh(lat?: number | null, lng?: number | null): boolean {
  return (
    typeof lat === 'number' &&
    typeof lng === 'number' &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= BD_BOUNDS.minLat &&
    lat <= BD_BOUNDS.maxLat &&
    lng >= BD_BOUNDS.minLng &&
    lng <= BD_BOUNDS.maxLng
  );
}

router.get('/map/audit', requireRole(['super_admin', 'admin', 'editor', 'researcher']), async (_req, res) => {
  try {
    const [settingsRows, allPlaces, allDistricts, allUnits] = await Promise.all([
      db.select().from(siteSettings),
      db
        .select({
          id: historicalPlaces.id,
          slug: historicalPlaces.slug,
          districtId: historicalPlaces.districtId,
          category: historicalPlaces.category,
          nameBn: historicalPlaces.nameBn,
          nameEn: historicalPlaces.nameEn,
          coverImage: historicalPlaces.coverImage,
          latitude: historicalPlaces.latitude,
          longitude: historicalPlaces.longitude,
          isPublished: historicalPlaces.isPublished,
        })
        .from(historicalPlaces)
        .where(isNull(historicalPlaces.deletedAt))
        .orderBy(asc(historicalPlaces.id)),
      db
        .select({
          id: districts.id,
          slug: districts.slug,
          nameBn: districts.nameBn,
          nameEn: districts.nameEn,
          latitude: districts.latitude,
          longitude: districts.longitude,
        })
        .from(districts)
        .orderBy(asc(districts.nameEn)),
      db
        .select({
          id: localUnits.id,
          districtId: localUnits.districtId,
          unitType: localUnits.unitType,
          slug: localUnits.slug,
          nameBn: localUnits.nameBn,
          nameEn: localUnits.nameEn,
          latitude: localUnits.latitude,
          longitude: localUnits.longitude,
        })
        .from(localUnits)
        .orderBy(asc(localUnits.id)),
    ]);

    const settingsMap: Record<string, any> = {};
    for (const s of settingsRows) settingsMap[s.key] = s.value;

    const invalidRecords: Array<{
      entityType: 'place' | 'district' | 'local_unit';
      id: number;
      slug: string;
      nameBn: string;
      nameEn: string;
      latitude: number | null;
      longitude: number | null;
      issue: string;
    }> = [];

    const coordSeen = new Map<string, string>();
    const checkCoords = (
      entityType: 'place' | 'district' | 'local_unit',
      row: { id: number; slug: string; nameBn: string; nameEn: string; latitude: number | null; longitude: number | null }
    ) => {
      if (row.latitude === null || row.longitude === null || (row.latitude === 0 && row.longitude === 0)) {
        invalidRecords.push({ ...row, entityType, issue: 'Missing or (0, 0) coordinates' });
        return;
      }
      if (!isWithinBangladesh(row.latitude, row.longitude)) {
        invalidRecords.push({ ...row, entityType, issue: 'Coordinates fall outside Bangladesh bounding box' });
        return;
      }
      const key = `${entityType}:${row.latitude.toFixed(4)},${row.longitude.toFixed(4)}`;
      if (coordSeen.has(key)) {
        invalidRecords.push({
          ...row,
          entityType,
          issue: `Duplicate coordinates shared with ${coordSeen.get(key)}`,
        });
      } else {
        coordSeen.set(key, row.nameEn);
      }
    };

    allDistricts.forEach((d) => checkCoords('district', d));
    allPlaces.forEach((p) => checkCoords('place', p));
    allUnits.forEach((u) => checkCoords('local_unit', u));

    res.json({
      cartoConfigured: Boolean(process.env.CARTO_API_KEY && process.env.CARTO_API_KEY.trim().length > 4),
      defaultStyle: settingsMap.map_default_style?.style || 'voyager',
      enabledLayers: {
        districts: true,
        places: true,
        localUnits: true,
        divisionBoundaries: false,
        historicalRegions: false,
        heritageRoutes: false,
        ...(settingsMap.map_enabled_layers || {}),
      },
      customBoundaries: settingsMap.map_geojson_boundaries || null,
      places: allPlaces,
      districts: allDistricts,
      localUnits: allUnits,
      invalidRecords,
    });
  } catch (error) {
    console.error('Admin map audit error:', error);
    res.status(500).json({ error: 'Failed to load map management data.' });
  }
});

const mapSettingsSchema = z.object({
  defaultStyle: z.enum(['voyager', 'positron', 'dark_matter', 'osm']).optional(),
  enabledLayers: z
    .object({
      districts: z.boolean(),
      places: z.boolean(),
      localUnits: z.boolean(),
      divisionBoundaries: z.boolean(),
      historicalRegions: z.boolean(),
      heritageRoutes: z.boolean(),
    })
    .optional(),
  customBoundaries: z
    .object({
      type: z.literal('FeatureCollection'),
      features: z.array(z.any()).max(200),
    })
    .nullable()
    .optional(),
});

router.patch('/map/settings', requireRole(['super_admin', 'admin', 'editor']), async (req: AuthRequest, res) => {
  try {
    const parsed = mapSettingsSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid map configuration payload.', details: parsed.error.flatten() });
    }
    const { defaultStyle, enabledLayers, customBoundaries } = parsed.data;
    const ops: Promise<any>[] = [];

    if (defaultStyle) {
      ops.push(
        db
          .insert(siteSettings)
          .values({ key: 'map_default_style', value: { style: defaultStyle }, updatedAt: new Date() })
          .onConflictDoUpdate({
            target: siteSettings.key,
            set: { value: { style: defaultStyle }, updatedAt: new Date() },
          })
      );
    }
    if (enabledLayers) {
      ops.push(
        db
          .insert(siteSettings)
          .values({ key: 'map_enabled_layers', value: enabledLayers, updatedAt: new Date() })
          .onConflictDoUpdate({
            target: siteSettings.key,
            set: { value: enabledLayers, updatedAt: new Date() },
          })
      );
    }
    if (customBoundaries !== undefined) {
      ops.push(
        db
          .insert(siteSettings)
          .values({ key: 'map_geojson_boundaries', value: customBoundaries as any, updatedAt: new Date() })
          .onConflictDoUpdate({
            target: siteSettings.key,
            set: { value: customBoundaries as any, updatedAt: new Date() },
          })
      );
    }

    await Promise.all(ops);
    invalidateCache('public:map');
    invalidateCache('public:bootstrap');
    await logAudit(req, 'UPDATE_MAP_SETTINGS', 'site_settings', 'map_config', { defaultStyle });
    res.json({ success: true });
  } catch (error) {
    console.error('Update map settings error:', error);
    res.status(500).json({ error: 'Failed to save map settings.' });
  }
});

const mapLocationUpdateSchema = z.object({
  latitude: z.number().min(BD_BOUNDS.minLat).max(BD_BOUNDS.maxLat),
  longitude: z.number().min(BD_BOUNDS.minLng).max(BD_BOUNDS.maxLng),
  category: z.string().min(2).max(60).optional(),
  coverImage: z.string().max(500).nullable().optional(),
  isPublished: z.boolean().optional(),
});

router.patch(
  '/map/location/:entityType/:id',
  requireRole(['super_admin', 'admin', 'editor', 'researcher']),
  async (req: AuthRequest, res) => {
    try {
      const entityType = String(req.params.entityType);
      const id = Number(req.params.id);
      const parsed = mapLocationUpdateSchema.safeParse(req.body);
      if (!Number.isInteger(id) || !parsed.success) {
        return res.status(400).json({ error: 'Provide valid Bangladesh coordinates (lat 20.3-26.75, lng 87.9-92.85).' });
      }
      if (parsed.data.coverImage) {
        const u = parsed.data.coverImage.trim();
        if (!(u.startsWith('/') || u.startsWith('https://'))) {
          return res.status(400).json({ error: 'Cover image URL must start with / or https://' });
        }
      }

      if (entityType === 'place') {
        const [updated] = await db
          .update(historicalPlaces)
          .set({
            latitude: parsed.data.latitude,
            longitude: parsed.data.longitude,
            ...(parsed.data.category ? { category: parsed.data.category } : {}),
            ...(parsed.data.coverImage !== undefined ? { coverImage: parsed.data.coverImage || null } : {}),
            ...(parsed.data.isPublished !== undefined ? { isPublished: parsed.data.isPublished } : {}),
            updatedAt: new Date(),
          })
          .where(eq(historicalPlaces.id, id))
          .returning();
        invalidateCache();
        await logAudit(req, 'UPDATE_MAP_PLACE', 'place', id, parsed.data);
        return res.json(updated);
      }

      if (entityType === 'district') {
        const [updated] = await db
          .update(districts)
          .set({ latitude: parsed.data.latitude, longitude: parsed.data.longitude, updatedAt: new Date() })
          .where(eq(districts.id, id))
          .returning();
        invalidateCache();
        await logAudit(req, 'UPDATE_MAP_DISTRICT', 'district', id, parsed.data);
        return res.json(updated);
      }

      if (entityType === 'local_unit') {
        const [updated] = await db
          .update(localUnits)
          .set({ latitude: parsed.data.latitude, longitude: parsed.data.longitude, updatedAt: new Date() })
          .where(eq(localUnits.id, id))
          .returning();
        invalidateCache();
        await logAudit(req, 'UPDATE_MAP_LOCAL_UNIT', 'local_unit', id, parsed.data);
        return res.json(updated);
      }

      return res.status(400).json({ error: 'Unsupported entityType.' });
    } catch (error) {
      console.error('Map location update error:', error);
      res.status(500).json({ error: 'Failed to update geographic location.' });
    }
  }
);

export default router;

