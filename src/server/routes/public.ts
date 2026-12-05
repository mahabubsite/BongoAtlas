import { Router } from 'express';
import { and, asc, desc, eq, inArray, isNull, sql } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../../db/index.ts';
import { ensureSeeded } from '../../db/seed.ts';
import {
  articles,
  bookmarks,
  contentSources,
  districts,
  divisions,
  historicalEvents,
  historicalPeriods,
  historicalPlaces,
  languages,
  localUnits,
  mediaAssets,
  newsletterSubscribers,
  personalities,
  placeTimelineEvents,
  quizCategories,
  quizQuestions,
  siteSettings,
  sources,
  translations,
  travelReviews,
  userContributions,
} from '../../db/schema.ts';
import { type AuthRequest, optionalAuth, requireAuth } from '../../middleware/auth.ts';
import { type GroundedRecord, runHistoryAssistant } from '../ai.ts';
import { getOrSetCache } from '../cache.ts';
import { getPersonalityDossier } from '../../lib/personalityAssets.ts';

function enrichPersonality<T extends { slug: string; nameBn: string }>(p: T) {
  const dossier = getPersonalityDossier(p.slug, p.nameBn);
  return {
    ...p,
    portraitImage: dossier.portraitImage || null,
    eraBn: dossier.eraBn,
    eraEn: dossier.eraEn,
    birthPlaceBn: dossier.birthPlaceBn,
    birthPlaceEn: dossier.birthPlaceEn,
    legacyBn: dossier.legacyBn,
    legacyEn: dossier.legacyEn,
    milestones: dossier.milestones,
    fullBiographyBn: dossier.fullBiographyBn || [],
    fullBiographyEn: dossier.fullBiographyEn || [],
  };
}

const router = Router();

// Ensure lazy seed runs before any public query
router.use(async (req, res, next) => {
  try {
    await ensureSeeded();
    next();
  } catch (error: any) {
    const pgCode = error?.code || error?.cause?.code || error?.cause?.cause?.code;
    console.error('[public-init] Database initialization failed:', {
      path: req.path,
      code: pgCode,
      message: error?.message || 'Unknown initialization error',
    });
    res.status(503).json({
      error: error?.message || 'Database is initializing. Please retry.',
    });
  }
});

// Exact Haversine distance in kilometers
export function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
}

// Helper: fetch verified citations for an entity
async function getCitationsFor(entityType: string, entityId: number) {
  return db
    .select({
      id: sources.id,
      title: sources.title,
      authorOrInstitution: sources.authorOrInstitution,
      publicationYear: sources.publicationYear,
      publisher: sources.publisher,
      sourceUrl: sources.sourceUrl,
      pageOrDocRef: sources.pageOrDocRef,
      sourceType: sources.sourceType,
      verificationStatus: sources.verificationStatus,
      citationNote: contentSources.citationNote,
    })
    .from(contentSources)
    .innerJoin(sources, eq(contentSources.sourceId, sources.id))
    .where(and(eq(contentSources.entityType, entityType), eq(contentSources.entityId, entityId)));
}

// Helper: fetch approved translation for entity + language
async function getApprovedTranslation(entityType: string, entityId: number, lang?: string) {
  if (!lang || lang === 'bn' || lang === 'en') return null;
  const rows = await db
    .select()
    .from(translations)
    .where(
      and(
        eq(translations.entityType, entityType),
        eq(translations.entityId, entityId),
        eq(translations.languageCode, lang),
        eq(translations.reviewStatus, 'approved')
      )
    )
    .limit(1);
  return rows[0] || null;
}

function sendCached(res: any, data: any, hit: boolean, maxAgeSec = 60) {
  res.setHeader('X-Cache', hit ? 'HIT' : 'MISS');
  res.setHeader('Cache-Control', `public, max-age=${maxAgeSec}, stale-while-revalidate=${maxAgeSec * 4}`);
  res.json(data);
}

