import { count, eq } from 'drizzle-orm';
import { db, getDatabaseMode, isDatabaseConfigured, pool } from './index.ts';
import {
  articles,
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
  siteSettings,
  sources,
} from './schema.ts';
import {
  SEED_ARTICLES,
  SEED_DISTRICTS,
  SEED_DIVISIONS,
  SEED_EVENTS,
  SEED_LANGUAGES,
  SEED_LOCAL_UNITS,
  SEED_MEDIA,
  SEED_PERIODS,
  SEED_PERSONALITIES,
  SEED_PLACES,
  SEED_SOURCES,
} from './seedData.ts';
import { ensureUpgradeSeeded } from './seedUpgrade.ts';

const SEED_ADVISORY_LOCK_KEY = 75861042;
let seedPromise: Promise<void> | null = null;
let seededInMemory = false;

async function isAlreadyFullySeeded(): Promise<boolean> {
  const [divRes, placeRes] = await Promise.all([
    db.select({ value: count() }).from(divisions),
    db.select({ value: count() }).from(historicalPlaces),
  ]);
  return Number(divRes[0]?.value || 0) >= 8 && Number(placeRes[0]?.value || 0) >= 80;
}

export async function ensureSeeded(): Promise<void> {
  if (seededInMemory || process.env.SKIP_AUTO_SEED === 'true') {
    seededInMemory = true;
    return;
  }
  if (!isDatabaseConfigured()) {
    const mode = getDatabaseMode();
    throw new Error(
      mode === 'invalid_url'
        ? 'DATABASE_URL is malformed. Provide a valid postgres:// or postgresql:// URI.'
        : 'Database environment variables are not configured (set DATABASE_URL or SQL_*).'
    );
  }
  if (seedPromise) return seedPromise;

  seedPromise = (async () => {
    let lockClient: any = null;
    try {
      // Fast path for warm/populated production databases (1 round trip, zero writes, zero locks)
      if (await isAlreadyFullySeeded()) {
        seededInMemory = true;
        return;
      }

      // Acquire cross-instance PostgreSQL advisory lock so simultaneous Vercel serverless cold starts
      // cannot execute conflicting seed operations at the same time.
      try {
        lockClient = await pool.connect();
        await lockClient.query('SELECT pg_advisory_lock($1)', [SEED_ADVISORY_LOCK_KEY]);
      } catch {
        // If pooled connection mode doesn't support session advisory locks, proceed with idempotent ON CONFLICT DO NOTHING inserts
        if (lockClient) {
          lockClient.release();
          lockClient = null;
        }
      }

      // Re-check after acquiring lock in case another serverless instance finished seeding first
      if (await isAlreadyFullySeeded()) {
        seededInMemory = true;
        return;
      }

      const existing = await db.select({ value: count() }).from(divisions);
      if (Number(existing[0]?.value || 0) >= 8) {
        await ensureUpgradeSeeded();
        seededInMemory = true;
        return;
      }

      // 1. Languages
      await db.insert(languages).values(SEED_LANGUAGES).onConflictDoNothing();

      // 2. Divisions
      await db.insert(divisions).values(SEED_DIVISIONS).onConflictDoNothing();
      const allDivisions = await db.select().from(divisions);
      const divMap = new Map<string, number>();
      for (const d of allDivisions) divMap.set(d.slug, d.id);

      // 3. All 64 Districts
      const districtRows = SEED_DISTRICTS.map((d) => ({
        divisionId: divMap.get(d.divisionSlug)!,
        slug: d.slug,
        nameBn: d.nameBn,
        nameEn: d.nameEn,
        formerNames: d.formerNames || null,
        establishedYear: d.establishedYear,
        areaSqKm: d.areaSqKm,
        population: d.population,
        populationYear: 2022,
        populationSource: 'বাংলাদেশ পরিসংখ্যান ব্যুরো (BBS জনশুমারি ২০২২)',
        nameOriginBn: d.nameOriginBn,
        nameOriginEn: d.summaryEn,
        summaryBn: d.summaryBn,
        summaryEn: d.summaryEn,
        ancientHistoryBn: d.ancientHistoryBn || null,
        medievalHistoryBn: d.medievalHistoryBn || null,
        colonialHistoryBn: d.colonialHistoryBn || null,
        modernHistoryBn: d.modernHistoryBn || null,
        riversAndGeographyBn: d.rivers,
        cultureAndTraditionsBn: d.cultureAndTraditionsBn || null,
        traditionalFoodBn: d.traditionalFoodBn || null,
        festivalsBn: d.festivalsBn || null,
        historicalInstitutionsBn: d.historicalInstitutionsBn || null,
        economyBn: d.economyBn || null,
        touristAttractionsBn: d.touristAttractionsBn || null,
        timelineEvents: d.timelineEvents || null,
        latitude: d.latitude,
        longitude: d.longitude,
        coverImage: d.coverImage || null,
        verificationStatus: 'verified',
      }));
      await db.insert(districts).values(districtRows).onConflictDoNothing();

      const allDistricts = await db.select().from(districts);
      const distMap = new Map<string, number>();
      for (const d of allDistricts) distMap.set(d.slug, d.id);

      // 4. Local Units (Upazilas first, then Unions/Villages referencing parents)
      const rootUnits = SEED_LOCAL_UNITS.filter((u) => !u.parentSlug);
      for (const u of rootUnits) {
        const districtId = distMap.get(u.districtSlug);
        if (!districtId) continue;
        await db
          .insert(localUnits)
          .values({
            districtId,
            parentId: null,
            unitType: u.unitType,
            slug: u.slug,
            nameBn: u.nameBn,
            nameEn: u.nameEn,
            alternativeSpellings: u.alternativeSpellings,
            previousNames: u.previousNames,
            nameOriginBn: u.nameOriginBn,
            nameOriginEn: u.nameOriginEn,
            establishmentHistoryBn: u.establishmentHistoryBn,
            foundingStoriesBn: u.foundingStoriesBn,
            foundingStoryEpistemic: u.foundingStoryEpistemic,
            adminBackgroundBn: u.adminBackgroundBn || null,
            landmarksBn: u.landmarksBn,
            famousPeopleBn: u.famousPeopleBn || null,
            localTraditionsBn: u.localTraditionsBn || null,
            nearbyRiversBn: u.nearbyRiversBn,
            latitude: u.latitude,
            longitude: u.longitude,
            verificationStatus: 'verified',
          })
          .onConflictDoNothing();
      }

      const existingUnits = await db.select().from(localUnits);
      const unitMap = new Map<string, number>();
      for (const u of existingUnits) unitMap.set(u.slug, u.id);

      const childUnits = SEED_LOCAL_UNITS.filter((u) => !!u.parentSlug);
      for (const u of childUnits) {
        const districtId = distMap.get(u.districtSlug);
        if (!districtId) continue;
        await db
          .insert(localUnits)
          .values({
            districtId,
            parentId: u.parentSlug ? unitMap.get(u.parentSlug) || null : null,
            unitType: u.unitType,
            slug: u.slug,
            nameBn: u.nameBn,
            nameEn: u.nameEn,
            alternativeSpellings: u.alternativeSpellings,
            previousNames: u.previousNames,
            nameOriginBn: u.nameOriginBn,
            nameOriginEn: u.nameOriginEn,
            establishmentHistoryBn: u.establishmentHistoryBn,
            foundingStoriesBn: u.foundingStoriesBn,
            foundingStoryEpistemic: u.foundingStoryEpistemic,
            landmarksBn: u.landmarksBn,
            nearbyRiversBn: u.nearbyRiversBn,
            latitude: u.latitude,
            longitude: u.longitude,
            verificationStatus: 'verified',
          })
          .onConflictDoNothing();
      }

      // 5. Historical Periods
      await db.insert(historicalPeriods).values(SEED_PERIODS).onConflictDoNothing();
      const allPeriods = await db.select().from(historicalPeriods);
      const periodMap = new Map<string, number>();
      for (const p of allPeriods) periodMap.set(p.slug, p.id);

      // 6. Historical Places
      const placeRows = SEED_PLACES.map((p) => ({
        slug: p.slug,
        districtId: distMap.get(p.districtSlug)!,
        periodId: periodMap.get(p.periodSlug) || null,
        category: p.category,
        nameBn: p.nameBn,
        nameEn: p.nameEn,
        coverImage: p.coverImage,
        exactLocationBn: p.exactLocationBn,
        exactLocationEn: p.exactLocationEn,
        latitude: p.latitude,
        longitude: p.longitude,
        establishedPeriodBn: p.establishedPeriodBn,
        establishedPeriodEn: p.establishedPeriodEn,
        founderBn: p.founderBn,
        founderEn: p.founderEn,
        purposeBn: p.purposeBn,
        summaryBn: p.summaryBn,
        summaryEn: p.summaryEn,
        historicalBackgroundBn: p.historicalBackgroundBn,
        architecturalDetailsBn: p.architecturalDetailsBn,
        historicalImportanceBn: p.historicalImportanceBn,
        currentConditionBn: p.currentConditionBn,
        visitingInfoBn: p.visitingInfoBn,
        evolutionTimeline: p.evolutionTimeline,
        isFeatured: p.isFeatured,
        verificationStatus: 'verified',
      }));
      await db.insert(historicalPlaces).values(placeRows).onConflictDoNothing();

      // 7. Historical Events
      const eventRows = SEED_EVENTS.map((e) => ({
        slug: e.slug,
        periodId: periodMap.get(e.periodSlug)!,
        districtId: e.districtSlug ? distMap.get(e.districtSlug) || null : null,
        titleBn: e.titleBn,
        titleEn: e.titleEn,
        eventYear: e.eventYear,
        eventDateLabelBn: e.eventDateLabelBn,
        eventDateLabelEn: e.eventDateLabelEn,
        summaryBn: e.summaryBn,
        summaryEn: e.summaryEn,
        epistemicStatus: e.epistemicStatus,
        verificationStatus: 'verified',
      }));
      await db.insert(historicalEvents).values(eventRows).onConflictDoNothing();

      // 8. Personalities
      const personRows = SEED_PERSONALITIES.map((p) => ({
        slug: p.slug,
        districtId: p.districtSlug ? distMap.get(p.districtSlug) || null : null,
        nameBn: p.nameBn,
        nameEn: p.nameEn,
        lifespanBn: p.lifespanBn,
        lifespanEn: p.lifespanEn,
        roleBn: p.roleBn,
        roleEn: p.roleEn,
        biographyBn: p.biographyBn,
        biographyEn: p.biographyEn,
        contributionsBn: p.contributionsBn || null,
        notableWorksBn: p.notableWorksBn || null,
        verificationStatus: 'verified',
      }));
      await db.insert(personalities).values(personRows).onConflictDoNothing();

      // 9. Sources & Citations
      const existingSources = await db.select({ value: count() }).from(sources);
      if (Number(existingSources[0]?.value || 0) === 0) {
        const insertedSources = await db.insert(sources).values(SEED_SOURCES).returning();
        const banglapediaId = insertedSources[0]?.id;
        const bbsId = insertedSources[1]?.id;
        const archaeologyId = insertedSources[2]?.id;
        const unescoId = insertedSources[3]?.id;

        const allPlaces = await db.select().from(historicalPlaces);
        const linkRows: Array<{
          entityType: string;
          entityId: number;
          sourceId: number;
          citationNote: string;
        }> = [];

        if (banglapediaId && bbsId) {
          for (const d of allDivisions) {
            linkRows.push({
              entityType: 'division',
              entityId: d.id,
              sourceId: banglapediaId,
              citationNote: 'ঐতিহাসিক ও প্রশাসনিক পটভূমি',
            });
            linkRows.push({
              entityType: 'division',
              entityId: d.id,
              sourceId: bbsId,
              citationNote: 'জনশুমারি ও আয়তন পরিসংখ্যান (২০২২)',
            });
          }
          for (const dist of allDistricts.slice(0, 20)) {
            linkRows.push({
              entityType: 'district',
              entityId: dist.id,
              sourceId: banglapediaId,
              citationNote: 'জেলার নামকরণ ও ইতিহাস',
            });
            linkRows.push({
              entityType: 'district',
              entityId: dist.id,
              sourceId: bbsId,
              citationNote: 'জনসংখ্যা ও প্রশাসনিক তথ্য (২০২২)',
            });
          }
        }

        if (archaeologyId && unescoId) {
          for (const pl of allPlaces) {
            linkRows.push({
              entityType: 'place',
              entityId: pl.id,
              sourceId: archaeologyId,
              citationNote: 'প্রত্নতাত্ত্বিক ও সংরক্ষণ তথ্য',
            });
            if (pl.slug === 'shat-gombuj-masjid' || pl.slug === 'somapura-mahavihara') {
              linkRows.push({
                entityType: 'place',
                entityId: pl.id,
                sourceId: unescoId,
                citationNote: 'UNESCO World Heritage Inscription',
              });
            }
          }
        }

        if (linkRows.length > 0) {
          await db.insert(contentSources).values(linkRows).onConflictDoNothing();
        }
      }

      // 10. Articles
      const articleRows = SEED_ARTICLES.map((a) => ({
        slug: a.slug,
        contentType: a.contentType,
        titleBn: a.titleBn,
        titleEn: a.titleEn,
        excerptBn: a.excerptBn,
        excerptEn: a.excerptEn,
        bodyBn: a.bodyBn,
        bodyEn: a.bodyEn,
        districtId: a.districtSlug ? distMap.get(a.districtSlug) || null : null,
        periodId: a.periodSlug ? periodMap.get(a.periodSlug) || null : null,
        coverImage: a.coverImage,
        authorCredit: a.authorCredit,
        status: 'published',
        verificationStatus: 'verified',
        epistemicStatus: a.epistemicStatus,
        tags: a.tags,
      }));
      await db.insert(articles).values(articleRows).onConflictDoNothing();

      // 11. Archival Media Assets
      const existingMedia = await db.select({ value: count() }).from(mediaAssets);
      if (Number(existingMedia[0]?.value || 0) === 0) {
        const mediaRows = SEED_MEDIA.map((m) => ({
          titleBn: m.titleBn,
          titleEn: m.titleEn,
          mediaType: m.mediaType,
          url: m.url,
          captionBn: m.captionBn,
          captionEn: m.captionEn,
          credit: m.credit,
          captureYear: m.captureYear,
          districtId: m.districtSlug ? distMap.get(m.districtSlug) || null : null,
          collectionName: m.collectionName,
        }));
        await db.insert(mediaAssets).values(mediaRows);
      }

      // 12. Default Site Settings
      const defaultSettings = [
        {
          key: 'branding',
          value: {
            siteNameBn: 'বাংলার ইতিহাস',
            siteNameEn: 'Bangladesh Heritage & History Explorer',
            taglineBn: 'বাংলাদেশের ৮ বিভাগ, ৬৪ জেলা, উপজেলা, গ্রাম ও ঐতিহ্যের প্রামাণ্য ডিজিটাল বিশ্বকোষ',
            taglineEn: 'Verified Digital Encyclopedia of Bangladesh’s History, Geography & Heritage',
            defaultLanguage: 'bn',
            contactEmail: 'archive@banglaritihas.org',
          },
        },
        {
          key: 'seo',
          value: {
            metaTitleBn: 'বাংলার ইতিহাস — বাংলাদেশের ঐতিহ্য ও ইতিহাস বিশ্বকোষ',
            metaDescriptionBn: 'বাংলাদেশের ৮ বিভাগ, ৬৪ জেলা, উপজেলা, গ্রাম, ঐতিহাসিক স্থাপনা ও জাতীয় সময়রেখার প্রামাণ্য ডিজিটাল বিশ্বকোষ।',
            enableIndexing: true,
          },
        },
      ];
      for (const s of defaultSettings) {
        const found = await db.select().from(siteSettings).where(eq(siteSettings.key, s.key)).limit(1);
        if (found.length === 0) {
          await db.insert(siteSettings).values(s).onConflictDoNothing();
        }
      }

      await ensureUpgradeSeeded();
      seededInMemory = true;
    } catch (error) {
      seedPromise = null;
      console.error('Database seeding failed:', error);
      throw new Error('Database initialization failed. Please try again shortly.', { cause: error });
    } finally {
      if (lockClient) {
        try {
          await lockClient.query('SELECT pg_advisory_unlock($1)', [SEED_ADVISORY_LOCK_KEY]);
        } catch {
          // ignore unlock error on closing socket
        } finally {
          lockClient.release();
        }
      }
    }
  })();

  return seedPromise;
}
