export interface LanguageItem {
  code: string;
  name: string;
  nativeName: string;
  direction: 'ltr' | 'rtl' | string;
  isDefault: boolean;
  isActive: boolean;
}

export interface DivisionItem {
  id: number;
  slug: string;
  nameBn: string;
  nameEn: string;
  establishedYear?: string | null;
  areaSqKm?: number | null;
  population?: number | null;
  populationYear?: number | null;
  populationSource?: string | null;
  nameOriginBn?: string | null;
  nameOriginEn?: string | null;
  historicalBackgroundBn?: string | null;
  historicalBackgroundEn?: string | null;
  historicalBoundariesBn?: string | null;
  majorEventsBn?: string | null;
  culturalIdentityBn?: string | null;
  culturalIdentityEn?: string | null;
  geographyBn?: string | null;
  geographyEn?: string | null;
  latitude: number;
  longitude: number;
  coverImage?: string | null;
  districtCount?: number;
}

export interface DistrictItem {
  id: number;
  divisionId: number;
  slug: string;
  nameBn: string;
  nameEn: string;
  formerNames?: string | null;
  establishedYear?: string | null;
  areaSqKm?: number | null;
  population?: number | null;
  populationYear?: number | null;
  populationSource?: string | null;
  nameOriginBn?: string | null;
  nameOriginEn?: string | null;
  summaryBn?: string | null;
  summaryEn?: string | null;
  ancientHistoryBn?: string | null;
  medievalHistoryBn?: string | null;
  colonialHistoryBn?: string | null;
  modernHistoryBn?: string | null;
  previousAdminIdentityBn?: string | null;
  riversAndGeographyBn?: string | null;
  cultureAndTraditionsBn?: string | null;
  traditionalFoodBn?: string | null;
  festivalsBn?: string | null;
  historicalInstitutionsBn?: string | null;
  economyBn?: string | null;
  touristAttractionsBn?: string | null;
  timelineEvents?: Array<{ year: string; titleBn: string; titleEn?: string }> | null;
  latitude: number;
  longitude: number;
  coverImage?: string | null;
  verificationStatus: string;
  viewCount?: number;
  division?: DivisionItem | null;
}

export interface LocalUnitItem {
  id: number;
  districtId: number;
  parentId?: number | null;
  unitType: 'upazila' | 'union' | 'mouza' | 'village' | 'local_area' | string;
  slug: string;
  nameBn: string;
  nameEn: string;
  alternativeSpellings?: string | null;
  previousNames?: string | null;
  nameOriginBn?: string | null;
  nameOriginEn?: string | null;
  establishmentHistoryBn?: string | null;
  foundingStoriesBn?: string | null;
  foundingStoryEpistemic?: string;
  adminBackgroundBn?: string | null;
  landmarksBn?: string | null;
  famousPeopleBn?: string | null;
  localTraditionsBn?: string | null;
  nearbyRiversBn?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  verificationStatus?: string;
  district?: DistrictItem | null;
}

export interface HistoricalPeriodItem {
  id: number;
  slug: string;
  nameBn: string;
  nameEn: string;
  yearRangeBn: string;
  yearRangeEn: string;
  startYear: number;
  endYear?: number | null;
  summaryBn: string;
  summaryEn: string;
  territorialChangesBn?: string | null;
  keyCapitalsBn?: string | null;
  sortOrder: number;
  events?: HistoricalEventItem[];
}

export interface HistoricalEventItem {
  id: number;
  slug: string;
  periodId: number;
  districtId?: number | null;
  titleBn: string;
  titleEn: string;
  eventYear: number;
  eventDateLabelBn: string;
  eventDateLabelEn: string;
  summaryBn: string;
  summaryEn: string;
  detailsBn?: string | null;
  epistemicStatus: string;
  verificationStatus: string;
  district?: DistrictItem | null;
}