// 1. Slim & Cached Bootstrap endpoint for homepage & global chrome (eliminates 300KB SELECT * bloat)
router.get('/bootstrap', async (_req, res) => {
  const startedAt = performance.now();
  console.info('[bootstrap] Route entered');
  try {
    const { data, hit } = await getOrSetCache('public:bootstrap', 1_200_000, async () => {
      console.info('[bootstrap] Executing database queries');
      const [
        langList,
        divList,
        distList,
        allPlaces,
        periodList,
        recentArticles,
        personList,
        mediaList,
        settingsList,
        unitList,
        quizCatList,
        quizQCount,
      ] = await Promise.all([
        db.select().from(languages).where(eq(languages.isActive, true)).orderBy(asc(languages.sortOrder)),
        db
          .select({
            id: divisions.id,
            slug: divisions.slug,
            nameBn: divisions.nameBn,
            nameEn: divisions.nameEn,
            establishedYear: divisions.establishedYear,
            areaSqKm: divisions.areaSqKm,
            population: divisions.population,
            populationYear: divisions.populationYear,
            historicalBackgroundBn: divisions.historicalBackgroundBn,
            historicalBackgroundEn: divisions.historicalBackgroundEn,
            latitude: divisions.latitude,
            longitude: divisions.longitude,
            coverImage: divisions.coverImage,
          })
          .from(divisions)
          .orderBy(asc(divisions.id)),
        db
          .select({
            id: districts.id,
            divisionId: districts.divisionId,
            slug: districts.slug,
            nameBn: districts.nameBn,
            nameEn: districts.nameEn,
            formerNames: districts.formerNames,
            establishedYear: districts.establishedYear,
            areaSqKm: districts.areaSqKm,
            population: districts.population,
            populationYear: districts.populationYear,
            summaryBn: districts.summaryBn,
            summaryEn: districts.summaryEn,
            latitude: districts.latitude,
            longitude: districts.longitude,
            coverImage: districts.coverImage,
            verificationStatus: districts.verificationStatus,
          })
          .from(districts)
          .orderBy(asc(districts.nameEn)),
        db
          .select({
            id: historicalPlaces.id,
            slug: historicalPlaces.slug,
            districtId: historicalPlaces.districtId,
            periodId: historicalPlaces.periodId,
            category: historicalPlaces.category,
            travelCategory: historicalPlaces.travelCategory,
            bestSeason: historicalPlaces.bestSeason,
            nameBn: historicalPlaces.nameBn,
            nameEn: historicalPlaces.nameEn,
            coverImage: historicalPlaces.coverImage,
            exactLocationBn: historicalPlaces.exactLocationBn,
            exactLocationEn: historicalPlaces.exactLocationEn,
            latitude: historicalPlaces.latitude,
            longitude: historicalPlaces.longitude,
            establishedPeriodBn: historicalPlaces.establishedPeriodBn,
            establishedPeriodEn: historicalPlaces.establishedPeriodEn,
            founderBn: historicalPlaces.founderBn,
            summaryBn: historicalPlaces.summaryBn,
            summaryEn: historicalPlaces.summaryEn,
            isFeatured: historicalPlaces.isFeatured,
            verificationStatus: historicalPlaces.verificationStatus,
            viewCount: historicalPlaces.viewCount,
          })
          .from(historicalPlaces)
          .where(and(eq(historicalPlaces.isPublished, true), isNull(historicalPlaces.deletedAt)))
          .orderBy(desc(historicalPlaces.isFeatured), desc(historicalPlaces.viewCount), asc(historicalPlaces.id)),
        db.select().from(historicalPeriods).orderBy(asc(historicalPeriods.startYear), asc(historicalPeriods.sortOrder)),
        db
          .select({
            id: articles.id,
            slug: articles.slug,
            contentType: articles.contentType,
            titleBn: articles.titleBn,
            titleEn: articles.titleEn,
            excerptBn: articles.excerptBn,
            excerptEn: articles.excerptEn,
            districtId: articles.districtId,
            coverImage: articles.coverImage,
            authorCredit: articles.authorCredit,
            status: articles.status,
            verificationStatus: articles.verificationStatus,
            epistemicStatus: articles.epistemicStatus,
            tags: articles.tags,
            publishedAt: articles.publishedAt,
          })
          .from(articles)
          .where(eq(articles.status, 'published'))
          .orderBy(desc(articles.publishedAt))
          .limit(12),
        db
          .select({
            id: personalities.id,
            slug: personalities.slug,
            districtId: personalities.districtId,
            nameBn: personalities.nameBn,
            nameEn: personalities.nameEn,
            lifespanBn: personalities.lifespanBn,
            lifespanEn: personalities.lifespanEn,
            roleBn: personalities.roleBn,
            roleEn: personalities.roleEn,
            biographyBn: personalities.biographyBn,
            biographyEn: personalities.biographyEn,
          })
          .from(personalities)
          .orderBy(asc(personalities.id)),
        db.select().from(mediaAssets).orderBy(asc(mediaAssets.id)).limit(8),
        db.select().from(siteSettings),
        db
          .select({
            id: localUnits.id,
            districtId: localUnits.districtId,
            parentId: localUnits.parentId,
            unitType: localUnits.unitType,
            slug: localUnits.slug,
            nameBn: localUnits.nameBn,
            nameEn: localUnits.nameEn,
            nameOriginBn: localUnits.nameOriginBn,
            latitude: localUnits.latitude,
            longitude: localUnits.longitude,
          })
          .from(localUnits)
          .orderBy(asc(localUnits.id)),
        db.select().from(quizCategories).where(eq(quizCategories.isActive, true)).orderBy(asc(quizCategories.sortOrder)),
        db
          .select({ count: sql<number>`count(*)::int` })
          .from(quizQuestions)
          .where(eq(quizQuestions.status, 'approved')),
      ]);

      const settingsMap: Record<string, any> = {};
      for (const s of settingsList) settingsMap[s.key] = s.value;

      const divDistrictCounts: Record<number, number> = {};
      for (const d of distList) {
        divDistrictCounts[d.divisionId] = (divDistrictCounts[d.divisionId] || 0) + 1;
      }

      const featuredPlaces = allPlaces.filter((p) => p.isFeatured);

      return {
        languages: langList,
        settings: settingsMap,
        stats: {
          divisions: divList.length,
          districts: distList.length,
          localUnits: unitList.length,
          places: allPlaces.length,
          periods: periodList.length,
          articles: recentArticles.length,
          personalities: personList.length,
          quizCategories: quizCatList.length,
          quizQuestions: quizQCount[0]?.count || 0,
        },
        divisions: divList.map((d) => ({
          ...d,
          districtCount: divDistrictCounts[d.id] || 0,
        })),
        districts: distList,
        featuredPlaces,
        places: allPlaces,
        periods: periodList,
        articles: recentArticles,
        personalities: personList.map(enrichPersonality),
        media: mediaList,
        localUnits: unitList,
        quizCategories: quizCatList,
      };
    });

    console.info('[bootstrap] Response ready', {
      cacheHit: hit,
      divisions: data.divisions?.length ?? 0,
      places: data.places?.length ?? 0,
      durationMs: Math.round(performance.now() - startedAt),
    });
    sendCached(res, data, hit, 120);
  } catch (error: any) {
    const pgCode = error?.code || error?.cause?.code;
    const safeMsg = String(error?.message || 'Unknown bootstrap error').replace(
      /postgres(?:ql)?:\/\/[^\s'"]+/gi,
      '[redacted-db-uri]'
    );
    console.error('[bootstrap] Failed to query encyclopedia data:', {
      code: pgCode,
      message: safeMsg,
    });
    const isDbOutage =
      pgCode === '42P01' ||
      pgCode === '28P01' ||
      pgCode === 'ECONNREFUSED' ||
      pgCode === 'ENOTFOUND' ||
      pgCode === 'ETIMEDOUT';
    res.status(isDbOutage ? 503 : 500).json({
      error: isDbOutage
        ? 'Database service is unavailable or schema is not initialized.'
        : 'Failed to load encyclopedia data.',
    });
  }
});

// 2. Divisions
router.get('/divisions', async (_req, res) => {
  try {
    const { data, hit } = await getOrSetCache('public:divisions', 1_200_000, async () => {
      const [divs, dists] = await Promise.all([
        db.select().from(divisions).orderBy(asc(divisions.id)),
        db
          .select({
            id: districts.id,
            divisionId: districts.divisionId,
            slug: districts.slug,
            nameBn: districts.nameBn,
            nameEn: districts.nameEn,
            establishedYear: districts.establishedYear,
            formerNames: districts.formerNames,
          })
          .from(districts)
          .orderBy(asc(districts.nameEn)),
      ]);
      return divs.map((div) => ({
        ...div,
        districts: dists.filter((d) => d.divisionId === div.id),
      }));
    });
    sendCached(res, data, hit, 180);
  } catch (error) {
    console.error('Divisions query error:', error);
    res.status(500).json({ error: 'Failed to load divisions.' });
  }
});

router.get('/divisions/:slug', async (req, res) => {
  try {
    const slug = req.params.slug;
    const lang = String(req.query.lang || 'bn');
    const { data, hit } = await getOrSetCache(`public:division:${slug}:${lang}`, 1_200_000, async () => {
      const found = await db.select().from(divisions).where(eq(divisions.slug, slug)).limit(1);
      if (!found.length) return null;
      const division = found[0];

      const divDistricts = await db
        .select({
          id: districts.id,
          divisionId: districts.divisionId,
          slug: districts.slug,
          nameBn: districts.nameBn,
          nameEn: districts.nameEn,
          formerNames: districts.formerNames,
          establishedYear: districts.establishedYear,
          summaryBn: districts.summaryBn,
          summaryEn: districts.summaryEn,
          latitude: districts.latitude,
          longitude: districts.longitude,
        })
        .from(districts)
        .where(eq(districts.divisionId, division.id))
        .orderBy(asc(districts.nameEn));

      const districtIds = divDistricts.map((d) => d.id);
      const [divPlaces, divPersonalities, divArticles, citations, translation] = await Promise.all([
        districtIds.length
          ? db
              .select({
                id: historicalPlaces.id,
                slug: historicalPlaces.slug,
                districtId: historicalPlaces.districtId,
                category: historicalPlaces.category,
                travelCategory: historicalPlaces.travelCategory,
                nameBn: historicalPlaces.nameBn,
                nameEn: historicalPlaces.nameEn,
                coverImage: historicalPlaces.coverImage,
                establishedPeriodBn: historicalPlaces.establishedPeriodBn,
                summaryBn: historicalPlaces.summaryBn,
                summaryEn: historicalPlaces.summaryEn,
                latitude: historicalPlaces.latitude,
                longitude: historicalPlaces.longitude,
              })
              .from(historicalPlaces)
              .where(
                and(
                  inArray(historicalPlaces.districtId, districtIds),
                  eq(historicalPlaces.isPublished, true),
                  isNull(historicalPlaces.deletedAt)
                )
              )
          : Promise.resolve([]),
        districtIds.length
          ? db.select().from(personalities).where(inArray(personalities.districtId, districtIds))
          : Promise.resolve([]),
        districtIds.length
          ? db
              .select({
                id: articles.id,
                slug: articles.slug,
                contentType: articles.contentType,
                titleBn: articles.titleBn,
                titleEn: articles.titleEn,
                excerptBn: articles.excerptBn,
                excerptEn: articles.excerptEn,
                districtId: articles.districtId,
              })
              .from(articles)
              .where(and(inArray(articles.districtId, districtIds), eq(articles.status, 'published')))
          : Promise.resolve([]),
        getCitationsFor('division', division.id),
        getApprovedTranslation('division', division.id, lang),
      ]);

      return {
        division,
        districts: divDistricts,
        places: divPlaces,
        personalities: divPersonalities.map(enrichPersonality),
        articles: divArticles,
        sources: citations,
        translation,
      };
    });

    if (!data) return res.status(404).json({ error: 'Division not found.' });
    sendCached(res, data, hit, 180);
  } catch (error) {
    console.error('Division detail error:', error);
    res.status(500).json({ error: 'Failed to load division details.' });
  }
});

// 3. Districts (All 64)
router.get('/districts', async (req, res) => {
  try {
    const divisionSlug = req.query.division ? String(req.query.division) : 'all';
    const { data, hit } = await getOrSetCache(`public:districts:${divisionSlug}`, 1_200_000, async () => {
      const [allDivs, rows] = await Promise.all([
        db
          .select({
            id: divisions.id,
            slug: divisions.slug,
            nameBn: divisions.nameBn,
            nameEn: divisions.nameEn,
          })
          .from(divisions),
        db
          .select({
            id: districts.id,
            divisionId: districts.divisionId,
            slug: districts.slug,
            nameBn: districts.nameBn,
            nameEn: districts.nameEn,
            formerNames: districts.formerNames,
            establishedYear: districts.establishedYear,
            areaSqKm: districts.areaSqKm,
            population: districts.population,
            populationYear: districts.populationYear,
            summaryBn: districts.summaryBn,
            summaryEn: districts.summaryEn,
            latitude: districts.latitude,
            longitude: districts.longitude,
            coverImage: districts.coverImage,
            verificationStatus: districts.verificationStatus,
          })
          .from(districts)
          .orderBy(asc(districts.nameEn)),
      ]);
      const divById = new Map(allDivs.map((d) => [d.id, d]));

      let filtered = rows;
      if (divisionSlug !== 'all') {
        const targetDiv = allDivs.find((d) => d.slug === divisionSlug);
        if (targetDiv) filtered = rows.filter((r) => r.divisionId === targetDiv.id);
      }

      return filtered.map((r) => ({
        ...r,
        division: divById.get(r.divisionId) || null,
      }));
    });
    sendCached(res, data, hit, 180);
  } catch (error) {
    console.error('Districts list error:', error);
    res.status(500).json({ error: 'Failed to load districts.' });
  }
});

router.get('/districts/:slug', async (req, res) => {
  try {
    const slug = req.params.slug;
    const lang = String(req.query.lang || 'bn');
    const { data, hit } = await getOrSetCache(`public:district:${slug}:${lang}`, 1_200_000, async () => {
      const found = await db.select().from(districts).where(eq(districts.slug, slug)).limit(1);
      if (!found.length) return null;
      const district = found[0];

      const [divRows, units, places, events, people, distArticles, distMedia, citations, translation, allPublishedPlaces, sameDivDistricts] = await Promise.all([
        db.select().from(divisions).where(eq(divisions.id, district.divisionId)).limit(1),
        db
          .select()
          .from(localUnits)
          .where(eq(localUnits.districtId, district.id))
          .orderBy(asc(localUnits.unitType), asc(localUnits.nameEn)),
        db
          .select()
          .from(historicalPlaces)
          .where(
            and(
              eq(historicalPlaces.districtId, district.id),
              eq(historicalPlaces.isPublished, true),
              isNull(historicalPlaces.deletedAt)
            )
          ),
        db
          .select()
          .from(historicalEvents)
          .where(eq(historicalEvents.districtId, district.id))
          .orderBy(asc(historicalEvents.eventYear)),
        db.select().from(personalities).where(eq(personalities.districtId, district.id)),
        db
          .select()
          .from(articles)
          .where(and(eq(articles.districtId, district.id), eq(articles.status, 'published'))),
        db.select().from(mediaAssets).where(eq(mediaAssets.districtId, district.id)),
        getCitationsFor('district', district.id),
        getApprovedTranslation('district', district.id, lang),
        db
          .select({
            id: historicalPlaces.id,
            slug: historicalPlaces.slug,
            districtId: historicalPlaces.districtId,
            category: historicalPlaces.category,
            travelCategory: historicalPlaces.travelCategory,
            nameBn: historicalPlaces.nameBn,
            nameEn: historicalPlaces.nameEn,
            coverImage: historicalPlaces.coverImage,
            exactLocationBn: historicalPlaces.exactLocationBn,
            exactLocationEn: historicalPlaces.exactLocationEn,
            establishedPeriodBn: historicalPlaces.establishedPeriodBn,
            summaryBn: historicalPlaces.summaryBn,
            summaryEn: historicalPlaces.summaryEn,
            latitude: historicalPlaces.latitude,
            longitude: historicalPlaces.longitude,
          })
          .from(historicalPlaces)
          .where(and(eq(historicalPlaces.isPublished, true), isNull(historicalPlaces.deletedAt))),
        db
          .select({ id: districts.id })
          .from(districts)
          .where(eq(districts.divisionId, district.divisionId)),
      ]);

      const directPlaceIds = new Set(places.map((p) => p.id));
      const nearbyRegionalPlaces = allPublishedPlaces
        .filter((p) => !directPlaceIds.has(p.id))
        .map((p) => ({
          ...p,
          distanceKm: haversineKm(district.latitude, district.longitude, p.latitude, p.longitude),
        }))
        .sort((a, b) => a.distanceKm - b.distanceKm)
        .slice(0, 4);

      const sameDivIds = sameDivDistricts.map((d) => d.id).filter((id) => id !== district.id);
      const divisionPeople =
        people.length === 0 && sameDivIds.length > 0
          ? await db.select().from(personalities).where(inArray(personalities.districtId, sameDivIds)).limit(4)
          : [];

      return {
        district,
        division: divRows[0] || null,
        localUnits: units,
        places,
        nearbyRegionalPlaces,
        events,
        personalities: people.map(enrichPersonality),
        divisionPersonalities: divisionPeople.map(enrichPersonality),
        articles: distArticles,
        media: distMedia,
        sources: citations,
        translation,
      };
    });

    if (!data) return res.status(404).json({ error: 'District not found.' });

    // Non-blocking background view counter
    void db
      .update(districts)
      .set({ viewCount: sql`${districts.viewCount} + 1` })
      .where(eq(districts.id, data.district.id))
      .catch(() => {});

    sendCached(res, data, hit, 120);
  } catch (error) {
    console.error('District detail error:', error);
    res.status(500).json({ error: 'Failed to load district profile.' });
  }
});

// 4. Local Units (Upazilas, Unions, Mouzas, Villages)
router.get('/local-units', async (req, res) => {
  try {
    const unitType = req.query.type ? String(req.query.type) : 'all';
    const districtSlug = req.query.district ? String(req.query.district) : 'all';
    const { data, hit } = await getOrSetCache(`public:local-units:${unitType}:${districtSlug}`, 1_200_000, async () => {
      const [allUnits, allDistricts] = await Promise.all([
        db.select().from(localUnits).orderBy(asc(localUnits.unitType), asc(localUnits.nameEn)),
        db
          .select({ id: districts.id, slug: districts.slug, nameBn: districts.nameBn, nameEn: districts.nameEn })
          .from(districts),
      ]);
      const distById = new Map(allDistricts.map((d) => [d.id, d]));

      let filtered = allUnits;
      if (unitType !== 'all') filtered = filtered.filter((u) => u.unitType === unitType);
      if (districtSlug !== 'all') {
        const target = allDistricts.find((d) => d.slug === districtSlug);
        if (target) filtered = filtered.filter((u) => u.districtId === target.id);
      }

      return filtered.map((u) => ({
        ...u,
        district: distById.get(u.districtId) || null,
      }));
    });
    sendCached(res, data, hit, 180);
  } catch (error) {
    console.error('Local units list error:', error);
    res.status(500).json({ error: 'Failed to load local units.' });
  }
});

router.get('/local-units/:slug', async (req, res) => {
  try {
    const slug = req.params.slug;
    const { data, hit } = await getOrSetCache(`public:local-unit:${slug}`, 1_200_000, async () => {
      const found = await db.select().from(localUnits).where(eq(localUnits.slug, slug)).limit(1);
      if (!found.length) return null;
      const unit = found[0];

      const [distRows, children, parentRows, citations] = await Promise.all([
        db.select().from(districts).where(eq(districts.id, unit.districtId)).limit(1),
        db.select().from(localUnits).where(eq(localUnits.parentId, unit.id)),
        unit.parentId ? db.select().from(localUnits).where(eq(localUnits.id, unit.parentId)).limit(1) : Promise.resolve([]),
        getCitationsFor('local_unit', unit.id),
      ]);

      const district = distRows[0] || null;
      const divRows = district
        ? await db.select().from(divisions).where(eq(divisions.id, district.divisionId)).limit(1)
        : [];

      return {
        unit,
        parent: parentRows[0] || null,
        children,
        district,
        division: divRows[0] || null,
        sources: citations,
      };
    });

    if (!data) return res.status(404).json({ error: 'Location not found.' });
    sendCached(res, data, hit, 180);
  } catch (error) {
    console.error('Local unit detail error:', error);
    res.status(500).json({ error: 'Failed to load location details.' });
  }
});

// 5. Historical Places & Destinations
router.get('/places', async (req, res) => {
  try {
    const category = req.query.category ? String(req.query.category) : 'all';
    const travelCategory = req.query.travelCategory ? String(req.query.travelCategory) : 'all';
    const districtSlug = req.query.district ? String(req.query.district) : 'all';
    const periodSlug = req.query.period ? String(req.query.period) : 'all';

    const cacheKey = `public:places:${category}:${travelCategory}:${districtSlug}:${periodSlug}`;
    const { data, hit } = await getOrSetCache(cacheKey, 1_200_000, async () => {
      const [allPlaces, allDists, allPeriods] = await Promise.all([
        db
          .select({
            id: historicalPlaces.id,
            slug: historicalPlaces.slug,
            districtId: historicalPlaces.districtId,
            periodId: historicalPlaces.periodId,
            category: historicalPlaces.category,
            travelCategory: historicalPlaces.travelCategory,
            bestSeason: historicalPlaces.bestSeason,
            nameBn: historicalPlaces.nameBn,
            nameEn: historicalPlaces.nameEn,
            coverImage: historicalPlaces.coverImage,
            exactLocationBn: historicalPlaces.exactLocationBn,
            exactLocationEn: historicalPlaces.exactLocationEn,
            latitude: historicalPlaces.latitude,
            longitude: historicalPlaces.longitude,
            establishedPeriodBn: historicalPlaces.establishedPeriodBn,
            establishedPeriodEn: historicalPlaces.establishedPeriodEn,
            founderBn: historicalPlaces.founderBn,
            summaryBn: historicalPlaces.summaryBn,
            summaryEn: historicalPlaces.summaryEn,
            isFeatured: historicalPlaces.isFeatured,
            verificationStatus: historicalPlaces.verificationStatus,
            viewCount: historicalPlaces.viewCount,
          })
          .from(historicalPlaces)
          .where(and(eq(historicalPlaces.isPublished, true), isNull(historicalPlaces.deletedAt)))
          .orderBy(desc(historicalPlaces.isFeatured), asc(historicalPlaces.id)),
        db
          .select({ id: districts.id, divisionId: districts.divisionId, slug: districts.slug, nameBn: districts.nameBn, nameEn: districts.nameEn })
          .from(districts),
        db
          .select({ id: historicalPeriods.id, slug: historicalPeriods.slug, nameBn: historicalPeriods.nameBn, nameEn: historicalPeriods.nameEn })
          .from(historicalPeriods),
      ]);

      const distById = new Map(allDists.map((d) => [d.id, d]));
      const periodById = new Map(allPeriods.map((p) => [p.id, p]));

      let filtered = allPlaces;
      if (category !== 'all') filtered = filtered.filter((p) => p.category === category);
      if (travelCategory !== 'all') filtered = filtered.filter((p) => p.travelCategory === travelCategory);
      if (districtSlug !== 'all') {
        const target = allDists.find((d) => d.slug === districtSlug);
        if (target) filtered = filtered.filter((p) => p.districtId === target.id);
      }
      if (periodSlug !== 'all') {
        const target = allPeriods.find((p) => p.slug === periodSlug);
        if (target) filtered = filtered.filter((p) => p.periodId === target.id);
      }

      return filtered.map((p) => ({
        ...p,
        district: distById.get(p.districtId) || null,
        period: p.periodId ? periodById.get(p.periodId) || null : null,
      }));
    });

    sendCached(res, data, hit, 120);
  } catch (error) {
    console.error('Places query error:', error);
    res.status(500).json({ error: 'Failed to load historical places.' });
  }
});

// Enriched Museum & Destination Guide Place Detail endpoint
router.get('/places/:slug', async (req, res) => {
  try {
    const slug = req.params.slug;
    const lang = String(req.query.lang || 'bn');

    const { data, hit } = await getOrSetCache(`public:place:${slug}:${lang}`, 900_000, async () => {
      const found = await db
        .select()
        .from(historicalPlaces)
        .where(and(eq(historicalPlaces.slug, slug), eq(historicalPlaces.isPublished, true), isNull(historicalPlaces.deletedAt)))
        .limit(1);
      if (!found.length) return null;
      const place = found[0];

      const [distRows, periodRows, allPlacesSlim, timelineRows, reviewRows, citations, translation] = await Promise.all([
        db.select().from(districts).where(eq(districts.id, place.districtId)).limit(1),
        place.periodId
          ? db.select().from(historicalPeriods).where(eq(historicalPeriods.id, place.periodId)).limit(1)
          : Promise.resolve([]),
        db
          .select({
            id: historicalPlaces.id,
            slug: historicalPlaces.slug,
            districtId: historicalPlaces.districtId,
            category: historicalPlaces.category,
            travelCategory: historicalPlaces.travelCategory,
            nameBn: historicalPlaces.nameBn,
            nameEn: historicalPlaces.nameEn,
            coverImage: historicalPlaces.coverImage,
            establishedPeriodBn: historicalPlaces.establishedPeriodBn,
            summaryBn: historicalPlaces.summaryBn,
            summaryEn: historicalPlaces.summaryEn,
            latitude: historicalPlaces.latitude,
            longitude: historicalPlaces.longitude,
          })
          .from(historicalPlaces)
          .where(and(eq(historicalPlaces.isPublished, true), isNull(historicalPlaces.deletedAt))),
        db
          .select()
          .from(placeTimelineEvents)
          .where(and(eq(placeTimelineEvents.placeId, place.id), eq(placeTimelineEvents.isPublished, true)))
          .orderBy(asc(placeTimelineEvents.sortOrder), asc(placeTimelineEvents.id)),
        db
          .select({
            id: travelReviews.id,
            authorName: travelReviews.authorName,
            rating: travelReviews.rating,
            title: travelReviews.title,
            comment: travelReviews.comment,
            travelTips: travelReviews.travelTips,
            visitDate: travelReviews.visitDate,
            photoUrl: travelReviews.photoUrl,
            createdAt: travelReviews.createdAt,
          })
          .from(travelReviews)
          .where(and(eq(travelReviews.placeId, place.id), eq(travelReviews.status, 'approved')))
          .orderBy(desc(travelReviews.createdAt))
          .limit(30),
        getCitationsFor('place', place.id),
        getApprovedTranslation('place', place.id, lang),
      ]);

      const district = distRows[0] || null;
      const divRows = district
        ? await db.select().from(divisions).where(eq(divisions.id, district.divisionId)).limit(1)
        : [];

      // Exact Haversine nearby destinations (return top 8 so users can filter by category)
      const nearby = allPlacesSlim
        .filter((p) => p.id !== place.id)
        .map((p) => ({
          ...p,
          distanceKm: haversineKm(place.latitude, place.longitude, p.latitude, p.longitude),
        }))
        .sort((a, b) => a.distanceKm - b.distanceKm)
        .slice(0, 8);

      const ratingCount = reviewRows.length;
      const avgRating =
        ratingCount > 0 ? Math.round((reviewRows.reduce((acc, r) => acc + r.rating, 0) / ratingCount) * 10) / 10 : null;

      return {
        place,
        district,
        division: divRows[0] || null,
        period: periodRows[0] || null,
        timelineEvents: timelineRows,
        reviews: reviewRows,
        reviewSummary: {
          count: ratingCount,
          averageRating: avgRating,
        },
        nearbyPlaces: nearby,
        sources: citations,
        translation,
      };
    });

    if (!data) return res.status(404).json({ error: 'Historical place not found.' });

    // Non-blocking background view counter
    void db
      .update(historicalPlaces)
      .set({ viewCount: sql`${historicalPlaces.viewCount} + 1` })
      .where(eq(historicalPlaces.id, data.place.id))
      .catch(() => {});

    sendCached(res, data, hit, 90);
  } catch (error) {
    console.error('Place detail error:', error);
    res.status(500).json({ error: 'Failed to load historical place details.' });
  }
});

// 6. National Timeline
router.get('/timeline', async (_req, res) => {
  try {
    const { data, hit } = await getOrSetCache('public:timeline', 1_200_000, async () => {
      const [periods, events, allDists] = await Promise.all([
        db.select().from(historicalPeriods).orderBy(asc(historicalPeriods.startYear), asc(historicalPeriods.sortOrder)),
        db.select().from(historicalEvents).orderBy(asc(historicalEvents.eventYear)),
        db
          .select({ id: districts.id, slug: districts.slug, nameBn: districts.nameBn, nameEn: districts.nameEn })
          .from(districts),
      ]);
      const distById = new Map(allDists.map((d) => [d.id, d]));

      return periods.map((p) => ({
        ...p,
        events: events
          .filter((e) => e.periodId === p.id)
          .map((e) => ({
            ...e,
            district: e.districtId ? distById.get(e.districtId) || null : null,
          })),
      }));
    });
    sendCached(res, data, hit, 180);
  } catch (error) {
    console.error('Timeline query error:', error);
    res.status(500).json({ error: 'Failed to load historical timeline.' });
  }
});

// 7. Personalities Directory & Individual Biography Profile
router.get('/personalities', async (_req, res) => {
  try {
    const { data, hit } = await getOrSetCache('public:personalities', 1_200_000, async () => {
      const [people, allDists] = await Promise.all([
        db.select().from(personalities).orderBy(asc(personalities.id)),
        db
          .select({ id: districts.id, slug: districts.slug, nameBn: districts.nameBn, nameEn: districts.nameEn })
          .from(districts),
      ]);
      const distById = new Map(allDists.map((d) => [d.id, d]));
      return people.map((p) => ({
        ...enrichPersonality(p),
        district: p.districtId ? distById.get(p.districtId) || null : null,
      }));
    });
    sendCached(res, data, hit, 300);
  } catch (error) {
    console.error('Personalities error:', error);
    res.status(500).json({ error: 'Failed to load historical personalities.' });
  }
});

router.get('/personalities/:slug', async (req, res) => {
  try {
    const slug = req.params.slug;
    const { data, hit } = await getOrSetCache(`public:personality:${slug}`, 1_200_000, async () => {
      const found = await db.select().from(personalities).where(eq(personalities.slug, slug)).limit(1);
      if (!found.length) return null;
      const person = enrichPersonality(found[0]);

      const [distRows, allPeople, allSources] = await Promise.all([
        person.districtId ? db.select().from(districts).where(eq(districts.id, person.districtId)).limit(1) : Promise.resolve([]),
        db.select().from(personalities).orderBy(asc(personalities.id)),
        db.select().from(sources).orderBy(asc(sources.id)).limit(3),
      ]);

      const district = distRows[0] || null;
      const [divRows, relatedPlaces, relatedEvents] = await Promise.all([
        district ? db.select().from(divisions).where(eq(divisions.id, district.divisionId)).limit(1) : Promise.resolve([]),
        district
          ? db
              .select({
                id: historicalPlaces.id,
                slug: historicalPlaces.slug,
                category: historicalPlaces.category,
                nameBn: historicalPlaces.nameBn,
                nameEn: historicalPlaces.nameEn,
                coverImage: historicalPlaces.coverImage,
                establishedPeriodBn: historicalPlaces.establishedPeriodBn,
                summaryBn: historicalPlaces.summaryBn,
                summaryEn: historicalPlaces.summaryEn,
              })
              .from(historicalPlaces)
              .where(
                and(
                  eq(historicalPlaces.districtId, district.id),
                  eq(historicalPlaces.isPublished, true),
                  isNull(historicalPlaces.deletedAt)
                )
              )
              .limit(4)
          : Promise.resolve([]),
        district
          ? db
              .select()
              .from(historicalEvents)
              .where(eq(historicalEvents.districtId, district.id))
              .orderBy(asc(historicalEvents.eventYear))
              .limit(5)
          : Promise.resolve([]),
      ]);

      const otherPersonalities = allPeople
        .filter((p) => p.id !== person.id)
        .slice(0, 6)
        .map(enrichPersonality);

      return {
        personality: person,
        district,
        division: divRows[0] || null,
        relatedPlaces,
        relatedEvents,
        otherPersonalities,
        sources: allSources,
      };
    });

    if (!data) return res.status(404).json({ error: 'Historical personality not found.' });
    sendCached(res, data, hit, 180);
  } catch (error) {
    console.error('Personality detail error:', error);
    res.status(500).json({ error: 'Failed to load personality profile.' });
  }
});

// 8. Articles & Knowledge Library
router.get('/articles', async (req, res) => {
  try {
    const contentType = req.query.type ? String(req.query.type) : 'all';
    const { data, hit } = await getOrSetCache(`public:articles:${contentType}`, 1_200_000, async () => {
      const rows = await db
        .select({
          id: articles.id,
          slug: articles.slug,
          contentType: articles.contentType,
          titleBn: articles.titleBn,
          titleEn: articles.titleEn,
          excerptBn: articles.excerptBn,
          excerptEn: articles.excerptEn,
          districtId: articles.districtId,
          coverImage: articles.coverImage,
          authorCredit: articles.authorCredit,
          status: articles.status,
          verificationStatus: articles.verificationStatus,
          epistemicStatus: articles.epistemicStatus,
          tags: articles.tags,
          publishedAt: articles.publishedAt,
        })
        .from(articles)
        .where(eq(articles.status, 'published'))
        .orderBy(desc(articles.publishedAt));
      return contentType !== 'all' ? rows.filter((a) => a.contentType === contentType) : rows;
    });
    sendCached(res, data, hit, 120);
  } catch (error) {
    console.error('Articles error:', error);
    res.status(500).json({ error: 'Failed to load articles.' });
  }
});

router.get('/articles/:slug', async (req, res) => {
  try {
    const slug = req.params.slug;
    const lang = String(req.query.lang || 'bn');
    const { data, hit } = await getOrSetCache(`public:article:${slug}:${lang}`, 1_200_000, async () => {
      const found = await db.select().from(articles).where(eq(articles.slug, slug)).limit(1);
      if (!found.length) return null;
      const article = found[0];

      const [distRows, periodRows, citations, translation] = await Promise.all([
        article.districtId ? db.select().from(districts).where(eq(districts.id, article.districtId)).limit(1) : Promise.resolve([]),
        article.periodId
          ? db.select().from(historicalPeriods).where(eq(historicalPeriods.id, article.periodId)).limit(1)
          : Promise.resolve([]),
        getCitationsFor('article', article.id),
        getApprovedTranslation('article', article.id, lang),
      ]);

      return {
        article,
        district: distRows[0] || null,
        period: periodRows[0] || null,
        sources: citations,
        translation,
      };
    });

    if (!data) return res.status(404).json({ error: 'Article not found.' });

    void db
      .update(articles)
      .set({ viewCount: sql`${articles.viewCount} + 1` })
      .where(eq(articles.id, data.article.id))
      .catch(() => {});

    sendCached(res, data, hit, 120);
  } catch (error) {
    console.error('Article detail error:', error);
    res.status(500).json({ error: 'Failed to load article.' });
  }
});

// 9. Photo Archive & Research Sources
router.get('/media', async (_req, res) => {
  try {
    const { data, hit } = await getOrSetCache('public:media', 1_200_000, async () => {
      const [items, allDists] = await Promise.all([
        db.select().from(mediaAssets).orderBy(desc(mediaAssets.id)),
        db
          .select({ id: districts.id, slug: districts.slug, nameBn: districts.nameBn, nameEn: districts.nameEn })
          .from(districts),
      ]);
      const distById = new Map(allDists.map((d) => [d.id, d]));
      return items.map((m) => ({
        ...m,
        district: m.districtId ? distById.get(m.districtId) || null : null,
      }));
    });
    sendCached(res, data, hit, 180);
  } catch (error) {
    console.error('Media archive error:', error);
    res.status(500).json({ error: 'Failed to load archival media.' });
  }
});

router.get('/sources', async (_req, res) => {
  try {
    const { data, hit } = await getOrSetCache('public:sources', 1_200_000, async () => {
      return db.select().from(sources).orderBy(asc(sources.id));
    });
    sendCached(res, data, hit, 180);
  } catch (error) {
    console.error('Sources error:', error);
    res.status(500).json({ error: 'Failed to load reference library.' });
  }
});

// 10. Slim Interactive Map Data (with popup thumbnails & short descriptions)
router.get('/map-data', async (_req, res) => {
  try {
    const { data, hit } = await getOrSetCache('public:map-data', 1_200_000, async () => {
      const [divs, dists, units, places, periods] = await Promise.all([
        db
          .select({
            id: divisions.id,
            slug: divisions.slug,
            nameBn: divisions.nameBn,
            nameEn: divisions.nameEn,
            latitude: divisions.latitude,
            longitude: divisions.longitude,
          })
          .from(divisions)
          .orderBy(asc(divisions.id)),
        db
          .select({
            id: districts.id,
            divisionId: districts.divisionId,
            slug: districts.slug,
            nameBn: districts.nameBn,
            nameEn: districts.nameEn,
            establishedYear: districts.establishedYear,
            formerNames: districts.formerNames,
            summaryBn: districts.summaryBn,
            summaryEn: districts.summaryEn,
            coverImage: districts.coverImage,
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
            nameOriginBn: localUnits.nameOriginBn,
            latitude: localUnits.latitude,
            longitude: localUnits.longitude,
          })
          .from(localUnits)
          .orderBy(asc(localUnits.id)),
        db
          .select({
            id: historicalPlaces.id,
            slug: historicalPlaces.slug,
            districtId: historicalPlaces.districtId,
            periodId: historicalPlaces.periodId,
            category: historicalPlaces.category,
            travelCategory: historicalPlaces.travelCategory,
            nameBn: historicalPlaces.nameBn,
            nameEn: historicalPlaces.nameEn,
            coverImage: historicalPlaces.coverImage,
            exactLocationBn: historicalPlaces.exactLocationBn,
            exactLocationEn: historicalPlaces.exactLocationEn,
            establishedPeriodBn: historicalPlaces.establishedPeriodBn,
            summaryBn: historicalPlaces.summaryBn,
            summaryEn: historicalPlaces.summaryEn,
            latitude: historicalPlaces.latitude,
            longitude: historicalPlaces.longitude,
          })
          .from(historicalPlaces)
          .where(and(eq(historicalPlaces.isPublished, true), isNull(historicalPlaces.deletedAt))),
        db
          .select({
            id: historicalPeriods.id,
            slug: historicalPeriods.slug,
            nameBn: historicalPeriods.nameBn,
            nameEn: historicalPeriods.nameEn,
            yearRangeBn: historicalPeriods.yearRangeBn,
          })
          .from(historicalPeriods)
          .orderBy(asc(historicalPeriods.sortOrder)),
      ]);
      return {
        divisions: divs,
        districts: dists,
        localUnits: units.filter((u) => u.latitude !== null && u.longitude !== null),
        places,
        periods,
      };
    });
    sendCached(res, data, hit, 240);
  } catch (error) {
    console.error('Map data error:', error);
    res.status(500).json({ error: 'Failed to load map dataset.' });
  }
});

// 11. Global Search Engine (Cached corpus for sub-20ms search latency!)
const SPELLING_SYNONYMS: Record<string, string[]> = {
  comilla: ['cumilla', 'কুমিল্লা'],
  cumilla: ['comilla', 'কুমিল্লা'],
  chittagong: ['chattogram', 'চট্টগ্রাম'],
  chattogram: ['chittagong', 'চট্টগ্রাম'],
  barisal: ['barishal', 'বরিশাল'],
  bogra: ['bogura', 'বগুড়া'],
  jessore: ['jashore', 'যশোর'],
  dacca: ['dhaka', 'ঢাকা', 'জাহাঙ্গীরনগর'],
  jahangirnagar: ['dhaka', 'ঢাকা'],
  sonargaon: ['সোনারগাঁও', 'panam', 'পানাম', 'সুবর্ণগ্রাম'],
  muradnagar: ['মুরাদনগর'],
  sundarbans: ['সুন্দরবন', 'mangrove', 'খুলনা', 'বাগেরহাট'],
  'coxs': ['কক্সবাজার', 'beach', 'সমুদ্র'],
  srimangal: ['শ্রীমঙ্গল', 'tea', 'চা', 'লাউয়াছড়া'],
  sajek: ['সাজেক', 'রাঙ্গামাটি', 'পাহাড়', 'hill'],
  'মসজিদ': ['mosque', 'ষাটগম্বুজ', 'মসজিদ'],
  'রাজধানী': ['capital', 'পুণ্ড্রনগর', 'সোনারগাঁও', 'ঢাকা', 'গৌড়'],
};

function tokenizeQuery(rawQuery: string): string[] {
  const cleaned = rawQuery
    .toLowerCase()
    .replace(/[?!.,;:'"()।]/g, ' ')
    .trim();
  const stopWords = new Set([
    'এর',
    'র',
    'কী',
    'কি',
    'কোথায়',
    'ছিল',
    'ইতিহাস',
    'সম্পর্কে',
    'জেলার',
    'আমার',
    'the',
    'of',
    'in',
    'near',
    'history',
    'what',
    'was',
    'is',
  ]);
  const baseTokens = cleaned.split(/\s+/).filter((t) => t.length >= 2 && !stopWords.has(t));
  const expanded = new Set<string>(baseTokens.length ? baseTokens : cleaned ? [cleaned] : []);

  for (const tok of [...expanded]) {
    for (const [k, syns] of Object.entries(SPELLING_SYNONYMS)) {
      if (tok.includes(k) || k.includes(tok)) {
        syns.forEach((s) => expanded.add(s));
      }
    }
    if (tok.endsWith('য়ের') || tok.endsWith('ের')) {
      expanded.add(tok.replace(/(য়ের|ের)$/, ''));
    }
  }
  return Array.from(expanded).slice(0, 8);
}

async function getCachedSearchCorpus() {
  return getOrSetCache('public:search-corpus', 1_200_000, async () => {
    const [divs, dists, units, places, events, people, arts, srcs] = await Promise.all([
      db.select().from(divisions),
      db.select().from(districts),
      db.select().from(localUnits),
      db
        .select()
        .from(historicalPlaces)
        .where(and(eq(historicalPlaces.isPublished, true), isNull(historicalPlaces.deletedAt))),
      db.select().from(historicalEvents),
      db.select().from(personalities),
      db.select().from(articles).where(eq(articles.status, 'published')),
      db.select().from(sources).where(eq(sources.verificationStatus, 'verified')),
    ]);
    return { divs, dists, units, places, events, people, arts, srcs };
  });
}

router.get('/search', async (req, res) => {
  try {
    const q = String(req.query.q || '').trim();
    const category = req.query.category ? String(req.query.category) : '';

    if (!q) {
      return res.json({
        query: '',
        results: [],
        popularSearches: [
          'বাংলাদেশের প্রাচীন রাজধানী',
          'কুমিল্লা জেলার ইতিহাস',
          'মুরাদনগর নামকরণের ইতিহাস',
          'ঢাকার পুরাতন নাম',
          'সোনারগাঁও',
          'ষাটগম্বুজ মসজিদ',
          'সুন্দরবন',
          'কক্সবাজার',
        ],
      });
    }

    const tokens = tokenizeQuery(q);
    const { data: corpus, hit } = await getCachedSearchCorpus();
    const { divs, dists, units, places, events, people, arts } = corpus;

    const scoreText = (haystack: string) => {
      const lower = haystack.toLowerCase();
      let score = 0;
      if (lower.includes(q.toLowerCase())) score += 10;
      for (const t of tokens) {
        if (lower.includes(t)) score += 3;
      }
      return score;
    };

    const results: Array<{
      type: string;
      id: number;
      slug: string;
      titleBn: string;
      titleEn: string;
      summaryBn: string;
      summaryEn: string;
      route: string;
      meta?: string;
      score: number;
    }> = [];

    for (const d of divs) {
      const sc = scoreText(`${d.nameBn} ${d.nameEn} ${d.nameOriginBn || ''} ${d.historicalBackgroundBn || ''}`);
      if (sc > 0) {
        results.push({
          type: 'division',
          id: d.id,
          slug: d.slug,
          titleBn: d.nameBn,
          titleEn: d.nameEn,
          summaryBn: d.historicalBackgroundBn || '',
          summaryEn: d.historicalBackgroundEn || '',
          route: `/divisions/${d.slug}`,
          meta: 'বিভাগ · Division',
          score: sc + 1,
        });
      }
    }

    for (const d of dists) {
      const sc = scoreText(
        `${d.nameBn} ${d.nameEn} ${d.formerNames || ''} ${d.nameOriginBn || ''} ${d.summaryBn || ''} ${d.summaryEn || ''}`
      );
      if (sc > 0) {
        results.push({
          type: 'district',
          id: d.id,
          slug: d.slug,
          titleBn: `${d.nameBn} জেলা`,
          titleEn: `${d.nameEn} District`,
          summaryBn: d.summaryBn || '',
          summaryEn: d.summaryEn || '',
          route: `/districts/${d.slug}`,
          meta: d.formerNames ? `পূর্বনাম: ${d.formerNames}` : `প্রতিষ্ঠা: ${d.establishedYear}`,
          score: sc + 2,
        });
      }
    }

    for (const u of units) {
      const sc = scoreText(
        `${u.nameBn} ${u.nameEn} ${u.alternativeSpellings || ''} ${u.previousNames || ''} ${u.nameOriginBn || ''} ${u.landmarksBn || ''}`
      );
      if (sc > 0) {
        results.push({
          type: 'local_unit',
          id: u.id,
          slug: u.slug,
          titleBn: u.nameBn,
          titleEn: u.nameEn,
          summaryBn: u.nameOriginBn || u.establishmentHistoryBn || '',
          summaryEn: u.nameOriginEn || '',
          route: `/local-units/${u.slug}`,
          meta: u.unitType.toUpperCase(),
          score: sc + 2,
        });
      }
    }

    for (const p of places) {
      const sc = scoreText(
        `${p.nameBn} ${p.nameEn} ${p.category} ${p.travelCategory || ''} ${p.exactLocationBn || ''} ${p.summaryBn} ${p.summaryEn} ${p.historicalBackgroundBn || ''}`
      );
      if (sc > 0) {
        results.push({
          type: 'place',
          id: p.id,
          slug: p.slug,
          titleBn: p.nameBn,
          titleEn: p.nameEn,
          summaryBn: p.summaryBn,
          summaryEn: p.summaryEn,
          route: `/places/${p.slug}`,
          meta: p.establishedPeriodBn || p.category,
          score: sc + 3,
        });
      }
    }

    for (const e of events) {
      const sc = scoreText(`${e.titleBn} ${e.titleEn} ${e.summaryBn} ${e.summaryEn} ${e.eventDateLabelBn}`);
      if (sc > 0) {
        results.push({
          type: 'event',
          id: e.id,
          slug: e.slug,
          titleBn: e.titleBn,
          titleEn: e.titleEn,
          summaryBn: e.summaryBn,
          summaryEn: e.summaryEn,
          route: `/history`,
          meta: e.eventDateLabelBn,
          score: sc,
        });
      }
    }

    for (const p of people) {
      const sc = scoreText(`${p.nameBn} ${p.nameEn} ${p.roleBn} ${p.biographyBn} ${p.biographyEn}`);
      if (sc > 0) {
        results.push({
          type: 'personality',
          id: p.id,
          slug: p.slug,
          titleBn: p.nameBn,
          titleEn: p.nameEn,
          summaryBn: p.biographyBn,
          summaryEn: p.biographyEn,
          route: `/personalities`,
          meta: p.lifespanBn || p.roleBn,
          score: sc,
        });
      }
    }

    for (const a of arts) {
      const sc = scoreText(`${a.titleBn} ${a.titleEn} ${a.excerptBn} ${a.bodyBn} ${(a.tags || []).join(' ')}`);
      if (sc > 0) {
        results.push({
          type: 'article',
          id: a.id,
          slug: a.slug,
          titleBn: a.titleBn,
          titleEn: a.titleEn,
          summaryBn: a.excerptBn,
          summaryEn: a.excerptEn,
          route: `/articles/${a.slug}`,
          meta: a.contentType,
          score: sc + 1,
        });
      }
    }

    const filtered = category && category !== 'all' ? results.filter((r) => r.type === category) : results;
    filtered.sort((a, b) => b.score - a.score);

    res.setHeader('X-Cache', hit ? 'HIT' : 'MISS');
    res.json({
      query: q,
      total: filtered.length,
      results: filtered.slice(0, 30),
    });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Search failed.' });
  }
});

// 12. AI History & Travel Assistant (Grounded on cached encyclopedia + travel metadata)
const aiQuestionSchema = z.object({
  question: z.string().min(2).max(1000),
  languageCode: z.string().min(2).max(10).default('bn'),
});

router.post('/ai/history-assistant', async (req, res) => {
  try {
    const parsed = aiQuestionSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'অনুগ্রহ করে একটি বৈধ প্রশ্ন লিখুন (Please enter a valid question).' });
    }
    const { question, languageCode } = parsed.data;
    const tokens = tokenizeQuery(question);
    const { data: corpus } = await getCachedSearchCorpus();
    const { dists, units, places, events, people, arts, srcs } = corpus;

    const matchScore = (text: string) => {
      const low = text.toLowerCase();
      let s = 0;
      for (const t of tokens) {
        if (low.includes(t)) s += 2;
      }
      return s;
    };

    const grounded: Array<GroundedRecord & { score: number; route: string }> = [];

    for (const d of dists) {
      const s = matchScore(`${d.nameBn} ${d.nameEn} ${d.formerNames || ''} ${d.nameOriginBn || ''} ${d.summaryBn || ''} ${d.touristAttractionsBn || ''}`);
      if (s > 0) {
        grounded.push({
          type: 'district',
          slug: d.slug,
          route: `/districts/${d.slug}`,
          titleBn: `${d.nameBn} জেলা`,
          titleEn: `${d.nameEn} District`,
          summary: `${d.summaryBn || ''} নামকরণ: ${d.nameOriginBn || ''} পূর্বনাম: ${d.formerNames || 'উল্লেখ নেই'} প্রতিষ্ঠা: ${d.establishedYear || ''}`,
          extra: [d.ancientHistoryBn, d.medievalHistoryBn, d.colonialHistoryBn, d.touristAttractionsBn].filter(Boolean).join(' '),
          score: s,
        });
      }
    }

    for (const u of units) {
      const s = matchScore(`${u.nameBn} ${u.nameEn} ${u.nameOriginBn || ''} ${u.establishmentHistoryBn || ''}`);
      if (s > 0) {
        grounded.push({
          type: 'local_unit',
          slug: u.slug,
          route: `/local-units/${u.slug}`,
          titleBn: u.nameBn,
          titleEn: u.nameEn,
          summary: `${u.nameOriginBn || ''} ${u.establishmentHistoryBn || ''} ${u.foundingStoriesBn || ''}`,
          score: s + 1,
        });
      }
    }

    for (const p of places) {
      const travelSummary = p.travelInfoJson
        ? `Best Time: ${p.travelInfoJson.bestTimeToVisitEn || p.bestSeason || ''}. Access: ${p.travelInfoJson.howToReachEn || ''}. Verified: ${p.travelInfoJson.lastVerifiedDate || 'reference'}.`
        : '';
      const s = matchScore(
        `${p.nameBn} ${p.nameEn} ${p.summaryBn} ${p.summaryEn} ${p.historicalBackgroundBn || ''} ${p.category} ${p.travelCategory || ''} ${travelSummary}`
      );
      if (s > 0) {
        grounded.push({
          type: 'place',
          slug: p.slug,
          route: `/places/${p.slug}`,
          titleBn: p.nameBn,
          titleEn: p.nameEn,
          summary: `${p.summaryBn} (${p.summaryEn}) | Period: ${p.establishedPeriodBn || ''} | Founder: ${p.founderBn || ''}`,
          extra: `${p.historicalBackgroundBn || ''} ${travelSummary}`,
          score: s + 2,
        });
      }
    }

    for (const e of events) {
      const s = matchScore(`${e.titleBn} ${e.titleEn} ${e.summaryBn} ${e.eventDateLabelBn}`);
      if (s > 0) {
        grounded.push({
          type: 'event',
          slug: e.slug,
          route: `/history`,
          titleBn: e.titleBn,
          titleEn: e.titleEn,
          summary: `${e.eventDateLabelBn}: ${e.summaryBn} (Epistemic: ${e.epistemicStatus})`,
          score: s,
        });
      }
    }

    for (const p of people) {
      const s = matchScore(`${p.nameBn} ${p.nameEn} ${p.roleBn} ${p.biographyBn}`);
      if (s > 0) {
        grounded.push({
          type: 'personality',
          slug: p.slug,
          route: `/personalities`,
          titleBn: p.nameBn,
          titleEn: p.nameEn,
          summary: `${p.lifespanBn || ''} — ${p.biographyBn}`,
          score: s,
        });
      }
    }

    for (const a of arts) {
      const s = matchScore(`${a.titleBn} ${a.titleEn} ${a.excerptBn} ${a.bodyBn}`);
      if (s > 0) {
        grounded.push({
          type: 'article',
          slug: a.slug,
          route: `/articles/${a.slug}`,
          titleBn: a.titleBn,
          titleEn: a.titleEn,
          summary: a.bodyBn.slice(0, 800),
          score: s + 1,
        });
      }
    }

    // If user asks a broad travel question (e.g., "plan 5 days in Bangladesh" or "foreign visitor visa"), seed top flagship places so AI has rich grounding
    if (grounded.length < 3 && /travel|trip|tour|visit|itinerary|visa|ভ্রমণ|পর্যটন|দিন/i.test(question)) {
      for (const p of places.filter((pl) => pl.isFeatured).slice(0, 6)) {
        grounded.push({
          type: 'place',
          slug: p.slug,
          route: `/places/${p.slug}`,
          titleBn: p.nameBn,
          titleEn: p.nameEn,
          summary: `${p.summaryBn} (${p.summaryEn}) | Season: ${p.bestSeason || 'winter'} | Category: ${p.travelCategory || p.category}`,
          extra: p.travelInfoJson?.howToReachEn || '',
          score: 1,
        });
      }
    }

    grounded.sort((a, b) => b.score - a.score);
    const topRecords = grounded.slice(0, 8);

    const aiResponse = await runHistoryAssistant({
      question,
      languageCode,
      groundedRecords: topRecords,
      sourcesList: srcs,
    });

    res.json({
      ...aiResponse,
      relatedRecords: topRecords.map((r) => ({
        type: r.type,
        slug: r.slug,
        route: r.route,
        titleBn: r.titleBn,
        titleEn: r.titleEn,
      })),
    });
  } catch (error: any) {
    console.error('AI History Assistant error:', error);
    const status = typeof error?.statusCode === 'number' ? error.statusCode : 500;
    res.status(status).json({
      error:
        status === 503
          ? error.message
          : 'AI সহায়ক এই মুহূর্তে উত্তর দিতে পারছে না। অনুগ্রহ করে পরে চেষ্টা করুন।',
    });
  }
});

