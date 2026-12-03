import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Bookmark, Calendar, Image as ImageIcon, Landmark, MapPin, Search, ShieldCheck, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  ApprovedTranslation,
  ArticleItem,
  DistrictItem,
  DivisionItem,
  HistoricalEventItem,
  HistoricalPeriodItem,
  HistoricalPlaceItem,
  LocalUnitItem,
  MediaAssetItem,
  PersonalityItem,
  SourceItem,
} from '../types/encyclopedia';
import { getCategoryLabel, getEpistemicLabel, resolveTranslationFallbackFlag, t } from '../lib/i18n';
import { fetchCachedJson, getCachedJsonSync, prefetchJson } from '../lib/apiCache';
import { Breadcrumbs, SourcesSection, TranslationUnavailableBanner } from '../components/SourcesSection';
import { MediaImage } from '../components/MediaImage';
import { BangladeshMap } from '../components/BangladeshMap';
import { PersonalityPortrait } from '../components/PersonalityPortrait';

// 1. NATIONAL HISTORICAL TIMELINE (11 ERAS)
export const TimelinePage: React.FC = () => {
  const { lang, navigate, setPageSeo } = useApp();
  const [periods, setPeriods] = useState<HistoricalPeriodItem[]>(() => getCachedJsonSync<HistoricalPeriodItem[]>('/api/timeline') || []);
  const [activeSlug, setActiveSlug] = useState<string>('all');
  const [loading, setLoading] = useState(() => !getCachedJsonSync('/api/timeline'));

  useEffect(() => {
    setPageSeo(lang === 'bn' ? 'বাংলাদেশের জাতীয় ইতিহাসের সময়রেখা' : 'National Historical Timeline of Bangladesh');
    const urlParams = new URLSearchParams(window.location.search);
    const initial = urlParams.get('period');
    if (initial) setActiveSlug(initial);

    fetchCachedJson<HistoricalPeriodItem[]>('/api/timeline', 300_000)
      .then(setPeriods)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [lang, setPageSeo]);

  const visiblePeriods = activeSlug === 'all' ? periods : periods.filter((p) => p.slug === activeSlug);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Breadcrumbs
        items={[
          { label: lang === 'bn' ? 'হোম' : 'Home', onClick: () => navigate('/') },
          { label: lang === 'bn' ? 'ঐতিহাসিক সময়রেখা' : 'Historical Timeline' },
        ]}
      />
      <header className="mb-8 max-w-3xl">
        <p className="text-xs uppercase tracking-widest text-[#991B1B] dark:text-[#E2877E] font-semibold mb-1.5">
          {lang === 'bn' ? 'খ্রিস্টপূর্ব ৪র্থ শতক – সমসাময়িক বাংলাদেশ' : '4th Century BCE – Contemporary Bangladesh'}
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold mb-3">{t(lang, 'timelineTitle')}</h1>
        <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
          {lang === 'bn'
            ? 'প্রাচীন বঙ্গ থেকে স্বাধীন বাংলাদেশ—প্রতিটি যুগের ভৌগোলিক সীমানা পরিবর্তন, প্রামাণ্য ঐতিহাসিক ঘটনা এবং গবেষণামূলক ব্যাখ্যার সুস্পষ্ট পার্থক্যসহ।'
            : 'Eleven chronological eras of Bengal and Bangladesh, clearly distinguishing documented historical facts from scholarly interpretations and oral traditions.'}
        </p>
      </header>

      {/* Era Filter Rail */}
      <div className="flex flex-wrap gap-1.5 mb-10 pb-4 border-b border-stone-200 dark:border-stone-800">
        <button
          type="button"
          onClick={() => setActiveSlug('all')}
          className={`px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer ${
            activeSlug === 'all' ? 'bg-[#14532D] text-white' : 'bg-stone-200/70 dark:bg-stone-800 text-stone-700 dark:text-stone-300'
          }`}
        >
          {lang === 'bn' ? 'সকল ১১টি যুগ' : 'All 11 Eras'}
        </button>
        {periods.map((p, idx) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setActiveSlug(p.slug)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer ${
              activeSlug === p.slug ? 'bg-[#14532D] text-white' : 'bg-stone-200/70 dark:bg-stone-800 text-stone-700 dark:text-stone-300'
            }`}
          >
            {String(idx + 1).padStart(2, '0')}. {lang === 'bn' ? p.nameBn.split('(')[0].trim() : p.nameEn.split('(')[0].trim()}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="h-64 animate-pulse bg-stone-200 dark:bg-stone-800 rounded-xl" />
      ) : (
        <div className="space-y-12">
          {visiblePeriods.map((period) => (
            <section
              key={period.id}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-10 border-b border-stone-200 dark:border-stone-800 last:border-0"
            >
              <div className="lg:col-span-4 space-y-3">
                <div className="font-mono-num text-xs font-semibold text-[#A17A2F]">
                  {String(period.sortOrder).padStart(2, '0')} · {lang === 'bn' ? period.yearRangeBn : period.yearRangeEn}
                </div>
                <h2 className="text-2xl font-bold text-stone-900 dark:text-stone-100">
                  {lang === 'bn' ? period.nameBn : period.nameEn}
                </h2>
                <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                  {lang === 'bn' ? period.summaryBn : period.summaryEn}
                </p>
                {period.territorialChangesBn && (
                  <div className="p-3.5 rounded-lg bg-[#F3EFE6] dark:bg-[#17201C] border border-stone-200 dark:border-stone-800 text-xs">
                    <div className="font-semibold text-stone-900 dark:text-stone-100 mb-1">
                      {lang === 'bn' ? 'ঐতিহাসিক ভূখণ্ড ও রাজধানী' : 'Territorial Changes & Capitals'}
                    </div>
                    <p className="text-stone-600 dark:text-stone-400">{period.territorialChangesBn}</p>
                    {period.keyCapitalsBn && (
                      <p className="mt-1.5 text-[#14532D] dark:text-[#D4AF6A] font-medium">
                        {lang === 'bn' ? 'প্রধান কেন্দ্র:' : 'Key Centers:'} {period.keyCapitalsBn}
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="lg:col-span-8 space-y-4">
                {(period.events || []).length === 0 ? (
                  <div className="p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] text-xs text-stone-500">
                    {lang === 'bn'
                      ? 'এই যুগের বিস্তারিত ঘটনাবলি জেলা ও ঐতিহাসিক স্থানসমূহের প্রোফাইলে সংযুক্ত রয়েছে।'
                      : 'Detailed events for this era are documented across linked district and monument entries.'}
                  </div>
                ) : (
                  (period.events || []).map((ev) => (
                    <article
                      key={ev.id}
                      className="p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500 mb-2">
                        <span className="font-mono-num font-semibold text-[#991B1B] dark:text-[#E2877E] inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {lang === 'bn' ? ev.eventDateLabelBn : ev.eventDateLabelEn}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[#14532D] dark:text-[#D4AF6A]">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          {getEpistemicLabel(ev.epistemicStatus, lang)}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-stone-900 dark:text-stone-100 mb-1.5">
                        {lang === 'bn' ? ev.titleBn : ev.titleEn}
                      </h3>
                      <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
                        {lang === 'bn' ? ev.summaryBn : ev.summaryEn}
                      </p>
                      {ev.district && (
                        <div className="mt-3 pt-3 border-t border-stone-100 dark:border-stone-800">
                          <button
                            type="button"
                            onClick={() => navigate(`/districts/${ev.district!.slug}`)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#14532D] dark:text-[#D4AF6A] hover:underline cursor-pointer"
                          >
                            <MapPin className="w-3.5 h-3.5" />
                            {lang === 'bn'
                              ? `সম্পর্কিত জেলা: ${ev.district.nameBn} →`
                              : `Related District: ${ev.district.nameEn} →`}
                          </button>
                        </div>
                      )}
                    </article>
                  ))
                )}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};

// 2. PERSONALITIES DIRECTORY (With Portraits & Click-Through to Individual Biography Pages)
export const PersonalitiesPage: React.FC = () => {
  const { lang, navigate, setPageSeo } = useApp();
  const [people, setPeople] = useState<PersonalityItem[]>(() => getCachedJsonSync<PersonalityItem[]>('/api/personalities') || []);
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [loading, setLoading] = useState(() => !getCachedJsonSync('/api/personalities'));

  useEffect(() => {
    setPageSeo(lang === 'bn' ? 'বাংলার বরেণ্য ঐতিহাসিক ব্যক্তিত্ব' : 'Historical Personalities of Bangladesh');
    fetchCachedJson<PersonalityItem[]>('/api/personalities', 300_000)
      .then(setPeople)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [lang, setPageSeo]);

  const classifyPerson = (p: PersonalityItem): string => {
    const text = `${p.slug} ${p.roleBn} ${p.roleEn}`.toLowerCase();
    if (/tagore|nazrul|lalon|jibanananda|jasimuddin|shamsur|michael|humayun|zainul|sultan|abbasuddin|begum-rokeya|sufia|poet|writer|artist|painter|singer|composer|literature|কবি|সাহিত্য|শিল্পী|বাউল|সংগীত/.test(text)) {
      return 'culture';
    }
    if (/mujib|tajuddin|osmani|bhashani|fazlul|suhrawardy|barkat|salam|rafiq|jabbar|shafiur|shamsuzzoha|liberation|freedom|language|politics|prime|president|মুক্তিযুদ্ধ|ভাষা|রাজনীতি|বঙ্গবন্ধু|শহীদ/.test(text)) {
      return 'politics';
    }
    if (/jagadish|satyendra|jamal|fazlur-rahman-khan|kudrat|ishwar|akshaya|science|physicist|engineer|mathematician|scientist|education|বিজ্ঞান|প্রকৌশলী|শিক্ষা|গণিত/.test(text)) {
      return 'science';
    }
    if (/atisha|dharmapala|isa-khan|shaista|khan-jahan|alivardi|siraj|titumir|shariatullah|shah-jalal|surya-sen|pritilata|medieval|ancient|sultan|ruler|নবাব|সুলতান|প্রাচীন|পীর|বিপ্লবী/.test(text)) {
      return 'ancient_medieval';
    }
    if (/cricket|chess|sport|niaz|shakib|mashrafe|ক্রীড়া|দাবা|ক্রিকেট/.test(text)) {
      return 'sports';
    }
    return 'culture';
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return people.filter((p) => {
      if (categoryFilter !== 'all' && classifyPerson(p) !== categoryFilter) return false;
      if (!q) return true;
      return `${p.nameBn} ${p.nameEn} ${p.roleBn} ${p.roleEn} ${p.district?.nameBn || ''} ${p.district?.nameEn || ''}`
        .toLowerCase()
        .includes(q);
    });
  }, [people, query, categoryFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Breadcrumbs
        items={[
          { label: lang === 'bn' ? 'হোম' : 'Home', onClick: () => navigate('/') },
          { label: lang === 'bn' ? 'ঐতিহাসিক ব্যক্তিত্ব' : 'Historical Personalities' },
        ]}
      />
      <header className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-xs uppercase tracking-widest text-[#A17A2F] font-semibold mb-1.5 flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5" />
            {lang === 'bn' ? `জীবনী ও অবদান আর্কাইভ (${people.length} জন)` : `Biographical Archive (${people.length} Figures)`}
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold mb-2">{t(lang, 'personalitiesTitle')}</h1>
          <p className="text-sm text-stone-600 dark:text-stone-400">
            {lang === 'bn'
              ? 'জ্ঞানচর্চা, সাহিত্য, বিজ্ঞান, সংগীত, চিত্রকলা, ক্রীড়া ও মুক্তি সংগ্রামে বাংলার অবিস্মরণীয় পথিকৃৎগণ। পূর্ণ জীবনী ও ইতিহাস পড়তে যেকোনো ব্যক্তিত্বে ক্লিক করুন।'
              : 'Scholars, poets, scientists, reformers, artists, athletes, and leaders who shaped Bengal. Select any figure to read their full biography and historical milestones.'}
          </p>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-stone-400 absolute start-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={lang === 'bn' ? 'ব্যক্তিত্ব বা জেলা খুঁজুন...' : 'Search personality or district...'}
            className="w-full ps-9 pe-3 py-2.5 text-sm bg-white dark:bg-[#171F1C] border border-stone-200 dark:border-stone-700 rounded-xl"
          />
        </div>
      </header>

      <div className="flex flex-wrap gap-2 mb-7">
        {[
          { id: 'all', bn: `সকল (${people.length})`, en: `All (${people.length})` },
          { id: 'culture', bn: 'সাহিত্য, সংগীত ও শিল্পকলা', en: 'Literature, Music & Arts' },
          { id: 'politics', bn: 'ভাষা আন্দোলন, মুক্তিযুদ্ধ ও রাজনীতি', en: 'Liberation War & Politics' },
          { id: 'science', bn: 'বিজ্ঞান, প্রকৌশল ও শিক্ষা', en: 'Science, Engineering & Education' },
          { id: 'ancient_medieval', bn: 'প্রাচীন, মধ্যযুগ ও বিপ্লবী', en: 'Ancient, Medieval & Anti-Colonial' },
          { id: 'sports', bn: 'ক্রীড়া ও আধুনিক কীর্তি', en: 'Sports & Modern Icons' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setCategoryFilter(tab.id)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
              categoryFilter === tab.id
                ? 'bg-[#14532D] text-white border-[#14532D]'
                : 'bg-white dark:bg-[#171F1C] text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700 hover:border-[#14532D]'
            }`}
          >
            {lang === 'bn' ? tab.bn : tab.en}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-pulse">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-44 bg-stone-200 dark:bg-stone-800 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((p) => (
            <article
              key={p.id}
              onMouseEnter={() => prefetchJson(`/api/personalities/${p.slug}`)}
              onClick={() => navigate(`/personalities/${p.slug}`)}
              className="group cursor-pointer p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] hover:border-[#14532D] transition-colors flex gap-4 sm:gap-5 items-start"
            >
              <PersonalityPortrait
                slug={p.slug}
                nameBn={p.nameBn}
                nameEn={p.nameEn}
                portraitImage={p.portraitImage}
                lifespanBn={p.lifespanBn}
                size="md"
              />
              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100 group-hover:text-[#14532D] dark:group-hover:text-[#D4AF6A] transition-colors">
                    {lang === 'bn' ? p.nameBn : p.nameEn}
                  </h2>
                  <span className="font-mono-num text-xs text-stone-500 shrink-0">
                    {lang === 'bn' ? p.lifespanBn : p.lifespanEn}
                  </span>
                </div>
                <div className="text-xs font-medium text-[#14532D] dark:text-[#D4AF6A]">
                  {lang === 'bn' ? p.roleBn : p.roleEn}
                </div>
                <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 leading-relaxed line-clamp-3">
                  {lang === 'bn' ? p.biographyBn : p.biographyEn}
                </p>
                <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                  {p.district ? (
                    <span className="inline-flex items-center gap-1 text-stone-500">
                      <MapPin className="w-3.5 h-3.5 text-[#A17A2F]" />
                      {lang === 'bn' ? `${p.district.nameBn} জেলা` : p.district.nameEn}
                    </span>
                  ) : (
                    <span />
                  )}
                  <span className="font-semibold text-[#14532D] dark:text-[#D4AF6A] inline-flex items-center gap-1">
                    {lang === 'bn' ? 'পূর্ণ জীবনী পড়ুন' : 'Read Biography'}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

// 2B. DEDICATED HISTORICAL PERSONALITY BIOGRAPHY PAGE (/personalities/:slug)
export const PersonalityDetailPage: React.FC<{ slug: string }> = ({ slug }) => {
  const { lang, navigate, bootstrap, isBookmarked, toggleBookmark, setPageSeo } = useApp();
  const detailUrl = `/api/personalities/${slug}`;

  const buildOptimisticPersonality = (targetSlug: string) => {
    const person = bootstrap?.personalities?.find((p) => p.slug === targetSlug);
    if (!person) return null;
    const dist = person.districtId ? bootstrap?.districts?.find((d) => d.id === person.districtId) || null : null;
    const div = dist ? bootstrap?.divisions?.find((v) => v.id === dist.divisionId) || null : null;
    return {
      personality: person,
      district: dist,
      division: div,
      relatedPlaces: dist ? (bootstrap?.places || []).filter((pl) => pl.districtId === dist.id).slice(0, 6) : [],
      relatedEvents: [] as HistoricalEventItem[],
      otherPersonalities: (bootstrap?.personalities || []).filter((op) => op.slug !== targetSlug).slice(0, 6),
      sources: [] as SourceItem[],
    };
  };

  const [data, setData] = useState<{
    personality: PersonalityItem;
    district: DistrictItem | null;
    division: DivisionItem | null;
    relatedPlaces: HistoricalPlaceItem[];
    relatedEvents: HistoricalEventItem[];
    otherPersonalities: PersonalityItem[];
    sources: SourceItem[];
  } | null>(() => getCachedJsonSync(detailUrl) || buildOptimisticPersonality(slug));
  const [loading, setLoading] = useState(() => !getCachedJsonSync(detailUrl) && !buildOptimisticPersonality(slug));

  useEffect(() => {
    const cached = getCachedJsonSync<any>(detailUrl);
    if (cached) {
      setData(cached);
      setLoading(false);
    } else {
      const optimistic = buildOptimisticPersonality(slug);
      if (optimistic) {
        setData(optimistic);
        setLoading(false);
      } else {
        setLoading(true);
      }
    }
    let cancelled = false;
    fetchCachedJson<any>(detailUrl, 300_000)
      .then((d) => {
        if (cancelled) return;
        setData(d);
        if (d?.personality) {
          setPageSeo(
            lang === 'bn' ? `${d.personality.nameBn} — পূর্ণাঙ্গ জীবনী ও ঐতিহাসিক অবদান` : `${d.personality.nameEn} — Complete Historical Biography`,
            d.personality.biographyBn || ''
          );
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
  }, [detailUrl, slug, lang, setPageSeo]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-14 space-y-6 animate-pulse">
        <div className="h-72 rounded-2xl bg-stone-200 dark:bg-stone-800" />
        <div className="h-44 rounded-xl bg-stone-200 dark:bg-stone-800" />
      </div>
    );
  }

  if (!data?.personality) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold mb-2">{lang === 'bn' ? 'ব্যক্তিত্ব পাওয়া যায়নি' : 'Personality Not Found'}</h1>
        <button type="button" onClick={() => navigate('/personalities')} className="text-sm text-[#14532D] underline cursor-pointer">
          {lang === 'bn' ? 'সকল বরেণ্য ব্যক্তিত্বে ফিরে যান' : 'Back to Historical Personalities'}
        </button>
      </div>
    );
  }

  const { personality: p, district, division, relatedPlaces, relatedEvents, otherPersonalities, sources } = data;
  const saved = isBookmarked('personality', p.id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <Breadcrumbs
        items={[
          { label: lang === 'bn' ? 'বাংলাদেশ' : 'Bangladesh', onClick: () => navigate('/') },
          { label: lang === 'bn' ? 'বরেণ্য ব্যক্তিত্ব' : 'Personalities', onClick: () => navigate('/personalities') },
          { label: lang === 'bn' ? p.nameBn : p.nameEn },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Portrait & Archival Fact Card */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="p-6 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] flex flex-col items-center text-center">
            <PersonalityPortrait
              slug={p.slug}
              nameBn={p.nameBn}
              nameEn={p.nameEn}
              portraitImage={p.portraitImage}
              lifespanBn={p.lifespanBn}
              size="lg"
            />
            <div className="mt-4 w-full text-start">
              <dl className="divide-y divide-stone-100 dark:divide-stone-800 text-xs sm:text-sm">
                <div className="py-2.5 flex justify-between gap-2">
                  <dt className="text-stone-500">{lang === 'bn' ? 'জীবনকাল' : 'Lifespan'}</dt>
                  <dd className="font-mono-num font-semibold text-end">{lang === 'bn' ? p.lifespanBn : p.lifespanEn}</dd>
                </div>
                {p.eraBn && (
                  <div className="py-2.5">
                    <dt className="text-stone-500 text-xs">{lang === 'bn' ? 'ঐতিহাসিক যুগ' : 'Era'}</dt>
                    <dd className="font-medium mt-0.5">{lang === 'bn' ? p.eraBn : p.eraEn || p.eraBn}</dd>
                  </div>
                )}
                {p.birthPlaceBn && (
                  <div className="py-2.5">
                    <dt className="text-stone-500 text-xs">{lang === 'bn' ? 'জন্ম / কর্মভূমি' : 'Birthplace / Seat'}</dt>
                    <dd className="font-medium mt-0.5">{lang === 'bn' ? p.birthPlaceBn : p.birthPlaceEn || p.birthPlaceBn}</dd>
                  </div>
                )}
                {district && (
                  <div className="py-2.5 flex justify-between gap-2">
                    <dt className="text-stone-500">{lang === 'bn' ? 'সম্পর্কিত জেলা' : 'District'}</dt>
                    <dd>
                      <button
                        type="button"
                        onClick={() => navigate(`/districts/${district.slug}`)}
                        className="font-semibold text-[#14532D] dark:text-[#D4AF6A] hover:underline cursor-pointer"
                      >
                        {lang === 'bn' ? `${district.nameBn} জেলা →` : `${district.nameEn} →`}
                      </button>
                    </dd>
                  </div>
                )}
                {division && (
                  <div className="py-2.5 flex justify-between gap-2">
                    <dt className="text-stone-500">{lang === 'bn' ? 'বিভাগ' : 'Division'}</dt>
                    <dd className="font-medium">{lang === 'bn' ? division.nameBn : division.nameEn}</dd>
                  </div>
                )}
              </dl>

              <button
                type="button"
                onClick={() =>
                  toggleBookmark({
                    entityType: 'personality',
                    entityId: p.id,
                    entitySlug: p.slug,
                    entityTitleBn: p.nameBn,
                    entityTitleEn: p.nameEn,
                  })
                }
                className={`mt-4 w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-lg border cursor-pointer transition-colors ${
                  saved
                    ? 'bg-[#14532D] text-white border-[#14532D]'
                    : 'border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                {saved ? t(lang, 'saved') : t(lang, 'saveBookmark')}
              </button>
            </div>
          </div>
        </aside>

        {/* Right Biography, Milestones, Works & Related Places */}
        <div className="lg:col-span-8 space-y-8">
          <header className="pb-6 border-b border-stone-200 dark:border-stone-800">
            <p className="text-xs uppercase tracking-widest text-[#A17A2F] font-semibold mb-1.5">
              {lang === 'bn' ? 'ঐতিহাসিক জীবনী প্রোফাইল' : 'Historical Biographical Profile'}
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold text-stone-900 dark:text-stone-100">
              {lang === 'bn' ? p.nameBn : p.nameEn}
            </h1>
            <p className="text-sm text-stone-500 mt-1">{lang === 'bn' ? p.nameEn : p.nameBn}</p>
            <p className="text-sm sm:text-base font-semibold text-[#14532D] dark:text-[#D4AF6A] mt-2">
              {lang === 'bn' ? p.roleBn : p.roleEn}
            </p>
          </header>

          {p.legacyBn && (
            <div className="p-5 rounded-xl bg-[#F3EFE6] dark:bg-[#17201C] border border-stone-200 dark:border-stone-800 max-w-prose">
              <div className="text-xs uppercase tracking-wider font-bold text-[#A17A2F] mb-1">
                {lang === 'bn' ? 'ঐতিহাসিক উত্তরাধিকার' : 'Enduring Legacy'}
              </div>
              <p className="text-sm sm:text-base text-stone-800 dark:text-stone-200 leading-relaxed">
                {lang === 'bn' ? p.legacyBn : p.legacyEn || p.legacyBn}
              </p>
            </div>
          )}

          {/* Biography Overview & Complete Multi-Chapter Life Story */}
          <section className="space-y-6 max-w-prose">
            <div className="space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold">
                {lang === 'bn' ? 'সংক্ষিপ্ত পরিচয় ও ঐতিহাসিক প্রেক্ষাপট' : 'Biographical Overview'}
              </h2>
              <p className="text-sm sm:text-base text-stone-800 dark:text-stone-200 leading-relaxed font-medium">
                {lang === 'bn' ? p.biographyBn : p.biographyEn}
              </p>
            </div>

            {(() => {
              const chapters =
                lang === 'bn'
                  ? p.fullBiographyBn && p.fullBiographyBn.length > 0
                    ? p.fullBiographyBn
                    : p.fullBiographyEn || []
                  : p.fullBiographyEn && p.fullBiographyEn.length > 0
                    ? p.fullBiographyEn
                    : p.fullBiographyBn || [];
              if (!chapters.length) return null;
              return (
                <div className="pt-6 border-t border-stone-200 dark:border-stone-800 space-y-7">
                  <h2 className="text-xl sm:text-2xl font-bold text-stone-900 dark:text-stone-100">
                    {lang === 'bn' ? 'পূর্ণাঙ্গ জীবনী' : 'Complete Biography'}
                  </h2>
                  {chapters.map((ch, idx) => (
                    <article key={idx} className="space-y-2">
                      <h3 className="text-base sm:text-lg font-bold text-stone-900 dark:text-stone-100 flex items-baseline gap-2.5">
                        <span className="font-mono-num text-xs text-[#A17A2F]">{String(idx + 1).padStart(2, '0')}</span>
                        <span>{ch.heading}</span>
                      </h3>
                      <p className="text-sm sm:text-[15px] text-stone-700 dark:text-stone-300 leading-relaxed">
                        {ch.content}
                      </p>
                    </article>
                  ))}
                </div>
              );
            })()}
          </section>

          {/* Life Milestones Timeline */}
          {p.milestones && p.milestones.length > 0 && (
            <section className="pt-6 border-t border-stone-200 dark:border-stone-800">
              <h2 className="text-xl font-bold mb-4">{lang === 'bn' ? 'জীবনের উল্লেখযোগ্য মাইলফলক' : 'Key Life Milestones'}</h2>
              <ol className="relative border-s border-stone-300 dark:border-stone-700 ms-2 space-y-4">
                {p.milestones.map((m, idx) => (
                  <li key={idx} className="ps-5 relative">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#14532D] dark:bg-[#D4AF6A] absolute -start-[5.5px] top-1.5" />
                    <div className="font-mono-num text-xs font-bold text-[#991B1B] dark:text-[#E2C27D]">{m.year}</div>
                    <div className="text-sm text-stone-800 dark:text-stone-200 mt-0.5">
                      {lang === 'bn' ? m.titleBn : m.titleEn || m.titleBn}
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {/* Contributions & Notable Works */}
          {(p.contributionsBn || p.notableWorksBn) && (
            <section className="pt-6 border-t border-stone-200 dark:border-stone-800 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {p.contributionsBn && (
                <div className="p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C]">
                  <h3 className="text-sm font-bold text-[#14532D] dark:text-[#D4AF6A] mb-1.5">
                    {lang === 'bn' ? 'প্রধান অবদান' : 'Key Contributions'}
                  </h3>
                  <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed">{p.contributionsBn}</p>
                </div>
              )}
              {p.notableWorksBn && (
                <div className="p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C]">
                  <h3 className="text-sm font-bold text-[#A17A2F] mb-1.5">
                    {lang === 'bn' ? 'উল্লেখযোগ্য রচনা ও কীর্তি' : 'Notable Works & Creations'}
                  </h3>
                  <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed">{p.notableWorksBn}</p>
                </div>
              )}
            </section>
          )}

          {/* Related Historical Places in Their District */}
          {relatedPlaces.length > 0 && (
            <section className="pt-6 border-t border-stone-200 dark:border-stone-800">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Landmark className="w-5 h-5 text-[#14532D] dark:text-[#D4AF6A]" />
                {lang === 'bn'
                  ? `${district?.nameBn || ''} জেলার সম্পর্কিত ঐতিহাসিক স্থান`
                  : `Related Heritage Sites in ${district?.nameEn || 'Region'}`}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {relatedPlaces.map((pl) => (
                  <article
                    key={pl.id}
                    onClick={() => navigate(`/places/${pl.slug}`)}
                    className="cursor-pointer group border border-stone-200 dark:border-stone-800 rounded-xl overflow-hidden bg-white dark:bg-[#171F1C] hover:border-[#14532D] transition-colors"
                  >
                    <MediaImage src={pl.coverImage} alt={pl.nameBn} aspectClass="aspect-[16/10]" />
                    <div className="p-4">
                      <div className="text-[11px] text-[#991B1B] dark:text-[#E2877E] mb-0.5">
                        {getCategoryLabel(pl.category, lang)}
                      </div>
                      <h3 className="font-bold text-sm group-hover:text-[#14532D] dark:group-hover:text-[#D4AF6A]">
                        {lang === 'bn' ? pl.nameBn : pl.nameEn}
                      </h3>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* Related Events */}
          {relatedEvents.length > 0 && (
            <section className="pt-6 border-t border-stone-200 dark:border-stone-800">
              <h2 className="text-xl font-bold mb-4">{lang === 'bn' ? 'অঞ্চলের ঐতিহাসিক ঘটনাবলি' : 'Regional Historical Events'}</h2>
              <div className="space-y-3">
                {relatedEvents.map((ev) => (
                  <div key={ev.id} className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C]">
                    <div className="text-xs font-mono-num text-[#991B1B] dark:text-[#E2C27D] font-semibold">
                      {lang === 'bn' ? ev.eventDateLabelBn : ev.eventDateLabelEn}
                    </div>
                    <div className="font-bold text-sm mt-0.5">{lang === 'bn' ? ev.titleBn : ev.titleEn}</div>
                    <p className="text-xs text-stone-600 dark:text-stone-400 mt-1">{lang === 'bn' ? ev.summaryBn : ev.summaryEn}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          <SourcesSection sources={sources} lang={lang} onContribute={() => navigate('/contribute')} />

          {/* Discover Other Personalities */}
          {otherPersonalities.length > 0 && (
            <section className="pt-6 border-t border-stone-200 dark:border-stone-800">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold">{lang === 'bn' ? 'আরও বরেণ্য ব্যক্তিত্ব' : 'Explore More Personalities'}</h2>
                <button
                  type="button"
                  onClick={() => navigate('/personalities')}
                  className="text-xs font-semibold text-[#14532D] dark:text-[#D4AF6A] hover:underline cursor-pointer"
                >
                  {t(lang, 'viewAll')} →
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
                {otherPersonalities.map((op) => (
                  <button
                    key={op.id}
                    type="button"
                    onClick={() => navigate(`/personalities/${op.slug}`)}
                    className="text-start p-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] hover:border-[#14532D] transition-colors flex items-center gap-3 cursor-pointer"
                  >
                    <PersonalityPortrait
                      slug={op.slug}
                      nameBn={op.nameBn}
                      nameEn={op.nameEn}
                      portraitImage={op.portraitImage}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <div className="font-bold text-xs sm:text-sm truncate">{lang === 'bn' ? op.nameBn : op.nameEn}</div>
                      <div className="text-[11px] text-stone-500 truncate">{lang === 'bn' ? op.lifespanBn : op.lifespanEn}</div>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};

// 3. INTERACTIVE FULL-SCREEN MAP PAGE
export const MapExplorerPage: React.FC = () => {
  const { lang, navigate, setPageSeo } = useApp();
  const [mapData, setMapData] = useState<{
    divisions: DivisionItem[];
    districts: DistrictItem[];
    localUnits: LocalUnitItem[];
    places: HistoricalPlaceItem[];
    periods: HistoricalPeriodItem[];
  } | null>(() => getCachedJsonSync('/api/map-data'));

  useEffect(() => {
    setPageSeo(lang === 'bn' ? 'ইন্টারেক্টিভ বাংলাদেশ ইতিহাস মানচিত্র' : 'Interactive Bangladesh Heritage Map Explorer');
    fetchCachedJson<any>('/api/map-data', 300_000)
      .then(setMapData)
      .catch(() => {});
  }, [lang, setPageSeo]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumbs
        items={[
          { label: lang === 'bn' ? 'হোম' : 'Home', onClick: () => navigate('/') },
          { label: lang === 'bn' ? 'ইন্টারেক্টিভ মানচিত্র' : 'Interactive Map' },
        ]}
      />
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-1.5">{t(lang, 'interactiveMapTitle')}</h1>
        <p className="text-sm text-stone-600 dark:text-stone-400">
          {lang === 'bn'
            ? 'বাংলাদেশের ৬৪টি জেলা, উপজেলা, গ্রাম এবং ঐতিহাসিক স্থাপনার প্রকৃত ভৌগোলিক স্থানাঙ্কভিত্তিক মানচিত্র। যেকোনো মার্কারে ক্লিক করে পূর্ণ ইতিহাস পড়ুন।'
            : 'Explore verified coordinates of all 64 districts, local units, and historical monuments across standard and satellite layers.'}
        </p>
      </div>

      {mapData ? (
        <BangladeshMap
          divisions={mapData.divisions}
          districts={mapData.districts}
          localUnits={mapData.localUnits}
          places={mapData.places}
          periods={mapData.periods}
          lang={lang}
          heightClass="h-[72vh] min-h-[540px]"
          onSelectDistrict={(s) => navigate(`/districts/${s}`)}
          onSelectPlace={(s) => navigate(`/places/${s}`)}
          onSelectLocalUnit={(s) => navigate(`/local-units/${s}`)}
        />
      ) : (
        <div className="h-[540px] animate-pulse bg-stone-200 dark:bg-stone-800 rounded-xl" />
      )}
    </div>
  );
};

// 4. PHOTO ARCHIVE & RESEARCH LIBRARY PAGE
export const ArchiveLibraryPage: React.FC = () => {
  const { lang, navigate, setPageSeo } = useApp();
  const [tab, setTab] = useState<'articles' | 'photos' | 'sources'>('articles');
  const [articles, setArticles] = useState<ArticleItem[]>(() => getCachedJsonSync('/api/articles') || []);
  const [media, setMedia] = useState<MediaAssetItem[]>(() => getCachedJsonSync('/api/media') || []);
  const [sources, setSources] = useState<SourceItem[]>(() => getCachedJsonSync('/api/sources') || []);

  useEffect(() => {
    setPageSeo(lang === 'bn' ? 'গবেষণা গ্রন্থাগার ও আলোকচিত্র আর্কাইভ' : 'Research Library & Archival Photo Collection');
    Promise.all([
      fetchCachedJson<ArticleItem[]>('/api/articles', 300_000),
      fetchCachedJson<MediaAssetItem[]>('/api/media', 300_000),
      fetchCachedJson<SourceItem[]>('/api/sources', 300_000),
    ])
      .then(([a, m, s]) => {
        setArticles(a);
        setMedia(m);
        setSources(s);
      })
      .catch(() => {});
  }, [lang, setPageSeo]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Breadcrumbs
        items={[
          { label: lang === 'bn' ? 'হোম' : 'Home', onClick: () => navigate('/') },
          { label: lang === 'bn' ? 'আর্কাইভ ও গবেষণা গ্রন্থাগার' : 'Archive & Research Library' },
        ]}
      />
      <header className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-bold mb-2">
          {lang === 'bn' ? 'ঐতিহাসিক প্রবন্ধ, আলোকচিত্র আর্কাইভ ও তথ্যসূত্র' : 'Research Library, Cultural Stories & Photo Archive'}
        </h1>
        <p className="text-sm text-stone-600 dark:text-stone-400">
          {lang === 'bn'
            ? 'গবেষণা নিবন্ধ, খাদ্য ও বয়ন ঐতিহ্য, মৌখিক ইতিহাস, পুরাতন বাংলার আলোকচিত্র এবং যাচাইকৃত গ্রন্থপঞ্জি।'
            : 'Scholarly essays, food & weaving heritage, oral histories, archival photographs, and verified institutional citations.'}
        </p>
      </header>

      <div className="flex flex-wrap gap-2 mb-8 border-b border-stone-200 dark:border-stone-800 pb-4">
        <button
          type="button"
          onClick={() => setTab('articles')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg cursor-pointer inline-flex items-center gap-1.5 ${
            tab === 'articles' ? 'bg-[#14532D] text-white' : 'bg-stone-200/70 dark:bg-stone-800'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          {lang === 'bn' ? `প্রবন্ধ ও সংস্কৃতি (${articles.length})` : `Articles & Culture (${articles.length})`}
        </button>
        <button
          type="button"
          onClick={() => setTab('photos')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg cursor-pointer inline-flex items-center gap-1.5 ${
            tab === 'photos' ? 'bg-[#14532D] text-white' : 'bg-stone-200/70 dark:bg-stone-800'
          }`}
        >
          <ImageIcon className="w-3.5 h-3.5" />
          {lang === 'bn' ? `আলোকচিত্র আর্কাইভ (${media.length})` : `Photo Archive (${media.length})`}
        </button>
        <button
          type="button"
          onClick={() => setTab('sources')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg cursor-pointer inline-flex items-center gap-1.5 ${
            tab === 'sources' ? 'bg-[#14532D] text-white' : 'bg-stone-200/70 dark:bg-stone-800'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          {lang === 'bn' ? `যাচাইকৃত তথ্যসূত্র (${sources.length})` : `Verified References (${sources.length})`}
        </button>
      </div>

      {tab === 'articles' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {articles.map((art) => (
            <article
              key={art.id}
              onClick={() => navigate(`/articles/${art.slug}`)}
              className="cursor-pointer group border border-stone-200 dark:border-stone-800 rounded-xl overflow-hidden bg-white dark:bg-[#171F1C]"
            >
              <MediaImage src={art.coverImage} alt={art.titleBn} aspectClass="aspect-[16/9]" className="group-hover:[&_img]:scale-[1.03]" />
              <div className="p-5">
                <div className="text-xs text-stone-500 mb-1.5">
                  <span className="uppercase">{art.contentType.replace('_', ' ')}</span>
                  <span className="mx-1.5">·</span>
                  <span>{getEpistemicLabel(art.epistemicStatus, lang)}</span>
                </div>
                <h2 className="text-xl font-bold group-hover:text-[#14532D] dark:group-hover:text-[#D4AF6A] mb-2">
                  {lang === 'bn' ? art.titleBn : art.titleEn}
                </h2>
                <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
                  {lang === 'bn' ? art.excerptBn : art.excerptEn}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}

      {tab === 'photos' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {media.map((m) => (
            <figure key={m.id} className="border border-stone-200 dark:border-stone-800 rounded-xl overflow-hidden bg-white dark:bg-[#171F1C]">
              <MediaImage src={m.url} alt={m.titleBn} aspectClass="aspect-[4/3]" />
              <figcaption className="p-4 space-y-1.5">
                <div className="text-[11px] text-[#A17A2F] font-medium">
                  {m.collectionName} · {m.captureYear}
                </div>
                <h3 className="text-sm font-bold">{lang === 'bn' ? m.titleBn : m.titleEn}</h3>
                <p className="text-xs text-stone-600 dark:text-stone-400">
                  {lang === 'bn' ? m.captionBn : m.captionEn || m.captionBn}
                </p>
                <div className="text-[11px] text-stone-500 pt-1">{m.credit}</div>
              </figcaption>
            </figure>
          ))}
        </div>
      )}

      {tab === 'sources' && (
        <div className="space-y-4">
          {sources.map((s) => (
            <div key={s.id} className="p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C]">
              <div className="text-xs text-[#14532D] dark:text-[#D4AF6A] font-medium mb-1">
                {s.sourceType.replace('_', ' ').toUpperCase()} · {s.verificationStatus === 'verified' ? t(lang, 'verifiedSource') : s.verificationStatus}
              </div>
              <h3 className="text-base font-bold">{s.title}</h3>
              <p className="text-sm text-stone-600 dark:text-stone-400 mt-1">
                {s.authorOrInstitution} {s.publicationYear ? `(${s.publicationYear})` : ''} {s.publisher ? `· ${s.publisher}` : ''}
              </p>
              {s.pageOrDocRef && <p className="text-xs text-stone-500 mt-1">{s.pageOrDocRef}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// 5. ARTICLE DETAIL PAGE
export const ArticleDetailPage: React.FC<{ slug: string }> = ({ slug }) => {
  const { lang, navigate, isBookmarked, toggleBookmark, setPageSeo } = useApp();
  const articleUrl = `/api/articles/${slug}?lang=${lang}`;
  const [data, setData] = useState<{
    article: ArticleItem;
    district: DistrictItem | null;
    period: HistoricalPeriodItem | null;
    sources: SourceItem[];
    translation: ApprovedTranslation | null;
  } | null>(() => getCachedJsonSync(articleUrl));
  const [loading, setLoading] = useState(() => !getCachedJsonSync(articleUrl));

  useEffect(() => {
    const cached = getCachedJsonSync<any>(articleUrl);
    if (cached) {
      setData(cached);
      setLoading(false);
    } else {
      setLoading(true);
    }
    fetchCachedJson<any>(articleUrl, 300_000)
      .then((d) => {
        setData(d);
        if (d?.article) setPageSeo(lang === 'bn' ? d.article.titleBn : d.article.titleEn, d.article.excerptBn);
      })
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [articleUrl, lang, setPageSeo]);

  if (loading) return <div className="max-w-4xl mx-auto px-4 py-16 animate-pulse h-64" />;
  if (!data?.article) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold mb-2">{lang === 'bn' ? 'প্রবন্ধ পাওয়া যায়নি' : 'Article Not Found'}</h1>
        <button type="button" onClick={() => navigate('/archive')} className="text-sm text-[#14532D] underline cursor-pointer">
          {lang === 'bn' ? 'আর্কাইভে ফিরে যান' : 'Back to Archive'}
        </button>
      </div>
    );
  }

  const { article, district, period, sources, translation } = data;
  const saved = isBookmarked('article', article.id);
  const showFallback = resolveTranslationFallbackFlag(lang, translation, Boolean(article.bodyEn));

  const bodyText =
    translation?.translatedBody ||
    (lang === 'en' && article.bodyEn ? article.bodyEn : article.bodyBn);

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Breadcrumbs
        items={[
          { label: lang === 'bn' ? 'হোম' : 'Home', onClick: () => navigate('/') },
          { label: lang === 'bn' ? 'গবেষণা গ্রন্থাগার' : 'Research Library', onClick: () => navigate('/archive') },
          { label: lang === 'bn' ? article.titleBn : article.titleEn },
        ]}
      />
      <TranslationUnavailableBanner lang={lang} visible={showFallback} />

      <header className="pb-6 border-b border-stone-200 dark:border-stone-800 mb-8">
        <div className="text-xs text-stone-500 mb-2">
          <span className="uppercase font-semibold text-[#14532D] dark:text-[#D4AF6A]">{article.contentType.replace('_', ' ')}</span>
          <span className="mx-1.5">·</span>
          <span>{getEpistemicLabel(article.epistemicStatus, lang)}</span>
          {article.authorCredit && (
            <>
              <span className="mx-1.5">·</span>
              <span>{article.authorCredit}</span>
            </>
          )}
        </div>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <h1 className="text-3xl sm:text-4xl font-bold leading-snug max-w-2xl">
            {translation?.translatedTitle || (lang === 'bn' ? article.titleBn : article.titleEn)}
          </h1>
          <button
            type="button"
            onClick={() =>
              toggleBookmark({
                entityType: 'article',
                entityId: article.id,
                entitySlug: article.slug,
                entityTitleBn: article.titleBn,
                entityTitleEn: article.titleEn,
              })
            }
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border cursor-pointer ${
              saved ? 'bg-[#14532D] text-white border-[#14532D]' : 'border-stone-300 dark:border-stone-700'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            {saved ? t(lang, 'saved') : t(lang, 'saveBookmark')}
          </button>
        </div>
      </header>

      {article.coverImage && (
        <MediaImage src={article.coverImage} alt={article.titleBn} aspectClass="aspect-[16/9]" className="rounded-xl mb-8" />
      )}

      <div className="max-w-prose space-y-5 text-base leading-[1.85] text-stone-800 dark:text-stone-200 whitespace-pre-line">
        {bodyText}
      </div>

      {(district || period) && (
        <div className="mt-10 pt-6 border-t border-stone-200 dark:border-stone-800 flex flex-wrap gap-4 text-xs">
          {district && (
            <button
              type="button"
              onClick={() => navigate(`/districts/${district.slug}`)}
              className="text-[#14532D] dark:text-[#D4AF6A] font-medium hover:underline cursor-pointer"
            >
              {lang === 'bn' ? `সম্পর্কিত জেলা: ${district.nameBn} →` : `Related District: ${district.nameEn} →`}
            </button>
          )}
          {period && (
            <button
              type="button"
              onClick={() => navigate(`/history?period=${period.slug}`)}
              className="text-[#14532D] dark:text-[#D4AF6A] font-medium hover:underline cursor-pointer"
            >
              {lang === 'bn' ? `ঐতিহাসিক যুগ: ${period.nameBn} →` : `Historical Era: ${period.nameEn} →`}
            </button>
          )}
        </div>
      )}

      <SourcesSection sources={sources} lang={lang} onContribute={() => navigate('/contribute')} />
    </article>
  );
};
