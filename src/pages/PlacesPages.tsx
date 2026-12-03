import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bookmark,
  BookOpen,
  Calendar,
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Compass,
  ExternalLink,
  Flag,
  Landmark,
  MapPin,
  Maximize2,
  Navigation,
  Plane,
  Search,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  ApprovedTranslation,
  DistrictItem,
  DivisionItem,
  HistoricalPeriodItem,
  HistoricalPlaceItem,
  PlaceTimelineEventItem,
  SourceItem,
  TravelReviewItem,
} from '../types/encyclopedia';
import { getCategoryLabel, PLACE_CATEGORIES, resolveTranslationFallbackFlag, t } from '../lib/i18n';
import { fetchCachedJson, getCachedJsonSync, prefetchJson } from '../lib/apiCache';
import { Breadcrumbs, SourcesSection, TranslationUnavailableBanner } from '../components/SourcesSection';
import { MediaImage } from '../components/MediaImage';
import { BangladeshMap } from '../components/BangladeshMap';
import { sanitizeAdminHtml } from '../lib/sanitizeHtml';

export const PlacesDirectoryPage: React.FC = () => {
  const { lang, navigate, bootstrap, setPageSeo } = useApp();
  const [places, setPlaces] = useState<HistoricalPlaceItem[]>(() => {
    const cached = getCachedJsonSync<HistoricalPlaceItem[]>('/api/places');
    if (cached && cached.length > 0) return cached;
    return bootstrap?.places || [];
  });
  const [category, setCategory] = useState<string>('all');
  const [search, setSearch] = useState<string>('');
  const [visibleCount, setVisibleCount] = useState<number>(24);
  const [loading, setLoading] = useState(() => {
    const cached = getCachedJsonSync<HistoricalPlaceItem[]>('/api/places');
    return !(cached && cached.length > 0) && !(bootstrap?.places && bootstrap.places.length > 0);
  });

  useEffect(() => {
    if (places.length === 0 && bootstrap?.places && bootstrap.places.length > 0) {
      setPlaces(bootstrap.places);
      setLoading(false);
    }
  }, [bootstrap?.places, places.length]);

  useEffect(() => {
    setPageSeo(
      lang === 'bn' ? 'বাংলাদেশের ঐতিহাসিক স্থান ও পুরাকীর্তি' : 'Historical Places & Heritage Sites of Bangladesh'
    );
    fetchCachedJson<HistoricalPlaceItem[]>('/api/places', 180_000)
      .then((list) => {
        if (Array.isArray(list) && list.length > 0) setPlaces(list);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [lang, setPageSeo]);

  useEffect(() => {
    setVisibleCount(24);
  }, [category, search]);

  const filtered = useMemo(() => {
    return places.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return `${p.nameBn} ${p.nameEn} ${p.exactLocationBn || ''} ${p.summaryBn} ${p.summaryEn}`
          .toLowerCase()
          .includes(q);
      }
      return true;
    });
  }, [places, category, search]);

  const displayedPlaces = useMemo(() => filtered.slice(0, visibleCount), [filtered, visibleCount]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <Breadcrumbs
        items={[
          { label: lang === 'bn' ? 'হোম' : 'Home', onClick: () => navigate('/') },
          { label: lang === 'bn' ? 'ঐতিহাসিক স্থান' : 'Historical Places' },
        ]}
      />

      <header className="mb-6 sm:mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-xs uppercase tracking-widest text-[#A17A2F] font-semibold mb-1.5">
            {lang === 'bn' ? 'প্রত্নতত্ত্ব, ঐতিহ্য ও ভ্রমণ নির্দেশিকা' : 'Heritage & Destination Directory'}
          </p>
          <h1 className="text-2xl sm:text-4xl font-bold mb-2">
            {lang === 'bn' ? 'বাংলাদেশের ঐতিহাসিক স্থান ও স্থাপনা' : 'Historical Places & Heritage Explorer'}
          </h1>
          <p className="text-sm text-stone-600 dark:text-stone-400">
            {lang === 'bn'
              ? 'প্রাচীন নগরী, দুর্গ, প্রাসাদ, সুলতানি মসজিদ, বৌদ্ধবিহার এবং প্রাকৃতিক ঐতিহ্যের সহজপাঠ্য ইতিহাস ও ভ্রমণ নির্দেশিকা।'
              : 'Curated historical stories, timelines, architecture, and verified travel guides across Bangladesh.'}
          </p>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-stone-400 absolute start-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={lang === 'bn' ? 'স্থাপনা খুঁজুন...' : 'Search heritage sites...'}
            className="w-full ps-9 pe-3 py-2.5 text-sm bg-white dark:bg-[#171F1C] border border-stone-200 dark:border-stone-700 rounded-xl"
          />
        </div>
      </header>

      {/* Mobile-friendly Horizontal Scrollable Category Filter Bar */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-2 mb-6 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
        {PLACE_CATEGORIES.slice(0, 14).map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategory(cat.id)}
            className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              category === cat.id
                ? 'bg-[#14532D] text-white'
                : 'bg-stone-200/70 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-300/70'
            }`}
          >
            {lang === 'bn' ? cat.bn : cat.en}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-72 rounded-xl bg-stone-200 dark:bg-stone-800" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-12 text-center border border-stone-200 dark:border-stone-800 rounded-xl bg-white dark:bg-[#171F1C]">
          <p className="text-sm text-stone-500">
            {lang === 'bn' ? 'এই বিভাগে কোনো ঐতিহাসিক স্থান পাওয়া যায়নি।' : 'No historical places matched this filter.'}
          </p>
        </div>
      ) : (
        <>
          <div className="mb-4 flex items-center justify-between text-xs text-stone-500">
            <span>
              {lang === 'bn'
                ? `দেখানো হচ্ছে ${displayedPlaces.length}টি (মোট ${filtered.length}টি স্থান)`
                : `Showing ${displayedPlaces.length} of ${filtered.length} places`}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {displayedPlaces.map((place) => (
              <article
                key={place.id}
                onMouseEnter={() => prefetchJson(`/api/places/${place.slug}?lang=${lang}`)}
                onClick={() => navigate(`/places/${place.slug}`)}
                className="group cursor-pointer border border-stone-200 dark:border-stone-800 rounded-xl overflow-hidden bg-white dark:bg-[#171F1C] flex flex-col justify-between hover:border-[#14532D] transition-colors"
              >
                <div>
                  <MediaImage
                    src={place.coverImage}
                    alt={lang === 'bn' ? place.nameBn : place.nameEn}
                    aspectClass="aspect-[4/3]"
                    className="group-hover:[&_img]:scale-[1.03]"
                  />
                  <div className="p-4 sm:p-5">
                    <div className="text-xs text-stone-500 mb-1.5 flex items-center gap-1.5 flex-wrap">
                      <span className="text-[#991B1B] dark:text-[#E2877E] font-medium">
                        {getCategoryLabel(place.category, lang)}
                      </span>
                      {place.establishedPeriodBn && (
                        <>
                          <span>·</span>
                          <span className="truncate">
                            {lang === 'bn'
                              ? place.establishedPeriodBn.split('(')[0]
                              : (place.establishedPeriodEn || place.establishedPeriodBn).split('(')[0]}
                          </span>
                        </>
                      )}
                    </div>
                    <h2 className="text-lg font-bold group-hover:text-[#14532D] dark:group-hover:text-[#D4AF6A] mb-2">
                      {lang === 'bn' ? place.nameBn : place.nameEn}
                    </h2>
                    <p className="text-xs text-stone-600 dark:text-stone-400 line-clamp-3 leading-relaxed">
                      {lang === 'bn' ? place.summaryBn : place.summaryEn}
                    </p>
                  </div>
                </div>
                <div className="px-4 sm:px-5 py-3.5 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between text-xs text-stone-500">
                  <span className="inline-flex items-center gap-1 truncate">
                    <MapPin className="w-3.5 h-3.5 text-[#14532D] shrink-0" />
                    <span className="truncate">{lang === 'bn' ? place.exactLocationBn : place.exactLocationEn}</span>
                  </span>
                  <span className="font-semibold text-[#14532D] dark:text-[#D4AF6A] shrink-0 ms-2">
                    {lang === 'bn' ? 'বিস্তারিত →' : 'Explore →'}
                  </span>
                </div>
              </article>
            ))}
          </div>
          {filtered.length > visibleCount && (
            <div className="mt-8 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 24)}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#14532D] hover:bg-[#0F3F22] text-white text-xs sm:text-sm font-semibold cursor-pointer transition-colors"
              >
                {lang === 'bn'
                  ? `আরও স্থাপনা দেখুন (বাকি ${filtered.length - visibleCount}টি)`
                  : `Load More Places (${filtered.length - visibleCount} remaining)`}
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

// Smart, Clean, Uncluttered Museum Editorial Place Details Page
export const PlaceDetailPage: React.FC<{ slug: string }> = ({ slug }) => {
  const { lang, navigate, bootstrap, dbUser, getIdToken, loginWithGoogle, isBookmarked, toggleBookmark, setPageSeo } = useApp();
  const placeUrl = `/api/places/${slug}?lang=${lang}`;

  const buildOptimisticPlace = (targetSlug: string) => {
    const match =
      bootstrap?.places?.find((p) => p.slug === targetSlug) ||
      bootstrap?.featuredPlaces?.find((p) => p.slug === targetSlug);
    if (!match) return null;
    const dist = bootstrap?.districts?.find((d) => d.id === match.districtId) || null;
    const div = dist ? bootstrap?.divisions?.find((v) => v.id === dist.divisionId) || null : null;
    const per = match.periodId ? bootstrap?.periods?.find((pr) => pr.id === match.periodId) || null : null;
    return {
      place: match,
      district: dist,
      division: div,
      period: per,
      timelineEvents: [] as PlaceTimelineEventItem[],
      reviews: [] as TravelReviewItem[],
      reviewSummary: { count: 0, averageRating: null as number | null },
      nearbyPlaces: [] as HistoricalPlaceItem[],
      sources: [] as SourceItem[],
      translation: null as ApprovedTranslation | null,
    };
  };

  const [data, setData] = useState<{
    place: HistoricalPlaceItem;
    district: DistrictItem | null;
    division: DivisionItem | null;
    period: HistoricalPeriodItem | null;
    timelineEvents: PlaceTimelineEventItem[];
    reviews: TravelReviewItem[];
    reviewSummary: { count: number; averageRating: number | null };
    nearbyPlaces: HistoricalPlaceItem[];
    sources: SourceItem[];
    translation: ApprovedTranslation | null;
  } | null>(() => getCachedJsonSync(placeUrl) || buildOptimisticPlace(slug));
  const [loading, setLoading] = useState(() => !getCachedJsonSync(placeUrl) && !buildOptimisticPlace(slug));
  const [activeTab, setActiveTab] = useState<'story' | 'gallery' | 'travel' | 'reviews'>('story');
  const [expandedTimelineId, setExpandedTimelineId] = useState<number | null>(null);
  const [sliderPos, setSliderPos] = useState(50);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [shareCopied, setShareCopied] = useState(false);

  // Visitor review submission state
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '', travelTips: '', visitDate: '' });
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewNotice, setReviewNotice] = useState<string | null>(null);
  const [reportedIds, setReportedIds] = useState<Set<number>>(new Set());

  useEffect(() => {
    const cached = getCachedJsonSync<any>(placeUrl);
    if (cached) {
      setData(cached);
      setLoading(false);
    } else {
      const optimistic = buildOptimisticPlace(slug);
      if (optimistic) {
        setData(optimistic);
        setLoading(false);
      } else {
        setLoading(true);
      }
    }
    setActiveTab('story');
    setReviewNotice(null);
    let cancelled = false;
    fetchCachedJson<any>(placeUrl, 300_000)
      .then((d) => {
        if (cancelled) return;
        setData(d);
        if (d?.place) {
          const title = lang === 'bn' ? d.place.nameBn : d.place.nameEn;
          const desc = lang === 'bn' ? d.place.summaryBn : d.place.summaryEn;
          const jsonLd = {
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'TouristAttraction',
                name: d.place.nameEn,
                alternateName: d.place.nameBn,
                description: d.place.summaryEn,
                geo: {
                  '@type': 'GeoCoordinates',
                  latitude: d.place.latitude,
                  longitude: d.place.longitude,
                },
                address: {
                  '@type': 'PostalAddress',
                  addressLocality: d.district?.nameEn || '',
                  addressCountry: 'BD',
                },
              },
            ],
          };
          setPageSeo(title, desc, jsonLd);
        }
      })
      .catch(() => {
        if (!cancelled) setData((prev) => prev || null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [slug, lang, setPageSeo]);

  const galleryItems = useMemo(() => {
    if (!data?.place) return [];
    const list: Array<{ url: string; captionBn: string; captionEn?: string; year?: string; credit?: string }> = [];
    if (data.place.coverImage) {
      list.push({
        url: data.place.coverImage,
        captionBn: `${data.place.nameBn} — প্রধান দৃশ্য`,
        captionEn: `${data.place.nameEn} — Primary View`,
        credit: 'Bangladesh Heritage Archive',
      });
    }
    if (Array.isArray(data.place.gallery)) {
      for (const item of data.place.gallery) {
        if (!list.some((existing) => existing.url === item.url)) {
          list.push(item);
        }
      }
    }
    return list;
  }, [data?.place]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-pulse">
        <div className="h-[360px] sm:h-[480px] rounded-2xl bg-stone-200 dark:bg-stone-800" />
        <div className="h-10 w-2/3 rounded-lg bg-stone-200 dark:bg-stone-800" />
        <div className="h-44 rounded-xl bg-stone-200 dark:bg-stone-800" />
      </div>
    );
  }

  if (!data?.place) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold mb-2">
          {lang === 'bn' ? 'ঐতিহাসিক স্থান পাওয়া যায়নি' : 'Historical Place Not Found'}
        </h1>
        <button type="button" onClick={() => navigate('/places')} className="text-sm text-[#14532D] underline cursor-pointer">
          {lang === 'bn' ? 'সকল স্থানে ফিরে যান' : 'Back to Heritage Sites'}
        </button>
      </div>
    );
  }

  const { place, district, division, period, timelineEvents, reviews, reviewSummary, nearbyPlaces, sources, translation } = data;
  const saved = isBookmarked('place', place.id);
  const showFallback = resolveTranslationFallbackFlag(lang, translation, Boolean(place.summaryEn));

  const visibleChapters = (place.chaptersJson || [])
    .filter((c) => c.visible !== false)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const arch = place.architectureJson || null;
  const thenNow = place.thenVsNowJson || null;
  const travel = place.travelInfoJson || null;
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${place.latitude},${place.longitude}`;

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2500);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewSubmitting(true);
    setReviewNotice(null);
    try {
      const token = await getIdToken();
      if (!token) {
        await loginWithGoogle();
        return;
      }
      const res = await fetch(`/api/travel/places/${place.slug}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(reviewForm),
      });
      const out = await res.json();
      if (!res.ok) throw new Error(out.error || 'Submission failed');
      setReviewNotice(out.message);
      setReviewForm({ rating: 5, title: '', comment: '', travelTips: '', visitDate: '' });
    } catch (err: any) {
      setReviewNotice(err.message || 'Unable to submit review.');
    } finally {
      setReviewSubmitting(false);
    }
  };

  const handleReportReview = async (reviewId: number) => {
    try {
      await fetch(`/api/travel/reviews/${reviewId}/report`, { method: 'POST' });
      setReportedIds((prev) => new Set(prev).add(reviewId));
    } catch {
      // ignore
    }
  };

  const tabs = [
    { id: 'story' as const, icon: BookOpen, bn: 'ইতিহাস ও সময়রেখা', en: 'Story & Timeline' },
    { id: 'gallery' as const, icon: Camera, bn: 'ছবি ও তখন-এখন', en: 'Gallery & Evolution' },
    { id: 'travel' as const, icon: Compass, bn: 'ভ্রমণ ও মানচিত্র', en: 'Travel & Map' },
    {
      id: 'reviews' as const,
      icon: Star,
      bn: `রিভিউ ও সূত্র (${reviews.length})`,
      en: `Reviews & Sources (${reviews.length})`,
    },
  ];

  return (
    <div className="pb-20">
      {/* 1. CLEAN BREADCRUMB + CRYSTAL-CLEAR UNOBSTRUCTED HERO SHOWCASE */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <Breadcrumbs
          items={[
            { label: lang === 'bn' ? 'বাংলাদেশ' : 'Bangladesh', onClick: () => navigate('/') },
            { label: lang === 'bn' ? 'ঐতিহাসিক স্থান' : 'Heritage Sites', onClick: () => navigate('/places') },
            ...(district
              ? [{ label: lang === 'bn' ? `${district.nameBn} জেলা` : district.nameEn, onClick: () => navigate(`/districts/${district.slug}`) }]
              : []),
            { label: lang === 'bn' ? place.nameBn : place.nameEn },
          ]}
        />

        {/* Tall, Crystal-Clear Hero Photo (100% Opacity — No Dark Wash Over The Monument!) */}
        <figure className="relative rounded-2xl overflow-hidden bg-stone-900 shadow-sm border border-stone-200 dark:border-stone-800">
          <div className="relative h-[44vh] min-h-[300px] sm:h-[54vh] sm:min-h-[420px] max-h-[580px] w-full">
            {place.coverImage ? (
              <img
                src={place.coverImage}
                alt={lang === 'bn' ? place.nameBn : place.nameEn}
                referrerPolicy="no-referrer"
                loading="eager"
                fetchPriority="high"
                className="w-full h-full object-cover object-center"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#14532D] to-[#0D1A12]" />
            )}

            {/* Measured bottom-only gradient strictly behind the caption so 75%+ of the photo is completely clear */}
            <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/80 via-black/30 to-transparent pointer-events-none" />

            {/* Top-right clean "View Full Photo" lightbox trigger */}
            {galleryItems.length > 0 && (
              <button
                type="button"
                onClick={() => setLightboxIdx(0)}
                className="absolute top-4 end-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-black/55 hover:bg-black/75 backdrop-blur-sm text-white text-xs font-medium cursor-pointer transition-colors"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                {lang === 'bn' ? 'পূর্ণ ছবি দেখুন' : 'Full Photo'}
                {galleryItems.length > 1 && <span className="opacity-80">({galleryItems.length})</span>}
              </button>
            )}

            {/* Minimal, crisp editorial title anchored cleanly at the bottom edge */}
            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8 text-white">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#E8CF92] font-medium tracking-wide mb-2">
                <span>{getCategoryLabel(place.category, lang)}</span>
                {period && (
                  <>
                    <span>·</span>
                    <span>{lang === 'bn' ? period.nameBn : period.nameEn}</span>
                  </>
                )}
                {reviewSummary.averageRating && (
                  <>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1 text-amber-300">
                      <Star className="w-3.5 h-3.5 fill-amber-300" />
                      {reviewSummary.averageRating} ({reviewSummary.count})
                    </span>
                  </>
                )}
              </div>
              <h1 className="text-2xl sm:text-4xl lg:text-[2.65rem] font-bold leading-tight headline-balance drop-shadow-xs">
                {translation?.translatedTitle || (lang === 'bn' ? place.nameBn : place.nameEn)}
              </h1>
              <p className="text-xs sm:text-sm text-stone-200 mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span>{lang === 'bn' ? place.nameEn : place.nameBn}</span>
                {place.exactLocationBn && (
                  <>
                    <span className="opacity-60">•</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#E8CF92]" />
                      {lang === 'bn' ? place.exactLocationBn : place.exactLocationEn || place.exactLocationBn}
                    </span>
                  </>
                )}
              </p>
            </div>
          </div>
        </figure>

        {/* 2. CALM ACTION & KEY-FACTS BAR (Zero Clutter, Hairline Dividers) */}
        <div className="mt-5 pb-6 border-b border-stone-200 dark:border-stone-800 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          {/* 4 Scannable Essential Facts */}
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-3 text-sm flex-1">
            <div>
              <dt className="text-[11px] uppercase tracking-wider text-stone-500">{lang === 'bn' ? 'প্রতিষ্ঠাকাল' : 'Established'}</dt>
              <dd className="font-semibold text-stone-900 dark:text-stone-100 mt-0.5">
                {lang === 'bn' ? place.establishedPeriodBn || 'প্রাচীন' : place.establishedPeriodEn || place.establishedPeriodBn || 'Historic'}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-wider text-stone-500">{lang === 'bn' ? 'জেলা' : 'District'}</dt>
              <dd className="font-semibold mt-0.5">
                {district ? (
                  <button
                    type="button"
                    onClick={() => navigate(`/districts/${district.slug}`)}
                    className="text-[#14532D] dark:text-[#D4AF6A] hover:underline cursor-pointer"
                  >
                    {lang === 'bn' ? `${district.nameBn} জেলা` : district.nameEn}
                  </button>
                ) : (
                  '—'
                )}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-wider text-stone-500">{lang === 'bn' ? 'ভ্রমণের সেরা সময়' : 'Best Season'}</dt>
              <dd className="font-semibold text-stone-900 dark:text-stone-100 mt-0.5">
                {lang === 'bn'
                  ? travel?.bestTimeToVisitBn?.split('(')[0] || 'নভেম্বর–ফেব্রুয়ারি'
                  : travel?.bestTimeToVisitEn?.split('(')[0] || 'Nov – Feb'}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-wider text-stone-500">{lang === 'bn' ? 'সংরক্ষণ মর্যাদা' : 'Status'}</dt>
              <dd className="font-semibold text-stone-900 dark:text-stone-100 mt-0.5 line-clamp-1">
                {lang === 'bn'
                  ? place.preservationStatusBn || 'সংরক্ষিত ঐতিহ্য'
                  : place.preservationStatusEn || 'Protected Heritage'}
              </dd>
            </div>
          </dl>

          {/* Clean Primary Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate(`/travel/planner?add=${place.slug}`)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-lg bg-[#14532D] hover:bg-[#0F3F22] text-white cursor-pointer transition-colors"
            >
              <Plane className="w-3.5 h-3.5" />
              {lang === 'bn' ? 'ট্রিপ প্ল্যানারে যোগ করুন' : 'Add to Trip'}
            </button>
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold rounded-lg border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800"
            >
              <Navigation className="w-3.5 h-3.5 text-[#14532D] dark:text-[#D4AF6A]" />
              {lang === 'bn' ? 'ম্যাপে দেখুন' : 'Directions'}
            </a>
            <button
              type="button"
              onClick={() =>
                toggleBookmark({
                  entityType: 'place',
                  entityId: place.id,
                  entitySlug: place.slug,
                  entityTitleBn: place.nameBn,
                  entityTitleEn: place.nameEn,
                })
              }
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold rounded-lg border cursor-pointer transition-colors ${
                saved
                  ? 'bg-[#C59B48] text-[#0D1A12] border-[#C59B48]'
                  : 'border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              {saved ? t(lang, 'saved') : t(lang, 'saveBookmark')}
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium rounded-lg border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
              title={lang === 'bn' ? 'লিঙ্ক কপি করুন' : 'Copy link'}
            >
              <Share2 className="w-3.5 h-3.5" />
              {shareCopied ? (lang === 'bn' ? 'কপি হয়েছে' : 'Copied') : ''}
            </button>
          </div>
        </div>
      </div>

      {/* 3. SMART 4-TAB EDITORIAL NAVIGATION (Replaces 11 Cluttered Stacked Sections) */}
      <div className="sticky top-16 z-30 bg-[#FAF8F4]/95 dark:bg-[#101614]/95 backdrop-blur-md border-b border-stone-200 dark:border-stone-800 mt-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-1 overflow-x-auto no-scrollbar">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-3.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'border-[#14532D] text-[#14532D] dark:border-[#D4AF6A] dark:text-[#D4AF6A]'
                    : 'border-transparent text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                {lang === 'bn' ? tab.bn : tab.en}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. MAIN CLEAN TWO-COLUMN READING LAYOUT */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <TranslationUnavailableBanner lang={lang} visible={showFallback} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* LEFT PRIMARY READING & INTERACTION COLUMN (8 cols) */}
          <div className="lg:col-span-8 space-y-10">
            {/* TAB 1: STORY, HISTORY, TIMELINE & ARCHITECTURE */}
            {activeTab === 'story' && (
              <>
                {/* Crisp Lead Summary */}
                <section className="space-y-5 max-w-prose">
                  <p className="text-base sm:text-lg text-stone-800 dark:text-stone-200 leading-relaxed font-medium">
                    {translation?.translatedSummary || (lang === 'bn' ? place.summaryBn : place.summaryEn || place.summaryBn)}
                  </p>

                  {place.nameOriginBn && (
                    <div className="p-5 rounded-xl bg-[#F3EFE6] dark:bg-[#17201C] border border-stone-200 dark:border-stone-800">
                      <h2 className="text-xs uppercase tracking-wider font-bold text-[#A17A2F] mb-1.5">
                        {lang === 'bn' ? 'নামকরণের ইতিহাস' : 'Origin of Name'}
                      </h2>
                      <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                        {lang === 'bn' ? place.nameOriginBn : place.nameOriginEn || place.nameOriginBn}
                      </p>
                    </div>
                  )}
                </section>

                {/* Clean Historical Narrative Chapters (Summary + Complete History) */}
                <section className="pt-8 border-t border-stone-200 dark:border-stone-800 space-y-7 max-w-prose">
                  <h2 className="text-xl sm:text-2xl font-bold">
                    {lang === 'bn' ? 'পূর্ণাঙ্গ ঐতিহাসিক বিবরণ ও পটভূমি' : 'Complete Historical Narrative'}
                  </h2>

                  {visibleChapters.length > 0 ? (
                    <div className="space-y-7">
                      {visibleChapters.map((ch, idx) => {
                        const styleVariant = ch.sectionStyle || 'editorial';
                        const wrapperClass =
                          styleVariant === 'highlight_card'
                            ? 'p-5 sm:p-6 rounded-2xl bg-[#F3EFE6] dark:bg-[#17201C] border border-[#C59B48]/40 space-y-2.5'
                            : styleVariant === 'timeline_note'
                              ? 'ps-5 border-s-4 border-[#14532D] dark:border-[#D4AF6A] py-1 space-y-2'
                              : styleVariant === 'fact_grid'
                                ? 'p-5 rounded-2xl bg-white dark:bg-[#171F1C] border border-stone-200 dark:border-stone-800 shadow-2xs space-y-3'
                                : styleVariant === 'custom_html'
                                  ? 'space-y-3'
                                  : 'space-y-2';
                        const plainText = lang === 'bn' ? ch.contentBn : ch.contentEn || ch.contentBn;
                        const safeHtml = ch.htmlContent ? sanitizeAdminHtml(ch.htmlContent) : '';

                        return (
                          <article key={ch.id || `${ch.key}-${idx}`} className={wrapperClass}>
                            {(ch.titleBn || ch.titleEn) && (
                              <h3 className="text-base sm:text-lg font-bold text-stone-900 dark:text-stone-100 flex items-baseline gap-2.5">
                                <span className="font-mono-num text-xs text-[#A17A2F]">
                                  {String(idx + 1).padStart(2, '0')}
                                </span>
                                <span>{lang === 'bn' ? ch.titleBn : ch.titleEn || ch.titleBn}</span>
                              </h3>
                            )}
                            {plainText && (
                              <p className="text-sm sm:text-[15px] text-stone-700 dark:text-stone-300 leading-relaxed whitespace-pre-line">
                                {plainText}
                              </p>
                            )}
                            {safeHtml && (
                              <div
                                className="admin-rich-html text-sm sm:text-[15px] text-stone-700 dark:text-stone-300 leading-relaxed space-y-3 [&_h2]:text-lg [&_h2]:font-bold [&_h3]:text-base [&_h3]:font-bold [&_h4]:text-sm [&_h4]:font-bold [&_ul]:list-disc [&_ul]:ps-5 [&_ol]:list-decimal [&_ol]:ps-5 [&_table]:w-full [&_table]:border-collapse [&_th]:text-start [&_th]:p-2 [&_th]:border [&_th]:border-stone-200 [&_th]:dark:border-stone-700 [&_td]:p-2 [&_td]:border [&_td]:border-stone-200 [&_td]:dark:border-stone-700 [&_blockquote]:border-s-4 [&_blockquote]:border-[#C59B48] [&_blockquote]:ps-4 [&_blockquote]:italic [&_img]:rounded-xl [&_img]:max-w-full [&_img]:h-auto [&_a]:text-[#14532D] [&_a]:dark:text-[#D4AF6A] [&_a]:underline"
                                dangerouslySetInnerHTML={{ __html: safeHtml }}
                              />
                            )}
                          </article>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="space-y-6 text-sm sm:text-[15px] text-stone-700 dark:text-stone-300 leading-relaxed">
                      {place.historicalBackgroundBn && (
                        <article className="space-y-1.5">
                          <h3 className="text-base sm:text-lg font-bold text-stone-900 dark:text-stone-100 flex items-baseline gap-2">
                            <span className="font-mono-num text-xs text-[#A17A2F]">01</span>
                            <span>{lang === 'bn' ? 'প্রতিষ্ঠা ও ঐতিহাসিক পটভূমি' : 'Founding & Historical Background'}</span>
                          </h3>
                          <p>{place.historicalBackgroundBn}</p>
                        </article>
                      )}
                      {place.purposeBn && (
                        <article className="space-y-1.5">
                          <h3 className="text-base sm:text-lg font-bold text-stone-900 dark:text-stone-100 flex items-baseline gap-2">
                            <span className="font-mono-num text-xs text-[#A17A2F]">02</span>
                            <span>{lang === 'bn' ? 'নির্মাণের উদ্দেশ্য ও ঐতিহাসিক ব্যবহার' : 'Historical Purpose & Role'}</span>
                          </h3>
                          <p>{place.purposeBn}</p>
                        </article>
                      )}
                      {place.historicalImportanceBn && (
                        <article className="space-y-1.5">
                          <h3 className="text-base sm:text-lg font-bold text-stone-900 dark:text-stone-100 flex items-baseline gap-2">
                            <span className="font-mono-num text-xs text-[#A17A2F]">03</span>
                            <span>{lang === 'bn' ? 'ঐতিহাসিক ও জাতীয় গুরুত্ব' : 'Historical & National Significance'}</span>
                          </h3>
                          <p>{place.historicalImportanceBn}</p>
                        </article>
                      )}
                      {place.currentConditionBn && (
                        <article className="space-y-1.5">
                          <h3 className="text-base sm:text-lg font-bold text-stone-900 dark:text-stone-100 flex items-baseline gap-2">
                            <span className="font-mono-num text-xs text-[#A17A2F]">04</span>
                            <span>{lang === 'bn' ? 'বর্তমান অবস্থা ও সংরক্ষণ' : 'Present Condition & Preservation'}</span>
                          </h3>
                          <p>{place.currentConditionBn}</p>
                        </article>
                      )}
                    </div>
                  )}

                  {visibleChapters.length > 0 && (place.historicalImportanceBn || place.currentConditionBn) && (
                    <div className="pt-5 border-t border-stone-100 dark:border-stone-800 space-y-4 text-sm sm:text-[15px] text-stone-700 dark:text-stone-300 leading-relaxed">
                      {place.historicalImportanceBn && (
                        <div>
                          <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 mb-1">
                            {lang === 'bn' ? 'ঐতিহাসিক ও সাংস্কৃতিক তাৎপর্য' : 'Historical & Cultural Significance'}
                          </h3>
                          <p>{place.historicalImportanceBn}</p>
                        </div>
                      )}
                      {place.currentConditionBn && (
                        <div>
                          <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 mb-1">
                            {lang === 'bn' ? 'বর্তমান সংরক্ষণ অবস্থা' : 'Current Preservation Status'}
                          </h3>
                          <p>{place.currentConditionBn}</p>
                        </div>
                      )}
                    </div>
                  )}
                </section>

                {/* Clean Chronological Milestones (Simple Scannable Timeline) */}
                {timelineEvents.length > 0 && (
                  <section className="pt-8 border-t border-stone-200 dark:border-stone-800">
                    <div className="mb-5">
                      <h2 className="text-xl sm:text-2xl font-bold">
                        {lang === 'bn' ? 'সময়ের পালাবদলে ইতিহাস' : 'Historical Timeline'}
                      </h2>
                      <p className="text-xs text-stone-500 mt-1">
                        {lang === 'bn' ? 'বিস্তারিত পড়তে যেকোনো ধাপে ক্লিক করুন' : 'Click any milestone to expand details'}
                      </p>
                    </div>
                    <ol className="relative border-s border-stone-300 dark:border-stone-700 ms-2.5 space-y-4">
                      {timelineEvents.map((ev) => {
                        const expanded = expandedTimelineId === ev.id;
                        return (
                          <li key={ev.id} className="ps-6 relative">
                            <span
                              className={`w-3 h-3 rounded-full absolute -start-[6.5px] top-2 border-2 border-[#FAF8F4] dark:border-[#101614] ${
                                ev.isMajorMilestone ? 'bg-[#991B1B]' : 'bg-[#14532D]'
                              }`}
                            />
                            <button
                              type="button"
                              onClick={() => setExpandedTimelineId(expanded ? null : ev.id)}
                              className="w-full text-start p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] hover:border-[#14532D]/60 transition-colors cursor-pointer"
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div>
                                  <div className="text-xs font-mono-num font-bold text-[#991B1B] dark:text-[#E2C27D]">
                                    {ev.yearLabel}
                                    {ev.periodLabelBn && (
                                      <span className="font-normal text-stone-500 ms-2">
                                        · {lang === 'bn' ? ev.periodLabelBn : ev.periodLabelEn || ev.periodLabelBn}
                                      </span>
                                    )}
                                  </div>
                                  <h3 className="text-sm sm:text-base font-bold text-stone-900 dark:text-stone-100 mt-1">
                                    {lang === 'bn' ? ev.titleBn : ev.titleEn || ev.titleBn}
                                  </h3>
                                </div>
                                {expanded ? (
                                  <ChevronUp className="w-4 h-4 text-stone-400 shrink-0 mt-1" />
                                ) : (
                                  <ChevronDown className="w-4 h-4 text-stone-400 shrink-0 mt-1" />
                                )}
                              </div>
                              <p className={`text-xs sm:text-sm text-stone-600 dark:text-stone-300 mt-2 leading-relaxed ${expanded ? '' : 'line-clamp-2'}`}>
                                {lang === 'bn' ? ev.descriptionBn : ev.descriptionEn || ev.descriptionBn}
                              </p>
                              {expanded && (ev.relatedPersonalities || ev.sourceReference) && (
                                <div className="mt-3 pt-3 border-t border-stone-100 dark:border-stone-800 text-xs text-stone-500 space-y-1">
                                  {ev.relatedPersonalities && (
                                    <div>
                                      <strong className="text-stone-700 dark:text-stone-300">
                                        {lang === 'bn' ? 'সংশ্লিষ্ট ব্যক্তিত্ব:' : 'Key Figures:'}
                                      </strong>{' '}
                                      {ev.relatedPersonalities}
                                    </div>
                                  )}
                                  {ev.sourceReference && (
                                    <div>
                                      <strong className="text-stone-700 dark:text-stone-300">
                                        {lang === 'bn' ? 'তথ্যসূত্র:' : 'Source:'}
                                      </strong>{' '}
                                      {ev.sourceReference}
                                    </div>
                                  )}
                                </div>
                              )}
                            </button>
                          </li>
                        );
                      })}
                    </ol>
                  </section>
                )}

                {/* Concise Architecture & Heritage Details */}
                {(arch || place.architecturalDetailsBn) && (
                  <section className="pt-8 border-t border-stone-200 dark:border-stone-800 space-y-4">
                    <h2 className="text-xl sm:text-2xl font-bold">
                      {lang === 'bn' ? 'স্থাপত্যশৈলী ও সাংস্কৃতিক বৈশিষ্ট্য' : 'Architecture & Cultural Heritage'}
                    </h2>
                    {arch ? (
                      <dl className="divide-y divide-stone-200 dark:divide-stone-800 border-y border-stone-200 dark:border-stone-800 text-sm">
                        {arch.styleBn && (
                          <div className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2">
                            <dt className="sm:col-span-4 font-semibold text-stone-500">{lang === 'bn' ? 'স্থাপত্যরীতি' : 'Architectural Style'}</dt>
                            <dd className="sm:col-span-8 text-stone-800 dark:text-stone-200">{lang === 'bn' ? arch.styleBn : arch.styleEn || arch.styleBn}</dd>
                          </div>
                        )}
                        {arch.materialsBn && (
                          <div className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2">
                            <dt className="sm:col-span-4 font-semibold text-stone-500">{lang === 'bn' ? 'নির্মাণ উপকরণ' : 'Materials'}</dt>
                            <dd className="sm:col-span-8 text-stone-800 dark:text-stone-200">{lang === 'bn' ? arch.materialsBn : arch.materialsEn || arch.materialsBn}</dd>
                          </div>
                        )}
                        {arch.designElementsBn && (
                          <div className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2">
                            <dt className="sm:col-span-4 font-semibold text-stone-500">{lang === 'bn' ? 'বিশেষ নকশা ও কারুকাজ' : 'Key Design Elements'}</dt>
                            <dd className="sm:col-span-8 text-stone-800 dark:text-stone-200">{lang === 'bn' ? arch.designElementsBn : arch.designElementsEn || arch.designElementsBn}</dd>
                          </div>
                        )}
                        {arch.culturalTraditionsBn && (
                          <div className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2">
                            <dt className="sm:col-span-4 font-semibold text-stone-500">{lang === 'bn' ? 'স্থানীয় ঐতিহ্য ও উৎসব' : 'Local Traditions'}</dt>
                            <dd className="sm:col-span-8 text-stone-800 dark:text-stone-200">{lang === 'bn' ? arch.culturalTraditionsBn : arch.culturalTraditionsEn || arch.culturalTraditionsBn}</dd>
                          </div>
                        )}
                      </dl>
                    ) : (
                      <p className="text-sm sm:text-[15px] text-stone-700 dark:text-stone-300 leading-relaxed max-w-prose">
                        {place.architecturalDetailsBn}
                      </p>
                    )}
                  </section>
                )}
              </>
            )}

            {/* TAB 2: GALLERY & THEN VS NOW */}
            {activeTab === 'gallery' && (
              <div className="space-y-10">
                <section>
                  <h2 className="text-xl sm:text-2xl font-bold mb-4">
                    {lang === 'bn' ? 'আলোকচিত্র গ্যালারি' : 'Photo Gallery'}
                  </h2>
                  {galleryItems.length === 0 ? (
                    <p className="text-sm text-stone-500">
                      {lang === 'bn' ? 'এই স্থানের অতিরিক্ত আলোকচিত্র শীঘ্রই যুক্ত হবে।' : 'Additional photographs will be added soon.'}
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {galleryItems.map((img, i) => (
                        <figure
                          key={img.url + i}
                          onClick={() => setLightboxIdx(i)}
                          className="cursor-pointer group rounded-xl overflow-hidden border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C]"
                        >
                          <MediaImage
                            src={img.url}
                            alt={lang === 'bn' ? img.captionBn : img.captionEn || img.captionBn}
                            aspectClass="aspect-[16/10]"
                            className="group-hover:[&_img]:scale-[1.03]"
                          />
                          <figcaption className="p-3.5 text-xs text-stone-600 dark:text-stone-400">
                            <div className="font-semibold text-stone-900 dark:text-stone-100">
                              {lang === 'bn' ? img.captionBn : img.captionEn || img.captionBn}
                            </div>
                            {img.credit && <div className="text-[11px] text-stone-500 mt-0.5">{img.credit}</div>}
                          </figcaption>
                        </figure>
                      ))}
                    </div>
                  )}
                </section>

                {/* Honest Then vs Now Comparison */}
                {thenNow && (
                  <section className="pt-8 border-t border-stone-200 dark:border-stone-800 space-y-4">
                    <h2 className="text-xl sm:text-2xl font-bold">
                      {lang === 'bn' ? 'তখন এবং এখন — সংরক্ষণের বিবর্তন' : 'Then vs Now — Historical Evolution'}
                    </h2>

                    {thenNow.hasOriginalArchivePhoto && thenNow.oldImageUrl && thenNow.currentImageUrl ? (
                      <div className="rounded-xl overflow-hidden border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C]">
                        <div className="relative aspect-[16/9] select-none overflow-hidden bg-stone-900">
                          <img
                            src={thenNow.currentImageUrl}
                            alt={lang === 'bn' ? 'বর্তমান দৃশ্য' : 'Current view'}
                            className="w-full h-full object-cover"
                          />
                          <div
                            className="absolute inset-0 overflow-hidden"
                            style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
                          >
                            <img
                              src={thenNow.oldImageUrl}
                              alt={lang === 'bn' ? 'ঐতিহাসিক আর্কাইভ দৃশ্য' : 'Archival view'}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="absolute inset-y-0 w-0.5 bg-white shadow-md pointer-events-none" style={{ left: `${sliderPos}%` }} />
                        </div>
                        <div className="p-4 flex items-center gap-3">
                          <SlidersHorizontal className="w-4 h-4 text-stone-500 shrink-0" />
                          <input
                            type="range"
                            min={5}
                            max={95}
                            value={sliderPos}
                            onChange={(e) => setSliderPos(Number(e.target.value))}
                            className="w-full accent-[#14532D] cursor-pointer"
                            aria-label="Compare historical and current photographs"
                          />
                        </div>
                      </div>
                    ) : null}

                    {thenNow.changesOverTimeBn && (
                      <div className="p-5 rounded-xl bg-[#F3EFE6] dark:bg-[#17201C] border border-stone-200 dark:border-stone-800 space-y-2 max-w-prose">
                        <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                          {lang === 'bn' ? thenNow.changesOverTimeBn : thenNow.changesOverTimeEn || thenNow.changesOverTimeBn}
                        </p>
                        {!thenNow.hasOriginalArchivePhoto && (
                          <p className="text-xs text-stone-500">
                            {lang === 'bn'
                              ? 'নোট: মূল ঐতিহাসিক আর্কাইভ ছবি সংরক্ষণাগার থেকে যাচাই হলেই কেবল তুলনামূলক স্লাইডার যুক্ত করা হয়।'
                              : 'Note: Side-by-side sliders are only shown when an authenticated archival photograph is verified.'}
                          </p>
                        )}
                      </div>
                    )}
                  </section>
                )}
              </div>
            )}

            {/* TAB 3: TRAVEL GUIDE, MAP & NEARBY DESTINATIONS */}
            {activeTab === 'travel' && (
              <div className="space-y-10">
                <section className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-xl sm:text-2xl font-bold">
                      {lang === 'bn' ? 'ভ্রমণ ও যাতায়াত নির্দেশিকা' : 'Visitor & Travel Guide'}
                    </h2>
                    {travel?.lastVerifiedDate && (
                      <span className="text-xs text-stone-500 font-mono-num">
                        {lang === 'bn' ? `সর্বশেষ যাচাই: ${travel.lastVerifiedDate}` : `Verified: ${travel.lastVerifiedDate}`}
                      </span>
                    )}
                  </div>

                  {travel ? (
                    <dl className="divide-y divide-stone-200 dark:divide-stone-800 border-y border-stone-200 dark:border-stone-800 text-sm">
                      {travel.howToReachBn && (
                        <div className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-2">
                          <dt className="sm:col-span-4 font-semibold text-stone-600 dark:text-stone-400">{lang === 'bn' ? 'কীভাবে যাবেন' : 'How to Reach'}</dt>
                          <dd className="sm:col-span-8 text-stone-800 dark:text-stone-200 leading-relaxed">
                            {lang === 'bn' ? travel.howToReachBn : travel.howToReachEn || travel.howToReachBn}
                            {(travel.approxDistance || travel.approxDuration) && (
                              <div className="text-xs text-stone-500 mt-1">
                                {[travel.approxDistance, travel.approxDuration].filter(Boolean).join(' · ')}
                              </div>
                            )}
                          </dd>
                        </div>
                      )}
                      {travel.openingHoursBn && (
                        <div className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-2">
                          <dt className="sm:col-span-4 font-semibold text-stone-600 dark:text-stone-400">{lang === 'bn' ? 'সময়সূচি ও সাপ্তাহিক ছুটি' : 'Opening Hours'}</dt>
                          <dd className="sm:col-span-8 text-stone-800 dark:text-stone-200">
                            {lang === 'bn' ? travel.openingHoursBn : travel.openingHoursEn || travel.openingHoursBn}
                          </dd>
                        </div>
                      )}
                      {travel.entranceFeeBn && (
                        <div className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-2">
                          <dt className="sm:col-span-4 font-semibold text-stone-600 dark:text-stone-400">{lang === 'bn' ? 'প্রবেশ টিকিট ও অনুমতি' : 'Entry & Permits'}</dt>
                          <dd className="sm:col-span-8 text-stone-800 dark:text-stone-200">
                            {lang === 'bn' ? travel.entranceFeeBn : travel.entranceFeeEn || travel.entranceFeeBn}
                          </dd>
                        </div>
                      )}
                      {travel.bestTimeToVisitBn && (
                        <div className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-2">
                          <dt className="sm:col-span-4 font-semibold text-stone-600 dark:text-stone-400">{lang === 'bn' ? 'সেরা সময়' : 'Best Time to Visit'}</dt>
                          <dd className="sm:col-span-8 text-stone-800 dark:text-stone-200">
                            {lang === 'bn' ? travel.bestTimeToVisitBn : travel.bestTimeToVisitEn || travel.bestTimeToVisitBn}
                          </dd>
                        </div>
                      )}
                      {travel.localFoodRecsBn && (
                        <div className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-2">
                          <dt className="sm:col-span-4 font-semibold text-stone-600 dark:text-stone-400">{lang === 'bn' ? 'স্থানীয় ঐতিহ্যবাহী খাবার' : 'Local Food to Try'}</dt>
                          <dd className="sm:col-span-8 text-stone-800 dark:text-stone-200">
                            {lang === 'bn' ? travel.localFoodRecsBn : travel.localFoodRecsEn || travel.localFoodRecsBn}
                          </dd>
                        </div>
                      )}
                      {(travel.visitorGuidelinesBn || travel.safetyGuidelinesBn) && (
                        <div className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-2">
                          <dt className="sm:col-span-4 font-semibold text-stone-600 dark:text-stone-400">{lang === 'bn' ? 'ভ্রমণ সতর্কতা ও শিষ্টাচার' : 'Visitor Guidelines'}</dt>
                          <dd className="sm:col-span-8 text-stone-800 dark:text-stone-200">
                            {lang === 'bn'
                              ? travel.visitorGuidelinesBn || travel.safetyGuidelinesBn
                              : travel.visitorGuidelinesEn || travel.safetyGuidelinesEn || travel.visitorGuidelinesBn}
                          </dd>
                        </div>
                      )}
                    </dl>
                  ) : (
                    <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed max-w-prose">
                      {place.visitingInfoBn || place.currentConditionBn}
                    </p>
                  )}
                </section>

                {/* Interactive Map & Nearby Google Maps Utilities */}
                <section className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-xl font-bold">{lang === 'bn' ? 'অবস্থান ও মানচিত্র' : 'Location & Interactive Map'}</h2>
                    <a
                      href={googleMapsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-semibold text-[#14532D] dark:text-[#D4AF6A] inline-flex items-center gap-1 hover:underline"
                    >
                      {lang === 'bn' ? 'Google Maps-এ খুলুন' : 'Open in Google Maps'}
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>

                  <BangladeshMap
                    places={[place, ...nearbyPlaces.slice(0, 5)]}
                    lang={lang}
                    center={[place.latitude, place.longitude]}
                    zoom={12}
                    heightClass="h-[340px]"
                    showControls={false}
                    onSelectPlace={(s) => navigate(`/places/${s}`)}
                  />

                  <div className="flex flex-wrap gap-2 text-xs pt-1">
                    {[
                      { q: 'hotels', bn: 'নিকটস্থ হোটেল', en: 'Nearby Hotels' },
                      { q: 'restaurants', bn: 'রেস্তোরাঁ', en: 'Restaurants' },
                      { q: 'hospital', bn: 'হাসপাতাল', en: 'Hospitals' },
                      { q: 'ATM', bn: 'এটিএম', en: 'ATMs' },
                    ].map((item) => (
                      <a
                        key={item.q}
                        href={`https://www.google.com/maps/search/${item.q}/@${place.latitude},${place.longitude},14z`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-stone-200 dark:border-stone-700 hover:border-[#14532D] bg-white dark:bg-[#171F1C]"
                      >
                        <span>{lang === 'bn' ? item.bn : item.en}</span>
                        <ExternalLink className="w-3 h-3 text-stone-400" />
                      </a>
                    ))}
                  </div>
                </section>

                {/* Nearby Verified Destinations */}
                {nearbyPlaces.length > 0 && (
                  <section className="pt-6 border-t border-stone-200 dark:border-stone-800">
                    <h2 className="text-xl font-bold mb-4">
                      {lang === 'bn' ? 'নিকটবর্তী ঐতিহাসিক ও দর্শনীয় স্থান' : 'Nearby Heritage Destinations'}
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {nearbyPlaces.slice(0, 4).map((np) => (
                        <article
                          key={np.id}
                          onClick={() => navigate(`/places/${np.slug}`)}
                          className="cursor-pointer group flex gap-3.5 p-3.5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] hover:border-[#14532D] transition-colors"
                        >
                          <div className="w-24 h-20 shrink-0 rounded-lg overflow-hidden">
                            <MediaImage src={np.coverImage} alt={np.nameBn} aspectClass="w-full h-full" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-[11px] font-mono-num text-[#14532D] dark:text-[#D4AF6A] font-medium">
                              ~{np.distanceKm} km · {getCategoryLabel(np.category, lang)}
                            </div>
                            <h3 className="font-bold text-sm mt-0.5 truncate group-hover:text-[#14532D] dark:group-hover:text-[#D4AF6A]">
                              {lang === 'bn' ? np.nameBn : np.nameEn}
                            </h3>
                            <p className="text-xs text-stone-500 line-clamp-2 mt-1">
                              {lang === 'bn' ? np.summaryBn : np.summaryEn}
                            </p>
                          </div>
                        </article>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            )}

            {/* TAB 4: MODERATED REVIEWS & VERIFIED SOURCES */}
            {activeTab === 'reviews' && (
              <div className="space-y-10">
                <section className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-xl sm:text-2xl font-bold">
                      {lang === 'bn' ? 'ভ্রমণকারীদের অভিজ্ঞতা ও পরামর্শ' : 'Visitor Reviews & Practical Tips'}
                    </h2>
                    {reviewSummary.averageRating && (
                      <div className="inline-flex items-center gap-1.5 text-sm font-bold text-amber-600 dark:text-amber-400">
                        <Star className="w-4 h-4 fill-current" />
                        {reviewSummary.averageRating} / 5 ({reviewSummary.count})
                      </div>
                    )}
                  </div>

                  {reviews.length === 0 ? (
                    <p className="text-sm text-stone-500">
                      {lang === 'bn'
                        ? 'এখনো কোনো ভ্রমণ রিভিউ যুক্ত হয়নি। আপনি প্রথম অভিজ্ঞতা শেয়ার করতে পারেন।'
                        : 'No visitor reviews yet. Share the first travel tip for future visitors.'}
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {reviews.map((rev) => (
                        <article
                          key={rev.id}
                          className="p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div>
                              <div className="font-bold text-sm">{rev.title}</div>
                              <div className="text-xs text-stone-500">
                                {rev.authorName} {rev.visitDate ? `· ${rev.visitDate}` : ''}
                              </div>
                            </div>
                            <div className="flex items-center gap-0.5 text-amber-500">
                              {Array.from({ length: rev.rating }).map((_, idx) => (
                                <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                              ))}
                            </div>
                          </div>
                          <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed">{rev.comment}</p>
                          {rev.travelTips && (
                            <p className="text-xs text-[#14532D] dark:text-[#D4AF6A] pt-1">
                              <strong>{lang === 'bn' ? 'ভ্রমণ টিপস:' : 'Tip:'}</strong> {rev.travelTips}
                            </p>
                          )}
                          <div className="pt-2 flex justify-end">
                            <button
                              type="button"
                              disabled={reportedIds.has(rev.id)}
                              onClick={() => handleReportReview(rev.id)}
                              className="inline-flex items-center gap-1 text-[11px] text-stone-400 hover:text-stone-600 cursor-pointer disabled:opacity-50"
                            >
                              <Flag className="w-3 h-3" />
                              {reportedIds.has(rev.id)
                                ? lang === 'bn'
                                  ? 'রিপোর্ট হয়েছে'
                                  : 'Reported'
                                : lang === 'bn'
                                ? 'রিপোর্ট করুন'
                                : 'Report'}
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}

                  {/* Clean Review Submission Form */}
                  <form
                    onSubmit={handleReviewSubmit}
                    className="p-5 sm:p-6 rounded-xl border border-stone-200 dark:border-stone-800 bg-[#F7F4EE] dark:bg-[#151D1A] space-y-4"
                  >
                    <h3 className="text-sm font-bold">
                      {lang === 'bn' ? 'আপনার ভ্রমণ অভিজ্ঞতা লিখুন' : 'Share Your Visit Experience'}
                    </h3>
                    {reviewNotice && (
                      <div className="p-3 rounded-lg bg-white dark:bg-[#1B2621] border border-[#14532D]/30 text-xs text-[#14532D] dark:text-[#D4AF6A]">
                        {reviewNotice}
                      </div>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs text-stone-600 dark:text-stone-400 mb-1">
                          {lang === 'bn' ? 'রেটিং' : 'Rating'}
                        </label>
                        <select
                          value={reviewForm.rating}
                          onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                          className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#171F1C]"
                        >
                          {[5, 4, 3, 2, 1].map((n) => (
                            <option key={n} value={n}>
                              {'★'.repeat(n)} ({n}/5)
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs text-stone-600 dark:text-stone-400 mb-1">
                          {lang === 'bn' ? 'ভ্রমণের সময় (ঐচ্ছিক)' : 'Visit Month (Optional)'}
                        </label>
                        <input
                          type="text"
                          value={reviewForm.visitDate}
                          onChange={(e) => setReviewForm({ ...reviewForm, visitDate: e.target.value })}
                          placeholder={lang === 'bn' ? 'যেমন: জানুয়ারি ২০২৬' : 'e.g. Jan 2026'}
                          className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#171F1C]"
                        />
                      </div>
                    </div>
                    <input
                      type="text"
                      required
                      minLength={3}
                      value={reviewForm.title}
                      onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
                      placeholder={lang === 'bn' ? 'শিরোনাম (যেমন: সকালের আলোয় অসাধারণ অভিজ্ঞতা)' : 'Review title'}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#171F1C]"
                    />
                    <textarea
                      required
                      minLength={15}
                      rows={3}
                      value={reviewForm.comment}
                      onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                      placeholder={lang === 'bn' ? 'আপনার অভিজ্ঞতা ও দর্শনীয় দিকগুলো লিখুন...' : 'Describe your visit experience...'}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#171F1C]"
                    />
                    <input
                      type="text"
                      value={reviewForm.travelTips}
                      onChange={(e) => setReviewForm({ ...reviewForm, travelTips: e.target.value })}
                      placeholder={lang === 'bn' ? 'ভ্রমণকারীদের জন্য টিপস (ঐচ্ছিক)' : 'Practical tip for travelers (optional)'}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#171F1C]"
                    />
                    <button
                      type="submit"
                      disabled={reviewSubmitting}
                      className="px-5 py-2.5 bg-[#14532D] hover:bg-[#0F3F22] text-white text-xs font-semibold rounded-lg cursor-pointer disabled:opacity-50"
                    >
                      {dbUser
                        ? reviewSubmitting
                          ? lang === 'bn'
                            ? 'জমা হচ্ছে...'
                            : 'Submitting...'
                          : lang === 'bn'
                          ? 'রিভিউ জমা দিন'
                          : 'Submit Review'
                        : lang === 'bn'
                        ? 'সাইন-ইন করে রিভিউ দিন'
                        : 'Sign in to Review'}
                    </button>
                  </form>
                </section>

                <SourcesSection sources={sources} lang={lang} onContribute={() => navigate('/contribute')} />
              </div>
            )}
          </div>

          {/* RIGHT CALM EDITORIAL SIDEBAR (4 cols) */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-32">
            <div className="p-6 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] space-y-4">
              <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-[#A17A2F] font-semibold">
                <Landmark className="w-3.5 h-3.5" />
                {lang === 'bn' ? 'একনজরে তথ্যছক' : 'At a Glance'}
              </div>
              <dl className="divide-y divide-stone-100 dark:divide-stone-800 text-xs sm:text-sm">
                {place.founderBn && (
                  <div className="py-2.5">
                    <dt className="text-stone-500 text-xs">{lang === 'bn' ? 'নির্মাতা / প্রতিষ্ঠাতা' : 'Founder / Builder'}</dt>
                    <dd className="font-semibold text-stone-900 dark:text-stone-100 mt-0.5">
                      {lang === 'bn' ? place.founderBn : place.founderEn || place.founderBn}
                    </dd>
                  </div>
                )}
                {place.purposeBn && (
                  <div className="py-2.5">
                    <dt className="text-stone-500 text-xs">{lang === 'bn' ? 'ঐতিহাসিক ভূমিকা' : 'Original Purpose'}</dt>
                    <dd className="font-medium text-stone-800 dark:text-stone-200 mt-0.5">{place.purposeBn}</dd>
                  </div>
                )}
                {division && (
                  <div className="py-2.5 flex justify-between gap-2">
                    <dt className="text-stone-500">{lang === 'bn' ? 'বিভাগ' : 'Division'}</dt>
                    <dd>
                      <button
                        type="button"
                        onClick={() => navigate(`/divisions/${division.slug}`)}
                        className="font-semibold text-[#14532D] dark:text-[#D4AF6A] hover:underline cursor-pointer"
                      >
                        {lang === 'bn' ? division.nameBn : division.nameEn}
                      </button>
                    </dd>
                  </div>
                )}
                <div className="py-2.5 flex justify-between gap-2">
                  <dt className="text-stone-500">{lang === 'bn' ? 'ভৌগোলিক স্থানাঙ্ক' : 'Coordinates'}</dt>
                  <dd className="font-mono-num text-xs">
                    {place.latitude.toFixed(4)}°N, {place.longitude.toFixed(4)}°E
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between gap-2 items-center">
                  <dt className="text-stone-500">{lang === 'bn' ? 'যাচাইকৃত তথ্য' : 'Verification'}</dt>
                  <dd className="inline-flex items-center gap-1 text-xs font-medium text-[#14532D] dark:text-[#D4AF6A]">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    {lang === 'bn' ? 'প্রামাণ্য' : 'Verified'}
                  </dd>
                </div>
              </dl>

              {district && (
                <button
                  type="button"
                  onClick={() => navigate(`/districts/${district.slug}`)}
                  className="w-full py-2.5 px-4 rounded-lg bg-[#F3EFE6] dark:bg-[#1C2622] hover:bg-[#EAE3D3] dark:hover:bg-[#23302B] text-xs font-semibold text-stone-900 dark:text-stone-100 inline-flex items-center justify-between cursor-pointer transition-colors"
                >
                  <span>
                    {lang === 'bn' ? `${district.nameBn} জেলার সম্পূর্ণ ইতিহাস` : `Explore ${district.nameEn} District`}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#14532D] dark:text-[#D4AF6A]" />
                </button>
              )}
            </div>

            {activeTab !== 'travel' && (
              <div className="p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-[#F7F4EE] dark:bg-[#141C19] space-y-2.5">
                <div className="text-xs font-bold text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#14532D] dark:text-[#D4AF6A]" />
                  {lang === 'bn' ? 'ভ্রমণ পরিকল্পনা করছেন?' : 'Planning a Visit?'}
                </div>
                <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                  {lang === 'bn'
                    ? 'যাতায়াত, সময়সূচি, ইন্টারেক্টিভ মানচিত্র এবং নিকটবর্তী দর্শনীয় স্থান দেখতে ভ্রমণ ট্যাবটি দেখুন।'
                    : 'Switch to the Travel & Map tab for directions, opening hours, interactive map, and nearby sites.'}
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('travel')}
                  className="text-xs font-semibold text-[#14532D] dark:text-[#D4AF6A] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  {lang === 'bn' ? 'ভ্রমণ নির্দেশিকা খুলুন →' : 'Open Travel Guide →'}
                </button>
              </div>
            )}
          </aside>
        </div>
      </div>

      {/* FULLSCREEN IMAGE LIGHTBOX */}
      {lightboxIdx !== null && galleryItems[lightboxIdx] && (
        <div
          className="fixed inset-0 z-50 bg-black/92 backdrop-blur-xs flex flex-col items-center justify-center p-4 sm:p-8"
          onClick={() => setLightboxIdx(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            className="absolute top-4 end-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            aria-label="Close photo viewer"
          >
            <X className="w-5 h-5" />
          </button>

          <div
            className="relative max-w-5xl w-full flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={galleryItems[lightboxIdx].url}
              alt={galleryItems[lightboxIdx].captionBn}
              className="max-h-[78vh] w-auto max-w-full rounded-xl object-contain shadow-2xl"
            />
            <div className="mt-4 text-center text-white">
              <p className="text-sm sm:text-base font-medium">
                {lang === 'bn'
                  ? galleryItems[lightboxIdx].captionBn
                  : galleryItems[lightboxIdx].captionEn || galleryItems[lightboxIdx].captionBn}
              </p>
              {galleryItems[lightboxIdx].credit && (
                <p className="text-xs text-stone-400 mt-1">{galleryItems[lightboxIdx].credit}</p>
              )}
            </div>

            {galleryItems.length > 1 && (
              <div className="mt-4 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setLightboxIdx((lightboxIdx - 1 + galleryItems.length) % galleryItems.length)}
                  className="p-2 rounded-full bg-white/15 hover:bg-white/25 text-white cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <span className="text-xs text-stone-300 font-mono-num">
                  {lightboxIdx + 1} / {galleryItems.length}
                </span>
                <button
                  type="button"
                  onClick={() => setLightboxIdx((lightboxIdx + 1) % galleryItems.length)}
                  className="p-2 rounded-full bg-white/15 hover:bg-white/25 text-white cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