// 13. Newsletter subscription
const newsletterSchema = z.object({
  email: z.string().email(),
  languageCode: z.string().max(10).default('bn'),
});

router.post('/newsletter', async (req, res) => {
  try {
    const parsed = newsletterSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'সঠিক ইমেইল ঠিকানা প্রদান করুন (Invalid email address).' });
    }
    await db
      .insert(newsletterSubscribers)
      .values({
        email: parsed.data.email.toLowerCase(),
        languageCode: parsed.data.languageCode,
      })
      .onConflictDoNothing();
    res.json({ success: true, message: 'নিউজলেটারে সফলভাবে নিবন্ধিত হয়েছেন।' });
  } catch (error) {
    console.error('Newsletter error:', error);
    res.status(500).json({ error: 'Failed to subscribe.' });
  }
});

// 14. Authenticated User Profile, Bookmarks & Community Contributions
router.get('/me', requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = req.dbUser!;
    const [myBookmarks, myContributions] = await Promise.all([
      db.select().from(bookmarks).where(eq(bookmarks.userId, user.id)).orderBy(desc(bookmarks.createdAt)),
      db
        .select()
        .from(userContributions)
        .where(eq(userContributions.userId, user.id))
        .orderBy(desc(userContributions.createdAt)),
    ]);
    res.json({ user, bookmarks: myBookmarks, contributions: myContributions });
  } catch (error) {
    console.error('User profile error:', error);
    res.status(500).json({ error: 'Failed to load profile.' });
  }
});