export interface PlaceChapterItem {
  id: string;
  key: string;
  titleBn: string;
  titleEn: string;
  contentBn: string;
  contentEn?: string;
  htmlContent?: string | null;
  sectionStyle?: 'editorial' | 'highlight_card' | 'timeline_note' | 'fact_grid' | 'custom_html' | string;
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

export interface PlaceTimelineEventItem {
  id: number;
  placeId: number;
  yearLabel: string;
  sortOrder: number;
  periodLabelBn?: string | null;
  periodLabelEn?: string | null;
  titleBn: string;
  titleEn: string;
  descriptionBn: string;
  descriptionEn?: string | null;
  imageUrl?: string | null;
  documentNoteBn?: string | null;
  relatedPersonalities?: string | null;
  sourceReference?: string | null;
  isMajorMilestone: boolean;
  isPublished: boolean;
}

export interface TravelReviewItem {
  id: number;
  placeId?: number;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
  travelTips?: string | null;
  visitDate?: string | null;
  photoUrl?: string | null;
  status?: string;
  reportCount?: number;
  createdAt: string;
}

export interface HistoricalPlaceItem {
  id: number;
  slug: string;
  districtId: number;
  localUnitId?: number | null;
  periodId?: number | null;
  category: string;
  travelCategory?: string | null;
  bestSeason?: string | null;
  nameBn: string;
  nameEn: string;
  coverImage?: string | null;
  gallery?: Array<{
    url: string;
    captionBn: string;
    captionEn?: string;
    year?: string;
    credit?: string;
    category?: string;
  }> | null;
  videoLinks?: Array<{ titleBn: string; titleEn: string; url: string; source?: string }> | null;
  exactLocationBn?: string | null;
  exactLocationEn?: string | null;
  latitude: number;
  longitude: number;
  establishedPeriodBn?: string | null;
  establishedPeriodEn?: string | null;
  founderBn?: string | null;
  founderEn?: string | null;
  purposeBn?: string | null;
  nameOriginBn?: string | null;
  nameOriginEn?: string | null;
  preservationStatusBn?: string | null;
  preservationStatusEn?: string | null;
  summaryBn: string;
  summaryEn: string;
  historicalBackgroundBn?: string | null;
  architecturalDetailsBn?: string | null;
  historicalImportanceBn?: string | null;
  currentConditionBn?: string | null;
  visitingInfoBn?: string | null;
  chaptersJson?: PlaceChapterItem[] | null;
  architectureJson?: PlaceArchitectureData | null;
  thenVsNowJson?: PlaceThenVsNowData | null;
  travelInfoJson?: PlaceTravelInfoData | null;
  evolutionTimeline?: Array<{ period: string; eventBn: string; eventEn?: string }> | null;
  isFeatured: boolean;
  isPublished?: boolean;
  verificationStatus: string;
  viewCount: number;
  distanceKm?: number;
  district?: DistrictItem | null;
  division?: DivisionItem | null;
  period?: HistoricalPeriodItem | null;
}

export interface PersonalityItem {
  id: number;
  slug: string;
  districtId?: number | null;
  nameBn: string;
  nameEn: string;
  lifespanBn?: string | null;
  lifespanEn?: string | null;
  roleBn: string;
  roleEn: string;
  biographyBn: string;
  biographyEn: string;
  contributionsBn?: string | null;
  notableWorksBn?: string | null;
  verificationStatus?: string;
  portraitImage?: string | null;
  eraBn?: string | null;
  eraEn?: string | null;
  birthPlaceBn?: string | null;
  birthPlaceEn?: string | null;
  legacyBn?: string | null;
  legacyEn?: string | null;
  milestones?: Array<{ year: string; titleBn: string; titleEn: string }> | null;
  fullBiographyBn?: Array<{ heading: string; content: string }> | null;
  fullBiographyEn?: Array<{ heading: string; content: string }> | null;
  district?: DistrictItem | null;
}

export interface ArticleItem {
  id: number;
  slug: string;
  contentType: string;
  titleBn: string;
  titleEn: string;
  excerptBn: string;
  excerptEn: string;
  bodyBn?: string;
  bodyEn?: string | null;
  districtId?: number | null;
  periodId?: number | null;
  coverImage?: string | null;
  authorCredit?: string | null;
  status: string;
  verificationStatus: string;
  epistemicStatus: string;
  tags?: string[] | null;
  viewCount?: number;
  publishedAt?: string | null;
}

export interface SourceItem {
  id: number;
  title: string;
  authorOrInstitution: string;
  publicationYear?: string | null;
  publisher?: string | null;
  sourceUrl?: string | null;
  pageOrDocRef?: string | null;
  sourceType: string;
  verificationStatus: string;
  adminNotes?: string | null;
  citationNote?: string | null;
}

export interface MediaAssetItem {
  id: number;
  titleBn: string;
  titleEn: string;
  mediaType: string;
  url: string;
  captionBn?: string | null;
  captionEn?: string | null;
  credit?: string | null;
  captureYear?: string | null;
  districtId?: number | null;
  collectionName?: string | null;
  district?: DistrictItem | null;
}

export interface ApprovedTranslation {
  id: number;
  entityType: string;
  entityId: number;
  languageCode: string;
  translatedTitle: string;
  translatedSummary?: string | null;
  translatedBody?: string | null;
  preservedBanglaTerms?: string[] | null;
  aiAssisted: boolean;
  reviewStatus: string;
}

export interface UserProfile {
  id: number;
  uid: string;
  email: string;
  displayName?: string | null;
  photoUrl?: string | null;
  role: string;
}

export interface BookmarkItem {
  id: number;
  entityType: string;
  entityId: number;
  entitySlug: string;
  entityTitleBn: string;
  entityTitleEn?: string | null;
  createdAt: string;
}

export interface QuizCategoryItem {
  id: number;
  slug: string;
  nameBn: string;
  nameEn: string;
  descriptionBn?: string | null;
  descriptionEn?: string | null;
  iconName?: string | null;
  sortOrder: number;
  questionCount?: number;
}

export interface QuizQuestionClientItem {
  id: number;
  categoryId: number;
  districtId?: number | null;
  questionType: 'mcq' | 'true_false' | 'image' | 'timeline' | string;
  difficulty: string;
  questionBn: string;
  questionEn: string;
  imageUrl?: string | null;
  options: Array<{ id: string; textBn: string; textEn: string }>;
  timeLimitSec: number;
}

export interface UserQuizStatsItem {
  totalXp: number;
  level: number;
  currentStreak: number;
  longestStreak: number;
  lastDailyDate?: string | null;
  totalQuizzes: number;
  totalCorrect: number;
  totalAnswered: number;
  badgesJson: Array<{ id: string; nameBn: string; nameEn: string; earnedAt: string }>;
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

export interface TravelItineraryItem {
  id: number;
  userId?: number | null;
  shareCode: string;
  title: string;
  tripType: string;
  startLocation: string;
  startDate?: string | null;
  durationDays: number;
  daysJson: ItineraryDayPlan[];
  totalEstimatedKm?: number | null;
  isPublic: boolean;
  createdAt: string;
}

export interface PerformanceSnapshot {
  startedAt: string;
  uptimeSec: number;
  totalRequests: number;
  totalErrors: number;
  errorRatePct: number;
  avgApiMs: number;
  avgDbMs: number;
  cacheEntries: number;
  cacheHits: number;
  cacheMisses: number;
  cacheHitRatio: number;
  memoryMb: { rss: number; heapUsed: number; heapTotal: number };
  endpoints: Array<{
    path: string;
    count: number;
    avgMs: number;
    maxMs: number;
    lastMs: number;
    cacheHitPct: number;
    errors: number;
  }>;
  slowQueries: Array<{ label: string; durationMs: number; recordedAt: string }>;
  auditReport: {
    auditedAt: string;
    appRegion: string;
    dbRegion: string;
    rootCausesFound: string[];
    fixesImplemented: string[];
    beforeLatenciesMs: Record<string, { ms: number; bytes: number }>;
  };
}

export interface BootstrapPayload {
  languages: LanguageItem[];
  settings: Record<string, any>;
  stats: {
    divisions: number;
    districts: number;
    localUnits: number;
    places: number;
    periods: number;
    articles: number;
    personalities: number;
    quizCategories?: number;
    quizQuestions?: number;
  };
  divisions: DivisionItem[];
  districts: DistrictItem[];
  featuredPlaces: HistoricalPlaceItem[];
  places: HistoricalPlaceItem[];
  periods: HistoricalPeriodItem[];
  articles: ArticleItem[];
  personalities: PersonalityItem[];
  media: MediaAssetItem[];
  localUnits: LocalUnitItem[];
  quizCategories?: QuizCategoryItem[];
}
