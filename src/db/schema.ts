import { relations } from 'drizzle-orm';
import {
  boolean,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

// Shared JSONB Type Definitions
export interface PlaceChapterItem {
  id: string;
  key: string;
  titleBn: string;
  titleEn: string;
  contentBn: string;
  contentEn?: string;
  sortOrder: number;
  visible: boolean;
}

export interface PlaceArchitectureData {
  styleBn?: string;
  styleEn?: string;
  materialsBn?: string;
  materialsEn?: string;
  techniquesBn?: string;
  techniquesEn?: string;
  designElementsBn?: string;
  designElementsEn?: string;
  culturalTraditionsBn?: string;
  culturalTraditionsEn?: string;
  religiousSignificanceBn?: string;
  religiousSignificanceEn?: string;
  traditionalClothingBn?: string;
  festivalsBn?: string;
  foodHeritageBn?: string;
  localCraftsBn?: string;
  oralHistoryBn?: string;
}

export interface PlaceThenVsNowData {
  hasOriginalArchivePhoto: boolean;
  oldImageUrl?: string | null;
  oldImageYear?: string | null;
  oldImageCredit?: string | null;
  oldCaptionBn?: string | null;
  oldCaptionEn?: string | null;
  currentImageUrl?: string | null;
  currentImageYear?: string | null;
  currentImageCredit?: string | null;
  currentCaptionBn?: string | null;
  currentCaptionEn?: string | null;
  changesOverTimeBn?: string | null;
  changesOverTimeEn?: string | null;
  mapComparisonNoteBn?: string | null;
  mapComparisonNoteEn?: string | null;
}

export interface PlaceTravelInfoData {
  howToReachBn?: string;
  howToReachEn?: string;
  nearestTownBn?: string;
  nearestTownEn?: string;
  transportStationsBn?: string;
  transportStationsEn?: string;
  busTrainInfoBn?: string;
  busTrainInfoEn?: string;
  roadAccessBn?: string;
  roadAccessEn?: string;
  approxDistance?: string;
  approxDuration?: string;
  entranceFeeBn?: string;
  entranceFeeEn?: string;
  openingHoursBn?: string;
  openingHoursEn?: string;
  weeklyClosedDayBn?: string;
  weeklyClosedDayEn?: string;
  bestTimeToVisitBn?: string;
  bestTimeToVisitEn?: string;
  weatherNotesBn?: string;
  weatherNotesEn?: string;
  nearbyAccommodationBn?: string;
  nearbyAccommodationEn?: string;
  nearbyRestaurantsBn?: string;
  nearbyRestaurantsEn?: string;
  localFoodRecsBn?: string;
  localFoodRecsEn?: string;
  parkingInfoBn?: string;
  accessibilityInfoBn?: string;
  safetyGuidelinesBn?: string;
  safetyGuidelinesEn?: string;
  visitorGuidelinesBn?: string;
  visitorGuidelinesEn?: string;
  emergencyContact?: string;
  lastVerifiedDate?: string;
}

export interface QuizOptionItem {
  id: string;
  textBn: string;
  textEn: string;
  orderYear?: number;
}

export interface ItineraryDayPlan {
  dayNumber: number;
  title: string;
  notes?: string;
  stops: Array<{
    placeSlug: string;
    nameBn: string;
    nameEn: string;
    districtName?: string;
    latitude: number;
    longitude: number;
    category?: string;
    note?: string;
    visited?: boolean;
    visitedAt?: string | null;
    reminderAt?: string | null;
    reminderNote?: string | null;
  }>;
}

// 1. Users & RBAC
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name'),
  photoUrl: text('photo_url'),
  role: text('role').notNull().default('viewer'), // super_admin, admin, editor, researcher, translator, contributor, moderator, viewer
  bio: text('bio'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 2. Multilingual Language Registry
export const languages = pgTable('languages', {
  code: text('code').primaryKey(), // bn, en, ar, hi, ur, zh, fr, es, ja
  name: text('name').notNull(),
  nativeName: text('native_name').notNull(),
  direction: text('direction').notNull().default('ltr'), // ltr | rtl
  isDefault: boolean('is_default').notNull().default(false),
  isActive: boolean('is_active').notNull().default(true),
  sortOrder: integer('sort_order').notNull().default(0),
});

// 3. Geographic Hierarchy: Divisions (8 Divisions)
export const divisions = pgTable('divisions', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  nameBn: text('name_bn').notNull(),
  nameEn: text('name_en').notNull(),
  establishedYear: text('established_year'),
  areaSqKm: doublePrecision('area_sq_km'),
  population: integer('population'),
  populationYear: integer('population_year'),
  populationSource: text('population_source'),
  nameOriginBn: text('name_origin_bn'),
  nameOriginEn: text('name_origin_en'),
  historicalBackgroundBn: text('historical_background_bn'),
  historicalBackgroundEn: text('historical_background_en'),
  historicalBoundariesBn: text('historical_boundaries_bn'),
  majorEventsBn: text('major_events_bn'),
  culturalIdentityBn: text('cultural_identity_bn'),
  culturalIdentityEn: text('cultural_identity_en'),
  geographyBn: text('geography_bn'),
  geographyEn: text('geography_en'),
  latitude: doublePrecision('latitude').notNull(),
  longitude: doublePrecision('longitude').notNull(),
  coverImage: text('cover_image'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 4. Geographic Hierarchy: Districts (All 64 Districts)
export const districts = pgTable(
  'districts',
  {
    id: serial('id').primaryKey(),
    divisionId: integer('division_id')
      .references(() => divisions.id, { onDelete: 'restrict' })
      .notNull(),
    slug: text('slug').notNull().unique(),
    nameBn: text('name_bn').notNull(),
    nameEn: text('name_en').notNull(),
    formerNames: text('former_names'),
    establishedYear: text('established_year'),
    areaSqKm: doublePrecision('area_sq_km'),
    population: integer('population'),
    populationYear: integer('population_year'),
    populationSource: text('population_source'),
    nameOriginBn: text('name_origin_bn'),
    nameOriginEn: text('name_origin_en'),
    summaryBn: text('summary_bn'),
    summaryEn: text('summary_en'),
    ancientHistoryBn: text('ancient_history_bn'),
    medievalHistoryBn: text('medieval_history_bn'),
    colonialHistoryBn: text('colonial_history_bn'),
    modernHistoryBn: text('modern_history_bn'),
    previousAdminIdentityBn: text('previous_admin_identity_bn'),
    riversAndGeographyBn: text('rivers_and_geography_bn'),
    cultureAndTraditionsBn: text('culture_and_traditions_bn'),
    traditionalFoodBn: text('traditional_food_bn'),
    festivalsBn: text('festivals_bn'),
    historicalInstitutionsBn: text('historical_institutions_bn'),
    economyBn: text('economy_bn'),
    touristAttractionsBn: text('tourist_attractions_bn'),
    timelineEvents: jsonb('timeline_events').$type<Array<{ year: string; titleBn: string; titleEn?: string }>>(),
    latitude: doublePrecision('latitude').notNull(),
    longitude: doublePrecision('longitude').notNull(),
    coverImage: text('cover_image'),
    verificationStatus: text('verification_status').notNull().default('verified'),
    viewCount: integer('view_count').notNull().default(0),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('districts_division_id_idx').on(table.divisionId),
    index('districts_verification_status_idx').on(table.verificationStatus),
  ]
);

// 5. Local Administrative Units: Upazila -> Union -> Mouza -> Village -> Local Area
export const localUnits = pgTable(
  'local_units',
  {
    id: serial('id').primaryKey(),
    districtId: integer('district_id')
      .references(() => districts.id, { onDelete: 'restrict' })
      .notNull(),
    parentId: integer('parent_id'),
    unitType: text('unit_type').notNull(), // upazila | union | mouza | village | local_area
    slug: text('slug').notNull().unique(),
    nameBn: text('name_bn').notNull(),
    nameEn: text('name_en').notNull(),
    alternativeSpellings: text('alternative_spellings'),
    previousNames: text('previous_names'),
    nameOriginBn: text('name_origin_bn'),
    nameOriginEn: text('name_origin_en'),
    establishmentHistoryBn: text('establishment_history_bn'),
    foundingStoriesBn: text('founding_stories_bn'),
    foundingStoryEpistemic: text('founding_story_epistemic').notNull().default('documented_fact'),
    adminBackgroundBn: text('admin_background_bn'),
    landmarksBn: text('landmarks_bn'),
    famousPeopleBn: text('famous_people_bn'),
    localTraditionsBn: text('local_traditions_bn'),
    nearbyRiversBn: text('nearby_rivers_bn'),
    latitude: doublePrecision('latitude'),
    longitude: doublePrecision('longitude'),
    verificationStatus: text('verification_status').notNull().default('verified'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('local_units_district_id_idx').on(table.districtId),
    index('local_units_parent_id_idx').on(table.parentId),
    index('local_units_type_idx').on(table.unitType),
  ]
);

// 6. Historical Periods (11 National Eras)
export const historicalPeriods = pgTable('historical_periods', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  nameBn: text('name_bn').notNull(),
  nameEn: text('name_en').notNull(),
  yearRangeBn: text('year_range_bn').notNull(),
  yearRangeEn: text('year_range_en').notNull(),
  startYear: integer('start_year').notNull(),
  endYear: integer('end_year'),
  summaryBn: text('summary_bn').notNull(),
  summaryEn: text('summary_en').notNull(),
  territorialChangesBn: text('territorial_changes_bn'),
  keyCapitalsBn: text('key_capitals_bn'),
  sortOrder: integer('sort_order').notNull().default(0),
});

// 7. Historical Places & Travel Destinations (Unified, non-duplicated core table)
export const historicalPlaces = pgTable(
  'historical_places',
  {
    id: serial('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    districtId: integer('district_id')
      .references(() => districts.id, { onDelete: 'restrict' })
      .notNull(),
    localUnitId: integer('local_unit_id').references(() => localUnits.id, { onDelete: 'set null' }),
    periodId: integer('period_id').references(() => historicalPeriods.id, { onDelete: 'set null' }),
    category: text('category').notNull(),
    travelCategory: text('travel_category'), // archaeological, historical_city, museum, religious_landmark, beach, hill, forest, wildlife, river, island, waterfall, cultural_village, tea_garden, market, natural_landscape
    bestSeason: text('best_season'), // winter | monsoon | autumn | all_year
    nameBn: text('name_bn').notNull(),
    nameEn: text('name_en').notNull(),
    coverImage: text('cover_image'),
    gallery: jsonb('gallery').$type<
      Array<{
        url: string;
        captionBn: string;
        captionEn?: string;
        year?: string;
        credit?: string;
        category?: string;
      }>
    >(),
    videoLinks: jsonb('video_links').$type<
      Array<{ titleBn: string; titleEn: string; url: string; source?: string }>
    >(),
    exactLocationBn: text('exact_location_bn'),
    exactLocationEn: text('exact_location_en'),
    latitude: doublePrecision('latitude').notNull(),
    longitude: doublePrecision('longitude').notNull(),
    establishedPeriodBn: text('established_period_bn'),
    establishedPeriodEn: text('established_period_en'),
    founderBn: text('founder_bn'),
    founderEn: text('founder_en'),
    purposeBn: text('purpose_bn'),
    nameOriginBn: text('name_origin_bn'),
    nameOriginEn: text('name_origin_en'),
    preservationStatusBn: text('preservation_status_bn'),
    preservationStatusEn: text('preservation_status_en'),
    summaryBn: text('summary_bn').notNull(),
    summaryEn: text('summary_en').notNull(),
    historicalBackgroundBn: text('historical_background_bn'),
    architecturalDetailsBn: text('architectural_details_bn'),
    historicalImportanceBn: text('historical_importance_bn'),
    currentConditionBn: text('current_condition_bn'),
    visitingInfoBn: text('visiting_info_bn'),
    chaptersJson: jsonb('chapters_json').$type<PlaceChapterItem[]>(),
    architectureJson: jsonb('architecture_json').$type<PlaceArchitectureData>(),
    thenVsNowJson: jsonb('then_vs_now_json').$type<PlaceThenVsNowData>(),
    travelInfoJson: jsonb('travel_info_json').$type<PlaceTravelInfoData>(),
    evolutionTimeline: jsonb('evolution_timeline').$type<
      Array<{ period: string; eventBn: string; eventEn?: string }>
    >(),
    isFeatured: boolean('is_featured').notNull().default(false),
    isPublished: boolean('is_published').notNull().default(true),
    verificationStatus: text('verification_status').notNull().default('verified'),
    viewCount: integer('view_count').notNull().default(0),
    deletedAt: timestamp('deleted_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('historical_places_district_id_idx').on(table.districtId),
    index('historical_places_category_idx').on(table.category),
    index('historical_places_travel_cat_idx').on(table.travelCategory),
    index('historical_places_period_id_idx').on(table.periodId),
    index('historical_places_featured_idx').on(table.isFeatured),
  ]
);

// 7b. Dedicated Place Historical Roadmap & Timeline Events (Admin CRUD + Reorderable)
export const placeTimelineEvents = pgTable(
  'place_timeline_events',
  {
    id: serial('id').primaryKey(),
    placeId: integer('place_id')
      .references(() => historicalPlaces.id, { onDelete: 'cascade' })
      .notNull(),
    yearLabel: text('year_label').notNull(),
    sortOrder: integer('sort_order').notNull().default(0),
    periodLabelBn: text('period_label_bn'),
    periodLabelEn: text('period_label_en'),
    titleBn: text('title_bn').notNull(),
    titleEn: text('title_en').notNull(),
    descriptionBn: text('description_bn').notNull(),
    descriptionEn: text('description_en'),
    imageUrl: text('image_url'),
    documentNoteBn: text('document_note_bn'),
    relatedPersonalities: text('related_personalities'),
    sourceReference: text('source_reference'),
    isMajorMilestone: boolean('is_major_milestone').notNull().default(false),
    isPublished: boolean('is_published').notNull().default(true),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('place_timeline_place_id_idx').on(table.placeId, table.sortOrder),
  ]
);

// 8. Historical Events
export const historicalEvents = pgTable(
  'historical_events',
  {
    id: serial('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    periodId: integer('period_id')
      .references(() => historicalPeriods.id, { onDelete: 'restrict' })
      .notNull(),
    districtId: integer('district_id').references(() => districts.id, { onDelete: 'set null' }),
    titleBn: text('title_bn').notNull(),
    titleEn: text('title_en').notNull(),
    eventYear: integer('event_year').notNull(),
    eventDateLabelBn: text('event_date_label_bn').notNull(),
    eventDateLabelEn: text('event_date_label_en').notNull(),
    summaryBn: text('summary_bn').notNull(),
    summaryEn: text('summary_en').notNull(),
    detailsBn: text('details_bn'),
    epistemicStatus: text('epistemic_status').notNull().default('documented_fact'),
    verificationStatus: text('verification_status').notNull().default('verified'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('historical_events_period_idx').on(table.periodId, table.eventYear),
    index('historical_events_district_idx').on(table.districtId),
  ]
);

// 9. Historical Personalities
export const personalities = pgTable(
  'personalities',
  {
    id: serial('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    districtId: integer('district_id').references(() => districts.id, { onDelete: 'set null' }),
    nameBn: text('name_bn').notNull(),
    nameEn: text('name_en').notNull(),
    lifespanBn: text('lifespan_bn'),
    lifespanEn: text('lifespan_en'),
    roleBn: text('role_bn').notNull(),
    roleEn: text('role_en').notNull(),
    biographyBn: text('biography_bn').notNull(),
    biographyEn: text('biography_en').notNull(),
    contributionsBn: text('contributions_bn'),
    notableWorksBn: text('notable_works_bn'),
    verificationStatus: text('verification_status').notNull().default('verified'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('personalities_district_id_idx').on(table.districtId)]
);

// 10. Articles & Knowledge Entries
export const articles = pgTable(
  'articles',
  {
    id: serial('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    contentType: text('content_type').notNull().default('article'),
    titleBn: text('title_bn').notNull(),
    titleEn: text('title_en').notNull(),
    excerptBn: text('excerpt_bn').notNull(),
    excerptEn: text('excerpt_en').notNull(),
    bodyBn: text('body_bn').notNull(),
    bodyEn: text('body_en'),
    districtId: integer('district_id').references(() => districts.id, { onDelete: 'set null' }),
    periodId: integer('period_id').references(() => historicalPeriods.id, { onDelete: 'set null' }),
    coverImage: text('cover_image'),
    authorId: integer('author_id').references(() => users.id, { onDelete: 'set null' }),
    authorCredit: text('author_credit'),
    status: text('status').notNull().default('published'),
    verificationStatus: text('verification_status').notNull().default('verified'),
    epistemicStatus: text('epistemic_status').notNull().default('documented_fact'),
    tags: jsonb('tags').$type<string[]>(),
    viewCount: integer('view_count').notNull().default(0),
    publishedAt: timestamp('published_at').defaultNow(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('articles_status_type_idx').on(table.status, table.contentType),
    index('articles_district_id_idx').on(table.districtId),
  ]
);

// 11. Historical Sources & Citations
export const sources = pgTable('sources', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  authorOrInstitution: text('author_or_institution').notNull(),
  publicationYear: text('publication_year'),
  publisher: text('publisher'),
  sourceUrl: text('source_url'),
  pageOrDocRef: text('page_or_doc_ref'),
  sourceType: text('source_type').notNull().default('encyclopedia'),
  verificationStatus: text('verification_status').notNull().default('verified'),
  adminNotes: text('admin_notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const contentSources = pgTable(
  'content_sources',
  {
    id: serial('id').primaryKey(),
    entityType: text('entity_type').notNull(),
    entityId: integer('entity_id').notNull(),
    sourceId: integer('source_id')
      .references(() => sources.id, { onDelete: 'cascade' })
      .notNull(),
    citationNote: text('citation_note'),
  },
  (table) => [index('content_sources_entity_idx').on(table.entityType, table.entityId)]
);

// 12. Multilingual Translations
export const translations = pgTable(
  'translations',
  {
    id: serial('id').primaryKey(),
    entityType: text('entity_type').notNull(),
    entityId: integer('entity_id').notNull(),
    languageCode: text('language_code')
      .references(() => languages.code, { onDelete: 'cascade' })
      .notNull(),
    translatedTitle: text('translated_title').notNull(),
    translatedSummary: text('translated_summary'),
    translatedBody: text('translated_body'),
    preservedBanglaTerms: jsonb('preserved_bangla_terms').$type<string[]>(),
    aiAssisted: boolean('ai_assisted').notNull().default(false),
    reviewStatus: text('review_status').notNull().default('pending_review'),
    reviewedBy: integer('reviewed_by').references(() => users.id, { onDelete: 'set null' }),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('translations_entity_lang_idx').on(
      table.entityType,
      table.entityId,
      table.languageCode
    ),
    index('translations_status_idx').on(table.reviewStatus),
  ]
);

// 13. Media & Archival Photo Collections
export const mediaAssets = pgTable(
  'media_assets',
  {
    id: serial('id').primaryKey(),
    titleBn: text('title_bn').notNull(),
    titleEn: text('title_en').notNull(),
    mediaType: text('media_type').notNull().default('archival_photo'),
    url: text('url').notNull(),
    captionBn: text('caption_bn'),
    captionEn: text('caption_en'),
    credit: text('credit'),
    captureYear: text('capture_year'),
    districtId: integer('district_id').references(() => districts.id, { onDelete: 'set null' }),
    collectionName: text('collection_name'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('media_assets_district_idx').on(table.districtId)]
);

// 14. Community Contributions & Moderation Queue
export const userContributions = pgTable(
  'user_contributions',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
    submitterName: text('submitter_name').notNull(),
    submitterEmail: text('submitter_email').notNull(),
    contributionType: text('contribution_type').notNull(),
    targetEntityType: text('target_entity_type'),
    targetEntityId: integer('target_entity_id'),
    districtId: integer('district_id').references(() => districts.id, { onDelete: 'set null' }),
    title: text('title').notNull(),
    contentBn: text('content_bn').notNull(),
    sourceReference: text('source_reference'),
    status: text('status').notNull().default('pending'),
    moderatorNotes: text('moderator_notes'),
    reviewedBy: integer('reviewed_by').references(() => users.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('user_contributions_status_idx').on(table.status)]
);

// 15. User Bookmarks
export const bookmarks = pgTable(
  'bookmarks',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    entityType: text('entity_type').notNull(),
    entityId: integer('entity_id').notNull(),
    entitySlug: text('entity_slug').notNull(),
    entityTitleBn: text('entity_title_bn').notNull(),
    entityTitleEn: text('entity_title_en'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('bookmarks_user_entity_idx').on(table.userId, table.entityType, table.entityId),
  ]
);

// 16. Site Settings
export const siteSettings = pgTable('site_settings', {
  key: text('key').primaryKey(),
  value: jsonb('value').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 17. Audit Logs
export const auditLogs = pgTable(
  'audit_logs',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
    userEmail: text('user_email'),
    action: text('action').notNull(),
    entityType: text('entity_type').notNull(),
    entityId: text('entity_id'),
    details: jsonb('details'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('audit_logs_created_at_idx').on(table.createdAt)]
);

// 18. Newsletter Subscribers
export const newsletterSubscribers = pgTable('newsletter_subscribers', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  languageCode: text('language_code').notNull().default('bn'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 19. Travel Reviews (Moderated Visitor Reviews — separate from verified history)
export const travelReviews = pgTable(
  'travel_reviews',
  {
    id: serial('id').primaryKey(),
    placeId: integer('place_id')
      .references(() => historicalPlaces.id, { onDelete: 'cascade' })
      .notNull(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    authorName: text('author_name').notNull(),
    rating: integer('rating').notNull(), // 1..5
    title: text('title').notNull(),
    comment: text('comment').notNull(),
    travelTips: text('travel_tips'),
    visitDate: text('visit_date'),
    photoUrl: text('photo_url'),
    status: text('status').notNull().default('pending'), // pending | approved | rejected | flagged
    reportCount: integer('report_count').notNull().default(0),
    moderatorNotes: text('moderator_notes'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('travel_reviews_place_status_idx').on(table.placeId, table.status),
    index('travel_reviews_user_idx').on(table.userId),
  ]
);

// 20. Travel Itineraries (Trip Planner)
export const travelItineraries = pgTable(
  'travel_itineraries',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
    shareCode: text('share_code').notNull().unique(),
    title: text('title').notNull(),
    tripType: text('trip_type').notNull().default('historical_tour'), // one_day | weekend | multi_day | district_tour | historical_tour | custom
    startLocation: text('start_location').notNull().default('Dhaka'),
    startDate: text('start_date'),
    durationDays: integer('duration_days').notNull().default(2),
    daysJson: jsonb('days_json').$type<ItineraryDayPlan[]>().notNull(),
    totalEstimatedKm: doublePrecision('total_estimated_km').default(0),
    isPublic: boolean('is_public').notNull().default(true),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('travel_itineraries_user_idx').on(table.userId)]
);

// 21. History Quiz Categories
export const quizCategories = pgTable('quiz_categories', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  nameBn: text('name_bn').notNull(),
  nameEn: text('name_en').notNull(),
  descriptionBn: text('description_bn'),
  descriptionEn: text('description_en'),
  iconName: text('icon_name').default('book'),
  sortOrder: integer('sort_order').notNull().default(0),
  isActive: boolean('is_active').notNull().default(true),
});

// 22. History Quiz Questions (Reviewed & Approved Only for Public)
export const quizQuestions = pgTable(
  'quiz_questions',
  {
    id: serial('id').primaryKey(),
    categoryId: integer('category_id')
      .references(() => quizCategories.id, { onDelete: 'cascade' })
      .notNull(),
    districtId: integer('district_id').references(() => districts.id, { onDelete: 'set null' }),
    placeId: integer('place_id').references(() => historicalPlaces.id, { onDelete: 'set null' }),
    questionType: text('question_type').notNull().default('mcq'), // mcq | true_false | image | timeline
    difficulty: text('difficulty').notNull().default('easy'), // beginner | easy | intermediate | advanced | expert
    questionBn: text('question_bn').notNull(),
    questionEn: text('question_en').notNull(),
    imageUrl: text('image_url'),
    optionsJson: jsonb('options_json').$type<QuizOptionItem[]>().notNull(),
    correctOptionId: text('correct_option_id').notNull(), // for timeline, comma-separated chronological IDs
    explanationBn: text('explanation_bn').notNull(),
    explanationEn: text('explanation_en').notNull(),
    sourceReference: text('source_reference'),
    relatedRoute: text('related_route'),
    timeLimitSec: integer('time_limit_sec').notNull().default(30),
    isDailyEligible: boolean('is_daily_eligible').notNull().default(true),
    status: text('status').notNull().default('approved'), // draft | approved | archived
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('quiz_questions_category_status_idx').on(table.categoryId, table.status),
    index('quiz_questions_district_idx').on(table.districtId),
    index('quiz_questions_type_diff_idx').on(table.questionType, table.difficulty),
  ]
);

// 23. Quiz Attempts (Server-validated sessions to prevent score manipulation & duplicates)
export const quizAttempts = pgTable(
  'quiz_attempts',
  {
    id: serial('id').primaryKey(),
    attemptToken: text('attempt_token').notNull().unique(),
    userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
    guestName: text('guest_name'),
    mode: text('mode').notNull(), // quick | classic | challenge | daily | district | timeline | true_false | image | learning
    categoryId: integer('category_id').references(() => quizCategories.id, { onDelete: 'set null' }),
    districtId: integer('district_id').references(() => districts.id, { onDelete: 'set null' }),
    difficulty: text('difficulty'),
    questionIdsJson: jsonb('question_ids_json').$type<number[]>().notNull(),
    answersJson: jsonb('answers_json').$type<
      Array<{ questionId: number; selectedOptionId: string | null; isCorrect: boolean; timeSpentSec?: number }>
    >(),
    totalQuestions: integer('total_questions').notNull().default(0),
    correctCount: integer('correct_count').notNull().default(0),
    incorrectCount: integer('incorrect_count').notNull().default(0),
    skippedCount: integer('skipped_count').notNull().default(0),
    score: integer('score').notNull().default(0),
    xpEarned: integer('xp_earned').notNull().default(0),
    accuracyPct: doublePrecision('accuracy_pct').notNull().default(0),
    timeTakenSec: integer('time_taken_sec').notNull().default(0),
    dailyDate: text('daily_date'), // YYYY-MM-DD when mode === 'daily'
    status: text('status').notNull().default('in_progress'), // in_progress | completed
    startedAt: timestamp('started_at').defaultNow().notNull(),
    completedAt: timestamp('completed_at'),
  },
  (table) => [
    index('quiz_attempts_user_status_idx').on(table.userId, table.status),
    index('quiz_attempts_completed_score_idx').on(table.completedAt, table.score),
    index('quiz_attempts_district_idx').on(table.districtId),
  ]
);

// 24. User Gamification: XP, Levels, Streaks, Achievement Badges
export const userQuizStats = pgTable(
  'user_quiz_stats',
  {
    userId: integer('user_id')
      .primaryKey()
      .references(() => users.id, { onDelete: 'cascade' }),
    totalXp: integer('total_xp').notNull().default(0),
    level: integer('level').notNull().default(1),
    currentStreak: integer('current_streak').notNull().default(0),
    longestStreak: integer('longest_streak').notNull().default(0),
    lastDailyDate: text('last_daily_date'),
    totalQuizzes: integer('total_quizzes').notNull().default(0),
    totalCorrect: integer('total_correct').notNull().default(0),
    totalAnswered: integer('total_answered').notNull().default(0),
    badgesJson: jsonb('badges_json')
      .$type<Array<{ id: string; nameBn: string; nameEn: string; earnedAt: string }>>()
      .notNull()
      .default([]),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('user_quiz_stats_xp_idx').on(table.totalXp)]
);

// Relations
export const divisionsRelations = relations(divisions, ({ many }) => ({
  districts: many(districts),
}));

export const districtsRelations = relations(districts, ({ one, many }) => ({
  division: one(divisions, {
    fields: [districts.divisionId],
    references: [divisions.id],
  }),
  localUnits: many(localUnits),
  places: many(historicalPlaces),
  events: many(historicalEvents),
  personalities: many(personalities),
  articles: many(articles),
}));

export const historicalPlacesRelations = relations(historicalPlaces, ({ one, many }) => ({
  district: one(districts, {
    fields: [historicalPlaces.districtId],
    references: [districts.id],
  }),
  period: one(historicalPeriods, {
    fields: [historicalPlaces.periodId],
    references: [historicalPeriods.id],
  }),
  timelineEvents: many(placeTimelineEvents),
  reviews: many(travelReviews),
}));

export const placeTimelineEventsRelations = relations(placeTimelineEvents, ({ one }) => ({
  place: one(historicalPlaces, {
    fields: [placeTimelineEvents.placeId],
    references: [historicalPlaces.id],
  }),
}));

export const historicalEventsRelations = relations(historicalEvents, ({ one }) => ({
  period: one(historicalPeriods, {
    fields: [historicalEvents.periodId],
    references: [historicalPeriods.id],
  }),
  district: one(districts, {
    fields: [historicalEvents.districtId],
    references: [districts.id],
  }),
}));