const bookmarkSchema = z.object({
  entityType: z.enum(['division', 'district', 'local_unit', 'place', 'article', 'personality']),
  entityId: z.number().int().positive(),
  entitySlug: z.string().min(1).max(200),
  entityTitleBn: z.string().min(1).max(300),
  entityTitleEn: z.string().max(300).optional(),
});

router.post('/bookmarks', requireAuth, async (req: AuthRequest, res) => {
  try {
    const parsed = bookmarkSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid bookmark payload.' });
    const [inserted] = await db
      .insert(bookmarks)
      .values({
        userId: req.dbUser!.id,
        ...parsed.data,
      })
      .onConflictDoNothing()
      .returning();
    res.json({ success: true, bookmark: inserted || null });
  } catch (error) {
    console.error('Bookmark add error:', error);
    res.status(500).json({ error: 'Failed to save bookmark.' });
  }
});

router.delete('/bookmarks/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid ID.' });
    await db
      .delete(bookmarks)
      .where(and(eq(bookmarks.id, id), eq(bookmarks.userId, req.dbUser!.id)));
    res.json({ success: true });
  } catch (error) {
    console.error('Bookmark remove error:', error);
    res.status(500).json({ error: 'Failed to remove bookmark.' });
  }
});

// Community contributions (always routed to moderation queue)
const contributionSchema = z.object({
  submitterName: z.string().min(2).max(120),
  submitterEmail: z.string().email(),
  contributionType: z.enum(['village_info', 'correction', 'oral_history', 'missing_location', 'archival_photo']),
  districtId: z.number().int().positive().optional().nullable(),
  targetEntityType: z.string().max(50).optional().nullable(),
  targetEntityId: z.number().int().positive().optional().nullable(),
  title: z.string().min(3).max(240),
  contentBn: z.string().min(15).max(6000),
  sourceReference: z.string().max(1000).optional().nullable(),
});

router.post('/contributions', optionalAuth, async (req: AuthRequest, res) => {
  try {
    const parsed = contributionSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'অনুগ্রহ করে সকল আবশ্যক তথ্য সঠিকভাবে পূরণ করুন (Please complete all required fields).',
      });
    }
    const [created] = await db
      .insert(userContributions)
      .values({
        userId: req.dbUser?.id || null,
        submitterName: parsed.data.submitterName,
        submitterEmail: parsed.data.submitterEmail,
        contributionType: parsed.data.contributionType,
        districtId: parsed.data.districtId || null,
        targetEntityType: parsed.data.targetEntityType || null,
        targetEntityId: parsed.data.targetEntityId || null,
        title: parsed.data.title,
        contentBn: parsed.data.contentBn,
        sourceReference: parsed.data.sourceReference || null,
        status: 'pending',
      })
      .returning();

    res.status(201).json({
      success: true,
      contribution: created,
      message: 'আপনার তথ্যটি যাচাইকরণ সারিতে (Moderation Queue) জমা হয়েছে। সম্পাদকীয় যাচাইয়ের পর প্রকাশিত হবে।',
    });
  } catch (error) {
    console.error('Contribution submit error:', error);
    res.status(500).json({ error: 'Failed to submit contribution.' });
  }
});

// BongoAtlas National Research Coverage & Master Directory Metrics (100% real DB queries)
router.get('/research-coverage', async (_req, res) => {
  try {
    const { data, hit } = await getOrSetCache('public:research-coverage', 900_000, async () => {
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
        translationList,
        contribList,
      ] = await Promise.all([
        db.select().from(divisions).orderBy(asc(divisions.id)),
        db.select().from(districts).orderBy(asc(districts.nameEn)),
        db.select().from(localUnits).orderBy(asc(localUnits.unitType), asc(localUnits.nameEn)),
        db
          .select({
            id: historicalPlaces.id,
            slug: historicalPlaces.slug,
            districtId: historicalPlaces.districtId,
            category: historicalPlaces.category,
            travelCategory: historicalPlaces.travelCategory,
            nameBn: historicalPlaces.nameBn,
            nameEn: historicalPlaces.nameEn,
            verificationStatus: historicalPlaces.verificationStatus,
          })
          .from(historicalPlaces)
          .where(and(eq(historicalPlaces.isPublished, true), isNull(historicalPlaces.deletedAt))),
        db
          .select({
            id: personalities.id,
            slug: personalities.slug,
            districtId: personalities.districtId,
            nameBn: personalities.nameBn,
            nameEn: personalities.nameEn,
            roleBn: personalities.roleBn,
            roleEn: personalities.roleEn,
          })
          .from(personalities),
        db
          .select({
            id: historicalPeriods.id,
            slug: historicalPeriods.slug,
            nameBn: historicalPeriods.nameBn,
            nameEn: historicalPeriods.nameEn,
            yearRangeBn: historicalPeriods.yearRangeBn,
            startYear: historicalPeriods.startYear,
          })
          .from(historicalPeriods)
          .orderBy(asc(historicalPeriods.startYear), asc(historicalPeriods.sortOrder)),
        db.select({ id: historicalEvents.id, districtId: historicalEvents.districtId }).from(historicalEvents),
        db
          .select({
            id: articles.id,
            slug: articles.slug,
            contentType: articles.contentType,
            titleBn: articles.titleBn,
            titleEn: articles.titleEn,
            status: articles.status,
            verificationStatus: articles.verificationStatus,
          })
          .from(articles)
          .where(eq(articles.status, 'published')),
        db.select().from(sources).orderBy(asc(sources.id)),
        db.select({ id: translations.id, reviewStatus: translations.reviewStatus }).from(translations),
        db.select({ id: userContributions.id, status: userContributions.status }).from(userContributions),
      ]);

      const unitTypeCounts: Record<string, number> = {
        upazila: 0,
        union: 0,
        mouza: 0,
        village: 0,
        local_area: 0,
      };
      let pendingResearchUnits = 0;
      const unitsByDistrict: Record<number, number> = {};
      for (const u of unitList) {
        unitTypeCounts[u.unitType] = (unitTypeCounts[u.unitType] || 0) + 1;
        unitsByDistrict[u.districtId] = (unitsByDistrict[u.districtId] || 0) + 1;
        if (u.verificationStatus !== 'verified') {
          pendingResearchUnits += 1;
        }
      }

      const categoryCounts: Record<string, number> = {};
      const travelCategoryCounts: Record<string, number> = {};
      const placesByDistrict: Record<number, number> = {};
      let verifiedPlaces = 0;
      for (const p of placeList) {
        categoryCounts[p.category] = (categoryCounts[p.category] || 0) + 1;
        if (p.travelCategory) {
          travelCategoryCounts[p.travelCategory] = (travelCategoryCounts[p.travelCategory] || 0) + 1;
        }
        placesByDistrict[p.districtId] = (placesByDistrict[p.districtId] || 0) + 1;
        if (p.verificationStatus === 'verified') verifiedPlaces += 1;
      }

      const peopleByDistrict: Record<number, number> = {};
      for (const person of personList) {
        if (person.districtId) {
          peopleByDistrict[person.districtId] = (peopleByDistrict[person.districtId] || 0) + 1;
        }
      }

      const eventsByDistrict: Record<number, number> = {};
      for (const ev of eventList) {
        if (ev.districtId) {
          eventsByDistrict[ev.districtId] = (eventsByDistrict[ev.districtId] || 0) + 1;
        }
      }

      const districtsResearched = distList.filter(
        (d) => Boolean(d.ancientHistoryBn || d.medievalHistoryBn || d.colonialHistoryBn || d.modernHistoryBn)
      ).length;

      const divById = new Map(divList.map((d) => [d.id, d]));

      const divisionsHierarchy = divList.map((div) => {
        const divDistricts = distList
          .filter((d) => d.divisionId === div.id)
          .map((d) => ({
            id: d.id,
            slug: d.slug,
            nameBn: d.nameBn,
            nameEn: d.nameEn,
            establishedYear: d.establishedYear,
            formerNames: d.formerNames,
            verificationStatus: d.verificationStatus,
            hasLongFormHistory: Boolean(d.ancientHistoryBn || d.medievalHistoryBn || d.modernHistoryBn),
            placeCount: placesByDistrict[d.id] || 0,
            personalityCount: peopleByDistrict[d.id] || 0,
            localUnitCount: unitsByDistrict[d.id] || 0,
            eventCount: eventsByDistrict[d.id] || 0,
          }));
        return {
          id: div.id,
          slug: div.slug,
          nameBn: div.nameBn,
          nameEn: div.nameEn,
          districtCount: divDistricts.length,
          districts: divDistricts,
        };
      });

      const approvedTranslations = translationList.filter((t) => t.reviewStatus === 'approved').length;

      return {
        platformName: 'BongoAtlas',
        bbsNationalVillageBaseline: 90049,
        summary: {
          divisions: divList.length,
          districts: distList.length,
          districtsResearched,
          localUnitsTotal: unitList.length,
          upazilas: unitTypeCounts.upazila || 0,
          unions: unitTypeCounts.union || 0,
          mouzas: unitTypeCounts.mouza || 0,
          villages: unitTypeCounts.village || 0,
          localAreas: unitTypeCounts.local_area || 0,
          placesTotal: placeList.length,
          verifiedPlaces,
          touristDestinations: placeList.filter((p) => Boolean(p.travelCategory)).length,
          personalitiesTotal: personList.length,
          periodsTotal: periodList.length,
          eventsTotal: eventList.length,
          articlesTotal: articleList.length,
          verifiedArticles: articleList.filter((a) => a.verificationStatus === 'verified').length,
          sourcesTotal: sourceList.length,
          verifiedSources: sourceList.filter((s) => s.verificationStatus === 'verified').length,
          pendingResearchRecords:
            pendingResearchUnits +
            placeList.filter((p) => p.verificationStatus !== 'verified').length +
            distList.filter((d) => d.verificationStatus !== 'verified').length,
          pendingContributions: contribList.filter((c) => c.status === 'pending' || c.status === 'under_review').length,
          approvedTranslations,
          totalTranslations: translationList.length,
        },
        categoryCounts,
        travelCategoryCounts,
        divisionsHierarchy,
        periods: periodList,
        sources: sourceList,
        districtCoveragePreview: distList.map((d) => ({
          id: d.id,
          slug: d.slug,
          nameBn: d.nameBn,
          nameEn: d.nameEn,
          divisionNameBn: divById.get(d.divisionId)?.nameBn || '',
          divisionNameEn: divById.get(d.divisionId)?.nameEn || '',
          placeCount: placesByDistrict[d.id] || 0,
          personalityCount: peopleByDistrict[d.id] || 0,
          localUnitCount: unitsByDistrict[d.id] || 0,
          verificationStatus: d.verificationStatus,
        })),
      };
    });

    sendCached(res, data, hit, 180);
  } catch (error) {
    console.error('Research coverage error:', error);
    res.status(500).json({ error: 'Failed to load national research coverage.' });
  }
});

export default router;
