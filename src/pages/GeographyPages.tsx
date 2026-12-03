import React, { useEffect, useMemo, useState } from 'react';
import { Bookmark, MapPin, Landmark, Search, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  ApprovedTranslation,
  ArticleItem,
  DistrictItem,
  DivisionItem,
  HistoricalEventItem,
  HistoricalPlaceItem,
  LocalUnitItem,
  MediaAssetItem,
  PersonalityItem,
  SourceItem,
} from '../types/encyclopedia';
import { formatPopulation, getCategoryLabel, getEpistemicLabel, pickLocalizedText, resolveTranslationFallbackFlag, t } from '../lib/i18n';
import { fetchCachedJson, getCachedJsonSync, prefetchJson } from '../lib/apiCache';
import { Breadcrumbs, SourcesSection, TranslationUnavailableBanner } from '../components/SourcesSection';
import { BangladeshMap } from '../components/BangladeshMap';
import { MediaImage } from '../components/MediaImage';
import { PersonalityPortrait } from '../components/PersonalityPortrait';

// 1. ALL 8 DIVISIONS PAGE
export const DivisionsPage: React.FC = () => {
  const { lang, navigate, bootstrap, setPageSeo } = useApp();
  const divisions = bootstrap?.divisions || [];

  useEffect(() => {
    setPageSeo(lang === 'bn' ? 'বাংলাদেশের ৮টি বিভাগ' : 'All 8 Divisions of Bangladesh');
  }, [lang, setPageSeo]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Breadcrumbs items={[{ label: lang === 'bn' ? 'হোম' : 'Home', onClick: () => navigate('/') }, { label: lang === 'bn' ? 'সকল বিভাগ' : 'All Divisions' }]} />
      <header className="mb-10 max-w-3xl">
        <p className="text-xs uppercase tracking-widest text-[#A17A2F] font-semibold mb-2">
          {lang === 'bn' ? 'বাংলাদেশ → বিভাগ → জেলা → উপজেলা → গ্রাম' : 'Bangladesh → Division → District → Upazila → Village'}
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold mb-3">{t(lang, 'exploreDivisions')}</h1>
        <p className="text-stone-600 dark:text-stone-400 text-sm sm:text-base leading-relaxed">
          {lang === 'bn'
            ? 'বাংলাদেশের ৮টি প্রশাসনিক বিভাগের ঐতিহাসিক পটভূমি, নামকরণ, জনসংখ্যা (BBS ২০২২), ভৌগোলিক বৈশিষ্ট্য ও অধীনস্থ ৬৪টি জেলার পূর্ণাঙ্গ আর্কাইভ।'
            : 'Explore the establishment history, name origins, BBS 2022 demographics, cultural identities, and all 64 constituent districts across Bangladesh’s 8 divisions.'}
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {divisions.map((div) => (
          <article
            key={div.id}
            onMouseEnter={() => prefetchJson(`/api/divisions/${div.slug}?lang=${lang}`)}
            onClick={() => navigate(`/divisions/${div.slug}`)}
            className="cursor-pointer group border border-stone-200 dark:border-stone-800 rounded-xl overflow-hidden bg-white dark:bg-[#171F1C] grid grid-cols-1 sm:grid-cols-12"
          >
            <div className="sm:col-span-5">
              <MediaImage
                src={div.coverImage}
                alt={lang === 'bn' ? div.nameBn : div.nameEn}
                aspectClass="h-full min-h-[180px]"
                className="group-hover:[&_img]:scale-[1.03]"
              />
            </div>
            <div className="sm:col-span-7 p-5 flex flex-col justify-between">
              <div>
                <div className="text-xs text-stone-500 font-mono-num mb-1">
                  {div.districtCount} {lang === 'bn' ? 'জেলা' : 'Districts'} · {lang === 'bn' ? 'প্রতিষ্ঠা' : 'Est.'} {div.establishedYear}
                </div>
                <h2 className="text-xl font-bold group-hover:text-[#14532D] dark:group-hover:text-[#D4AF6A] mb-1">
                  {lang === 'bn' ? div.nameBn : div.nameEn}
                </h2>
                <p className="text-xs text-stone-500 mb-3">{lang === 'bn' ? div.nameEn : div.nameBn}</p>
                <p className="text-xs text-stone-600 dark:text-stone-300 line-clamp-3 leading-relaxed">
                  {lang === 'bn' ? div.historicalBackgroundBn : div.historicalBackgroundEn}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between text-xs">
                <span className="text-stone-500 font-mono-num">{formatPopulation(div.population, lang)} ({div.populationYear})</span>
                <span className="font-medium text-[#14532D] dark:text-[#D4AF6A]">
                  {lang === 'bn' ? 'বিস্তারিত →' : 'Explore →'}
                </span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

// 2. DIVISION DETAIL PAGE
export const DivisionDetailPage: React.FC<{ slug: string }> = ({ slug }) => {
  const { lang, navigate, isBookmarked, toggleBookmark, setPageSeo } = useApp();
  const divUrl = `/api/divisions/${slug}?lang=${lang}`;
  const [data, setData] = useState<{
    division: DivisionItem;
    districts: DistrictItem[];
    places: HistoricalPlaceItem[];
    personalities: PersonalityItem[];
    articles: ArticleItem[];
    sources: SourceItem[];
    translation: ApprovedTranslation | null;
  } | null>(() => getCachedJsonSync(divUrl));
  const [loading, setLoading] = useState(() => !getCachedJsonSync(divUrl));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const cached = getCachedJsonSync<any>(divUrl);
    if (cached) {
      setData(cached);
      setLoading(false);
    } else {
      setLoading(true);
    }
    setError(null);
    fetchCachedJson<any>(divUrl, 300_000)
      .then((d) => {
        setData(d);
        setPageSeo(lang === 'bn' ? d.division.nameBn : d.division.nameEn, d.division.historicalBackgroundBn || '');
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [divUrl, lang, setPageSeo]);

  if (loading) return <div className="max-w-7xl mx-auto px-4 py-16 animate-pulse h-96" />;
  if (error || !data) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold mb-2">{lang === 'bn' ? 'বিভাগ পাওয়া যায়নি' : 'Division Not Found'}</h1>
        <button type="button" onClick={() => navigate('/divisions')} className="text-sm text-[#14532D] underline cursor-pointer">
          {lang === 'bn' ? 'সকল বিভাগে ফিরে যান' : 'Back to Divisions'}
        </button>
      </div>
    );
  }

  const { division, districts, places, personalities, articles, sources, translation } = data;
  const saved = isBookmarked('division', division.id);
  const titlePick = pickLocalizedText({
    lang,
    bn: division.nameBn,
    en: division.nameEn,
    translationText: translation?.translatedTitle,
  });
  const showFallbackNotice = resolveTranslationFallbackFlag(lang, translation, Boolean(division.historicalBackgroundEn));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Breadcrumbs
        items={[
          { label: lang === 'bn' ? 'বাংলাদেশ' : 'Bangladesh', onClick: () => navigate('/') },
          { label: lang === 'bn' ? 'বিভাগসমূহ' : 'Divisions', onClick: () => navigate('/divisions') },
          { label: titlePick.text },
        ]}
      />
      <TranslationUnavailableBanner lang={lang} visible={showFallbackNotice} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-8">
          <header className="pb-6 border-b border-stone-200 dark:border-stone-800">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-widest text-[#A17A2F] font-semibold mb-1.5">
                  {lang === 'bn' ? 'প্রশাসনিক বিভাগ প্রোফাইল' : 'Administrative Division Profile'}
                </p>
                <h1 className="text-3xl sm:text-4xl font-bold mb-1">{titlePick.text}</h1>
                <p className="text-sm text-stone-500">{lang === 'bn' ? division.nameEn : division.nameBn}</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  toggleBookmark({
                    entityType: 'division',
                    entityId: division.id,
                    entitySlug: division.slug,
                    entityTitleBn: division.nameBn,
                    entityTitleEn: division.nameEn,
                  })
                }
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border cursor-pointer ${
                  saved
                    ? 'bg-[#14532D] text-white border-[#14532D]'
                    : 'border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                {saved ? t(lang, 'saved') : t(lang, 'saveBookmark')}
              </button>
            </div>
          </header>

          {division.coverImage && (
            <MediaImage src={division.coverImage} alt={division.nameBn} aspectClass="aspect-[16/9]" className="rounded-xl" />
          )}

          <section className="space-y-6 text-stone-800 dark:text-stone-200 leading-relaxed max-w-prose">
            <div>
              <h2 className="text-xl font-bold mb-2">{lang === 'bn' ? 'ঐতিহাসিক পটভূমি' : 'Historical Background'}</h2>
              <p>{lang === 'bn' ? division.historicalBackgroundBn : division.historicalBackgroundEn || division.historicalBackgroundBn}</p>
            </div>
            <div>
              <h2 className="text-xl font-bold mb-2">{lang === 'bn' ? 'নামকরণের ইতিহাস' : 'Origin of Name'}</h2>
              <p>{lang === 'bn' ? division.nameOriginBn : division.nameOriginEn || division.nameOriginBn}</p>
            </div>
            {division.historicalBoundariesBn && (
              <div>
                <h2 className="text-xl font-bold mb-2">{lang === 'bn' ? 'প্রশাসনিক প্রতিষ্ঠা ও সীমানা পরিবর্তন' : 'Administrative Boundaries & Establishment'}</h2>
                <p>{division.historicalBoundariesBn}</p>
              </div>
            )}
            {division.majorEventsBn && (
              <div>
                <h2 className="text-xl font-bold mb-2">{lang === 'bn' ? 'উল্লেখযোগ্য ঐতিহাসিক ঘটনাবলি' : 'Major Historical Events'}</h2>
                <p>{division.majorEventsBn}</p>
              </div>
            )}
            <div>
              <h2 className="text-xl font-bold mb-2">{lang === 'bn' ? 'সাংস্কৃতিক পরিচয় ও ভূগোল' : 'Cultural Identity & Geography'}</h2>
              <p className="mb-3">{lang === 'bn' ? division.culturalIdentityBn : division.culturalIdentityEn || division.culturalIdentityBn}</p>
              <p className="text-stone-600 dark:text-stone-400 text-sm">
                {lang === 'bn' ? division.geographyBn : division.geographyEn || division.geographyBn}
              </p>
            </div>
          </section>

          {/* Districts inside this Division */}
          <section className="pt-6 border-t border-stone-200 dark:border-stone-800">
            <h2 className="text-xl font-bold mb-4">
              {lang === 'bn' ? `${division.nameBn}-এর জেলাসমূহ (${districts.length}টি)` : `Districts of ${division.nameEn} (${districts.length})`}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {districts.map((dist) => (
                <button
                  key={dist.id}
                  type="button"
                  onClick={() => navigate(`/districts/${dist.slug}`)}
                  className="text-start p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] hover:border-[#14532D] transition-colors cursor-pointer"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-bold text-stone-900 dark:text-stone-100">
                      {lang === 'bn' ? `${dist.nameBn} জেলা` : `${dist.nameEn} District`}
                    </span>
                    <span className="text-xs font-mono-num text-stone-500">{dist.establishedYear}</span>
                  </div>
                  <p className="text-xs text-stone-600 dark:text-stone-400 mt-1 line-clamp-2">
                    {lang === 'bn' ? dist.summaryBn : dist.summaryEn}
                  </p>
                </button>
              ))}
            </div>
          </section>

          {/* Historical Places in Division */}
          {places.length > 0 && (
            <section className="pt-6 border-t border-stone-200 dark:border-stone-800">
              <h2 className="text-xl font-bold mb-4">
                {lang === 'bn' ? 'উল্লেখযোগ্য ঐতিহাসিক স্থাপনা' : 'Notable Historical Monuments'}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {places.map((pl) => (
                  <button
                    key={pl.id}
                    type="button"
                    onClick={() => navigate(`/places/${pl.slug}`)}
                    className="text-start p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] hover:border-[#14532D] cursor-pointer"
                  >
                    <div className="text-[11px] text-[#991B1B] dark:text-[#E2877E] mb-1">
                      {getCategoryLabel(pl.category, lang)}
                    </div>
                    <div className="font-bold text-sm">{lang === 'bn' ? pl.nameBn : pl.nameEn}</div>
                    <p className="text-xs text-stone-500 mt-1 line-clamp-2">{lang === 'bn' ? pl.summaryBn : pl.summaryEn}</p>
                  </button>
                ))}
              </div>
            </section>
          )}

          <SourcesSection sources={sources} lang={lang} onContribute={() => navigate('/contribute')} />
        </div>

        {/* Right Archival Accession Sidebar */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C]">
            <h3 className="text-xs uppercase tracking-widest text-stone-500 font-semibold mb-4">
              {lang === 'bn' ? 'ভৌগোলিক ও জনতাত্ত্বিক তথ্যছক' : 'Geographic & Demographic Fact Sheet'}
            </h3>
            <dl className="divide-y divide-stone-100 dark:divide-stone-800 text-sm">
              <div className="py-2.5 flex justify-between gap-3">
                <dt className="text-stone-500">{lang === 'bn' ? 'প্রতিষ্ঠাকাল' : 'Established'}</dt>
                <dd className="font-medium font-mono-num">{division.establishedYear}</dd>
              </div>
              <div className="py-2.5 flex justify-between gap-3">
                <dt className="text-stone-500">{lang === 'bn' ? 'জেলার সংখ্যা' : 'Districts'}</dt>
                <dd className="font-medium font-mono-num">{districts.length}</dd>
              </div>
              <div className="py-2.5 flex justify-between gap-3">
                <dt className="text-stone-500">{lang === 'bn' ? 'আয়তন' : 'Area'}</dt>
                <dd className="font-medium font-mono-num">{division.areaSqKm?.toLocaleString()} km²</dd>
              </div>
              <div className="py-2.5 flex justify-between gap-3">
                <dt className="text-stone-500">{lang === 'bn' ? 'জনসংখ্যা' : 'Population'}</dt>
                <dd className="font-medium font-mono-num">{formatPopulation(division.population, lang)}</dd>
              </div>
              <div className="py-2.5">
                <dt className="text-stone-500 text-xs mb-1">{lang === 'bn' ? 'জনসংখ্যা সূত্র ও বছর' : 'Demographic Source'}</dt>
                <dd className="text-xs text-stone-700 dark:text-stone-300">
                  {division.populationSource} ({division.populationYear})
                </dd>
              </div>
            </dl>
          </div>

          <BangladeshMap
            districts={districts}
            places={places}
            lang={lang}
            center={[division.latitude, division.longitude]}
            zoom={8}
            heightClass="h-[300px]"
            showControls={false}
            onSelectDistrict={(s) => navigate(`/districts/${s}`)}
            onSelectPlace={(s) => navigate(`/places/${s}`)}
          />

          {personalities.length > 0 && (
            <div className="p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C]">
              <h3 className="text-sm font-bold mb-3">{lang === 'bn' ? 'বিভাগের বরেণ্য ব্যক্তিত্ব' : 'Notable Personalities'}</h3>
              <ul className="space-y-3 text-xs">
                {personalities.map((p) => (
                  <li key={p.id} className="pb-2.5 border-b border-stone-100 dark:border-stone-800 last:border-0 last:pb-0">
                    <button
                      type="button"
                      onClick={() => navigate(`/personalities/${p.slug}`)}
                      className="w-full text-start flex items-center gap-3 group cursor-pointer"
                    >
                      <PersonalityPortrait
                        slug={p.slug}
                        nameBn={p.nameBn}
                        nameEn={p.nameEn}
                        portraitImage={p.portraitImage}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <div className="font-semibold text-stone-900 dark:text-stone-100 group-hover:text-[#14532D] dark:group-hover:text-[#D4AF6A] truncate">
                          {lang === 'bn' ? p.nameBn : p.nameEn}
                        </div>
                        <div className="text-stone-500 line-clamp-1">{lang === 'bn' ? p.roleBn : p.roleEn}</div>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {articles.length > 0 && (
            <div className="p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C]">
              <h3 className="text-sm font-bold mb-3">{lang === 'bn' ? 'সম্পর্কিত প্রবন্ধ' : 'Related Articles'}</h3>
              <ul className="space-y-2.5 text-xs">
                {articles.map((a) => (
                  <li key={a.id}>
                    <button
                      type="button"
                      onClick={() => navigate(`/articles/${a.slug}`)}
                      className="text-start text-[#14532D] dark:text-[#D4AF6A] hover:underline cursor-pointer"
                    >
                      {lang === 'bn' ? a.titleBn : a.titleEn}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};

// 3. ALL 64 DISTRICTS DIRECTORY PAGE
export const DistrictsPage: React.FC = () => {
  const { lang, navigate, bootstrap, setPageSeo } = useApp();
  const [divisionFilter, setDivisionFilter] = useState<number | 'all'>('all');
  const [query, setQuery] = useState('');

  useEffect(() => {
    setPageSeo(lang === 'bn' ? 'বাংলাদেশের সকল ৬৪টি জেলা' : 'All 64 Districts of Bangladesh');
  }, [lang, setPageSeo]);

  const divisions = bootstrap?.divisions || [];
  const districts = bootstrap?.districts || [];
  const divMap = useMemo(() => new Map(divisions.map((d) => [d.id, d])), [divisions]);

  const filtered = useMemo(() => {
    return districts.filter((d) => {
      if (divisionFilter !== 'all' && d.divisionId !== divisionFilter) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return `${d.nameBn} ${d.nameEn} ${d.formerNames || ''} ${d.riversAndGeographyBn || ''}`.toLowerCase().includes(q);
      }
      return true;
    });
  }, [districts, divisionFilter, query]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Breadcrumbs items={[{ label: lang === 'bn' ? 'হোম' : 'Home', onClick: () => navigate('/') }, { label: lang === 'bn' ? 'সকল ৬৪ জেলা' : 'All 64 Districts' }]} />
      <header className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold mb-2">{t(lang, 'explore64Districts')}</h1>
          <p className="text-sm text-stone-600 dark:text-stone-400">
            {lang === 'bn'
              ? 'প্রতিটি জেলার নামকরণ, প্রাচীন-মধ্যযুগ-আধুনিক ইতিহাস, নদী, সংস্কৃতি, ঐতিহ্যবাহী খাবার ও দর্শনীয় স্থান।'
              : 'Dedicated historical, geographical, cultural, and demographic profiles for all 64 districts of Bangladesh.'}
          </p>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-stone-400 absolute start-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={lang === 'bn' ? 'জেলা বা পূর্বনাম খুঁজুন...' : 'Search district or former name...'}
            className="w-full ps-9 pe-3 py-2 text-sm bg-white dark:bg-[#171F1C] border border-stone-200 dark:border-stone-700 rounded-lg"
          />
        </div>
      </header>

      <div className="flex flex-wrap gap-1.5 mb-7">
        <button
          type="button"
          onClick={() => setDivisionFilter('all')}
          className={`px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer ${
            divisionFilter === 'all' ? 'bg-[#14532D] text-white' : 'bg-stone-200/70 dark:bg-stone-800 text-stone-700 dark:text-stone-300'
          }`}
        >
          {lang === 'bn' ? `সকল (${districts.length})` : `All (${districts.length})`}
        </button>
        {divisions.map((div) => (
          <button
            key={div.id}
            type="button"
            onClick={() => setDivisionFilter(div.id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer ${
              divisionFilter === div.id ? 'bg-[#14532D] text-white' : 'bg-stone-200/70 dark:bg-stone-800 text-stone-700 dark:text-stone-300'
            }`}
          >
            {lang === 'bn' ? div.nameBn : div.nameEn}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((d) => {
          const div = divMap.get(d.divisionId);
          return (
            <article
              key={d.id}
              onMouseEnter={() => prefetchJson(`/api/districts/${d.slug}?lang=${lang}`)}
              onClick={() => navigate(`/districts/${d.slug}`)}
              className="p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] hover:border-[#14532D] transition-colors cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="text-xs text-stone-500 mb-1 flex items-center justify-between">
                  <span>{div ? (lang === 'bn' ? div.nameBn : div.nameEn) : ''}</span>
                  <span className="font-mono-num">{d.establishedYear}</span>
                </div>
                <h2 className="text-lg font-bold text-stone-900 dark:text-stone-100">
                  {lang === 'bn' ? `${d.nameBn} জেলা` : `${d.nameEn} District`}
                </h2>
                {d.formerNames && (
                  <p className="text-xs text-[#A17A2F] mt-0.5">
                    {lang === 'bn' ? 'পূর্বনাম:' : 'Former:'} {d.formerNames}
                  </p>
                )}
                <p className="text-xs text-stone-600 dark:text-stone-400 mt-2 line-clamp-2 leading-relaxed">
                  {lang === 'bn' ? d.summaryBn : d.summaryEn}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between text-xs text-stone-500">
                <span className="truncate max-w-[65%]">{d.riversAndGeographyBn}</span>
                <span className="text-[#14532D] dark:text-[#D4AF6A] font-medium shrink-0">
                  {lang === 'bn' ? 'ইতিহাস →' : 'Profile →'}
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};

// 4. DISTRICT DETAIL PAGE (Comprehensive 25-Point Profile)
export const DistrictDetailPage: React.FC<{ slug: string }> = ({ slug }) => {
  const { lang, navigate, bootstrap, isBookmarked, toggleBookmark, setPageSeo } = useApp();
  const distUrl = `/api/districts/${slug}?lang=${lang}`;

  const buildOptimisticDistrict = (targetSlug: string) => {
    const dist = bootstrap?.districts?.find((d) => d.slug === targetSlug);
    if (!dist) return null;
    const div = bootstrap?.divisions?.find((v) => v.id === dist.divisionId) || null;
    const distPlaces = (bootstrap?.places || []).filter((p) => p.districtId === dist.id);
    const distPeople = (bootstrap?.personalities || []).filter((p) => p.districtId === dist.id);
    const distUnits = (bootstrap?.localUnits || []).filter((u) => u.districtId === dist.id);
    return {
      district: dist,
      division: div,
      localUnits: distUnits,
      places: distPlaces,
      nearbyRegionalPlaces: [] as HistoricalPlaceItem[],
      events: [] as HistoricalEventItem[],
      personalities: distPeople,
      divisionPersonalities: [] as PersonalityItem[],
      articles: [] as ArticleItem[],
      media: [] as MediaAssetItem[],
      sources: [] as SourceItem[],
      translation: null as ApprovedTranslation | null,
    };
  };

  const [data, setData] = useState<{
    district: DistrictItem;
    division: DivisionItem | null;
    localUnits: LocalUnitItem[];
    places: HistoricalPlaceItem[];
    nearbyRegionalPlaces?: HistoricalPlaceItem[];
    events: HistoricalEventItem[];
    personalities: PersonalityItem[];
    divisionPersonalities?: PersonalityItem[];
    articles: ArticleItem[];
    media: MediaAssetItem[];
    sources: SourceItem[];
    translation: ApprovedTranslation | null;
  } | null>(() => getCachedJsonSync(distUrl) || buildOptimisticDistrict(slug));
  const [loading, setLoading] = useState(() => !getCachedJsonSync(distUrl) && !buildOptimisticDistrict(slug));

  useEffect(() => {
    const cached = getCachedJsonSync<any>(distUrl);
    if (cached) {
      setData(cached);
      setLoading(false);
    } else {
      const optimistic = buildOptimisticDistrict(slug);
      if (optimistic) {
        setData(optimistic);
        setLoading(false);
      } else {
        setLoading(true);
      }
    }
    let cancelled = false;
    fetchCachedJson<any>(distUrl, 300_000)
      .then((d) => {
        if (cancelled) return;
        setData(d);
        if (d?.district) {
          setPageSeo(
            lang === 'bn' ? `${d.district.nameBn} জেলার ইতিহাস ও ঐতিহ্য` : `${d.district.nameEn} District History`,
            d.district.summaryBn || ''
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
  }, [distUrl, slug, lang, setPageSeo]);

  if (loading) return <div className="max-w-7xl mx-auto px-4 py-16 animate-pulse h-96" />;
  if (!data?.district) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold mb-2">{lang === 'bn' ? 'জেলা পাওয়া যায়নি' : 'District Not Found'}</h1>
        <button type="button" onClick={() => navigate('/districts')} className="text-sm text-[#14532D] underline cursor-pointer">
          {lang === 'bn' ? 'সকল ৬৪ জেলা দেখুন' : 'View all 64 districts'}
        </button>
      </div>
    );
  }

  const {
    district,
    division,
    localUnits,
    places,
    nearbyRegionalPlaces = [],
    events,
    personalities,
    divisionPersonalities = [],
    articles,
    media,
    sources,
    translation,
  } = data;
  const saved = isBookmarked('district', district.id);
  const showFallback = resolveTranslationFallbackFlag(lang, translation, Boolean(district.summaryEn));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Breadcrumbs
        items={[
          { label: lang === 'bn' ? 'বাংলাদেশ' : 'Bangladesh', onClick: () => navigate('/') },
          ...(division
            ? [{ label: lang === 'bn' ? division.nameBn : division.nameEn, onClick: () => navigate(`/divisions/${division.slug}`) }]
            : []),
          { label: lang === 'bn' ? `${district.nameBn} জেলা` : `${district.nameEn} District` },
        ]}
      />
      <TranslationUnavailableBanner lang={lang} visible={showFallback} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-8">
          <header className="pb-6 border-b border-stone-200 dark:border-stone-800 flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs text-stone-500 mb-1">
                {division ? (lang === 'bn' ? division.nameBn : division.nameEn) : ''} · {lang === 'bn' ? 'প্রতিষ্ঠা' : 'Est.'}{' '}
                {district.establishedYear}
                {district.formerNames ? ` · ${lang === 'bn' ? 'পূর্বনাম' : 'Former'}: ${district.formerNames}` : ''}
              </p>
              <h1 className="text-3xl sm:text-4xl font-bold">
                {translation?.translatedTitle || (lang === 'bn' ? `${district.nameBn} জেলা` : `${district.nameEn} District`)}
              </h1>
              <p className="text-sm text-stone-500 mt-1">
                {lang === 'bn' ? district.nameEn : district.nameBn}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                toggleBookmark({
                  entityType: 'district',
                  entityId: district.id,
                  entitySlug: district.slug,
                  entityTitleBn: `${district.nameBn} জেলা`,
                  entityTitleEn: `${district.nameEn} District`,
                })
              }
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border cursor-pointer ${
                saved
                  ? 'bg-[#14532D] text-white border-[#14532D]'
                  : 'border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              {saved ? t(lang, 'saved') : t(lang, 'saveBookmark')}
            </button>
          </header>

          {district.coverImage && (
            <MediaImage src={district.coverImage} alt={district.nameBn} aspectClass="aspect-[16/9]" className="rounded-xl" />
          )}

          {/* Core Summary & Name Origin */}
          <section className="space-y-5 max-w-prose leading-relaxed">
            <p className="text-base text-stone-800 dark:text-stone-200">
              {translation?.translatedSummary || (lang === 'bn' ? district.summaryBn : district.summaryEn || district.summaryBn)}
            </p>
            <div className="p-5 rounded-xl bg-[#F3EFE6] dark:bg-[#17201C] border border-stone-200 dark:border-stone-800">
              <h2 className="text-base font-bold mb-1.5">{lang === 'bn' ? 'নামকরণের ইতিহাস ও উৎপত্তি' : 'Name Origin & Etymology'}</h2>
              <p className="text-sm text-stone-700 dark:text-stone-300">{district.nameOriginBn}</p>
            </div>
          </section>

          {/* Multi-Era History (Ancient, Medieval, Colonial, Modern) */}
          {(district.ancientHistoryBn || district.medievalHistoryBn || district.colonialHistoryBn || district.modernHistoryBn) && (
            <section className="space-y-4 pt-6 border-t border-stone-200 dark:border-stone-800">
              <h2 className="text-xl font-bold">{lang === 'bn' ? 'যুগভিত্তিক ঐতিহাসিক বিবর্তন' : 'Historical Evolution Across Eras'}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {district.ancientHistoryBn && (
                  <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C]">
                    <h3 className="text-sm font-bold text-[#14532D] dark:text-[#D4AF6A] mb-1.5">{lang === 'bn' ? 'প্রাচীন যুগ' : 'Ancient Era'}</h3>
                    <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">{district.ancientHistoryBn}</p>
                  </div>
                )}
                {district.medievalHistoryBn && (
                  <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C]">
                    <h3 className="text-sm font-bold text-[#14532D] dark:text-[#D4AF6A] mb-1.5">{lang === 'bn' ? 'মধ্যযুগ (সুলতানি ও মুঘল)' : 'Medieval Era'}</h3>
                    <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">{district.medievalHistoryBn}</p>
                  </div>
                )}
                {district.colonialHistoryBn && (
                  <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C]">
                    <h3 className="text-sm font-bold text-[#14532D] dark:text-[#D4AF6A] mb-1.5">{lang === 'bn' ? 'ব্রিটিশ ঔপনিবেশিক যুগ' : 'Colonial Era'}</h3>
                    <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">{district.colonialHistoryBn}</p>
                  </div>
                )}
                {district.modernHistoryBn && (
                  <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C]">
                    <h3 className="text-sm font-bold text-[#14532D] dark:text-[#D4AF6A] mb-1.5">{lang === 'bn' ? 'আধুনিক ও মুক্তিযুদ্ধ' : 'Modern & Liberation Era'}</h3>
                    <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">{district.modernHistoryBn}</p>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* District Historical Timeline */}
          {((district.timelineEvents && district.timelineEvents.length > 0) || events.length > 0) && (
            <section className="pt-6 border-t border-stone-200 dark:border-stone-800">
              <h2 className="text-xl font-bold mb-4">{lang === 'bn' ? 'ঐতিহাসিক সময়রেখা' : 'District Historical Timeline'}</h2>
              <ol className="space-y-3 border-s border-stone-300 dark:border-stone-700 ps-5">
                {(district.timelineEvents || []).map((ev, idx) => (
                  <li key={idx} className="relative">
                    <span className="font-mono-num text-xs font-semibold text-[#A17A2F]">{ev.year}</span>
                    <p className="text-sm text-stone-800 dark:text-stone-200">{lang === 'bn' ? ev.titleBn : ev.titleEn || ev.titleBn}</p>
                  </li>
                ))}
                {events.map((ev) => (
                  <li key={ev.id} className="relative">
                    <span className="font-mono-num text-xs font-semibold text-[#991B1B] dark:text-[#E2877E]">
                      {lang === 'bn' ? ev.eventDateLabelBn : ev.eventDateLabelEn}
                    </span>
                    <p className="text-sm font-medium text-stone-900 dark:text-stone-100">{lang === 'bn' ? ev.titleBn : ev.titleEn}</p>
                    <p className="text-xs text-stone-600 dark:text-stone-400">{lang === 'bn' ? ev.summaryBn : ev.summaryEn}</p>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {/* Rivers, Culture, Traditional Food, Institutions, Attractions */}
          <section className="pt-6 border-t border-stone-200 dark:border-stone-800 grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
            {district.riversAndGeographyBn && (
              <div>
                <h3 className="font-bold mb-1">{lang === 'bn' ? 'নদ-নদী ও ভৌগোলিক বৈশিষ্ট্য' : 'Rivers & Geography'}</h3>
                <p className="text-stone-600 dark:text-stone-300">{district.riversAndGeographyBn}</p>
              </div>
            )}
            {district.touristAttractionsBn && (
              <div>
                <h3 className="font-bold mb-1">{lang === 'bn' ? 'ঐতিহাসিক ও দর্শনীয় স্থানসমূহ' : 'Heritage & Landmarks'}</h3>
                <p className="text-stone-600 dark:text-stone-300">{district.touristAttractionsBn}</p>
              </div>
            )}
            {district.traditionalFoodBn && (
              <div>
                <h3 className="font-bold mb-1">{lang === 'bn' ? 'ঐতিহ্যবাহী খাবার ও রন্ধনশিল্প' : 'Traditional Food & Cuisine'}</h3>
                <p className="text-stone-600 dark:text-stone-300">{district.traditionalFoodBn}</p>
              </div>
            )}
            {district.cultureAndTraditionsBn && (
              <div>
                <h3 className="font-bold mb-1">{lang === 'bn' ? 'স্থানীয় সংস্কৃতি ও উৎসব' : 'Local Culture & Festivals'}</h3>
                <p className="text-stone-600 dark:text-stone-300">
                  {district.cultureAndTraditionsBn} {district.festivalsBn || ''}
                </p>
              </div>
            )}
            {district.historicalInstitutionsBn && (
              <div>
                <h3 className="font-bold mb-1">{lang === 'bn' ? 'ঐতিহাসিক শিক্ষাপ্রতিষ্ঠান' : 'Historical Institutions'}</h3>
                <p className="text-stone-600 dark:text-stone-300">{district.historicalInstitutionsBn}</p>
              </div>
            )}
            {district.economyBn && (
              <div>
                <h3 className="font-bold mb-1">{lang === 'bn' ? 'অর্থনীতি ও পেশা' : 'Economy & Occupations'}</h3>
                <p className="text-stone-600 dark:text-stone-300">{district.economyBn}</p>
              </div>
            )}
          </section>

          {/* Upazilas, Unions & Villages inside this District */}
          <section className="pt-6 border-t border-stone-200 dark:border-stone-800">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h2 className="text-xl font-bold">
                {lang === 'bn' ? 'উপজেলা, ইউনিয়ন ও গ্রাম আর্কাইভ' : 'Upazilas, Unions & Village Records'}
              </h2>
              <button
                type="button"
                onClick={() => navigate('/contribute')}
                className="text-xs font-medium text-[#14532D] dark:text-[#D4AF6A] hover:underline cursor-pointer"
              >
                + {lang === 'bn' ? 'এই জেলার গ্রাম/উপজেলার তথ্য যুক্ত করুন' : 'Add Upazila or Village History'}
              </button>
            </div>
            {localUnits.length === 0 ? (
              <div className="p-4 rounded-xl border border-amber-300/70 dark:border-amber-800/60 bg-amber-50/60 dark:bg-amber-950/20 text-xs text-stone-700 dark:text-stone-300 space-y-2">
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#A17A2F]" />
                  <div>
                    <div className="font-semibold text-amber-900 dark:text-amber-300 mb-0.5">
                      {lang === 'bn' ? 'গবেষণাধীন (Missing Research) — উপজেলা, মৌজা ও গ্রাম স্তর' : 'Missing Research — Upazila, Mouza & Village Layer'}
                    </div>
                    <span>{t(lang, 'missingInfoNotice')}</span>
                  </div>
                </div>
                <div className="pl-6 flex flex-wrap gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => navigate('/contribute')}
                    className="font-semibold text-[#14532D] dark:text-[#D4AF6A] hover:underline cursor-pointer"
                  >
                    {lang === 'bn' ? '+ এই জেলার গ্রাম/মৌজার তথ্য জমা দিন →' : '+ Submit verified village/mouza history →'}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/directory')}
                    className="text-stone-500 hover:underline cursor-pointer"
                  >
                    {lang === 'bn' ? 'জাতীয় মাস্টার সূচি দেখুন' : 'View National Master Directory'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {localUnits.map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => navigate(`/local-units/${u.slug}`)}
                    className="text-start p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] hover:border-[#14532D] cursor-pointer"
                  >
                    <div className="text-[11px] uppercase tracking-wider text-stone-500 mb-0.5 flex items-center justify-between gap-2">
                      <span>
                        {u.unitType === 'mouza'
                          ? lang === 'bn'
                            ? 'মৌজা (রাজস্ব একক)'
                            : 'Mouza (Cadastral)'
                          : u.unitType === 'village'
                          ? lang === 'bn'
                            ? 'গ্রাম / পাড়া'
                            : 'Village'
                          : u.unitType === 'upazila'
                          ? lang === 'bn'
                            ? 'উপজেলা / থানা'
                            : 'Upazila'
                          : u.unitType === 'union'
                          ? lang === 'bn'
                            ? 'ইউনিয়ন'
                            : 'Union'
                          : u.unitType}
                      </span>
                      {u.verificationStatus && u.verificationStatus !== 'verified' && (
                        <span className="normal-case text-amber-700 dark:text-amber-400">
                          {lang === 'bn' ? 'গবেষণাধীন' : 'Researching'}
                        </span>
                      )}
                    </div>
                    <div className="font-bold text-sm">{lang === 'bn' ? u.nameBn : u.nameEn}</div>
                    <p className="text-xs text-stone-500 mt-1 line-clamp-2">
                      {u.nameOriginBn || u.establishmentHistoryBn || t(lang, 'missingInfoNotice')}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* Historical Places in District + Nearby Regional Heritage (Always Clickable) */}
          <section className="pt-6 border-t border-stone-200 dark:border-stone-800 space-y-6">
            <div>
              <h2 className="text-xl font-bold mb-1">
                {lang === 'bn' ? `${district.nameBn} জেলার ঐতিহাসিক স্থান ও স্থাপনা` : `Historical Sites in ${district.nameEn}`}
              </h2>
              <p className="text-xs text-stone-500">
                {lang === 'bn' ? 'পূর্ণ ইতিহাস ও ভ্রমণ নির্দেশিকা পড়তে যেকোনো স্থানে ক্লিক করুন' : 'Select any site to open its full history and visitor guide'}
              </p>
            </div>

            {places.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {places.map((p) => (
                  <article
                    key={p.id}
                    onClick={() => navigate(`/places/${p.slug}`)}
                    className="cursor-pointer group border border-stone-200 dark:border-stone-800 rounded-xl overflow-hidden bg-white dark:bg-[#171F1C] hover:border-[#14532D] transition-colors"
                  >
                    <MediaImage src={p.coverImage} alt={p.nameBn} aspectClass="aspect-[16/10]" className="group-hover:[&_img]:scale-[1.03]" />
                    <div className="p-4">
                      <div className="text-[11px] text-[#991B1B] dark:text-[#E2877E] mb-1">{getCategoryLabel(p.category, lang)}</div>
                      <h3 className="font-bold text-sm group-hover:text-[#14532D] dark:group-hover:text-[#D4AF6A]">
                        {lang === 'bn' ? p.nameBn : p.nameEn}
                      </h3>
                      <p className="text-xs text-stone-500 mt-1 line-clamp-2">{lang === 'bn' ? p.summaryBn : p.summaryEn}</p>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              district.touristAttractionsBn && (
                <div className="p-4 rounded-xl bg-[#F3EFE6] dark:bg-[#17201C] border border-stone-200 dark:border-stone-800 text-sm text-stone-700 dark:text-stone-300">
                  <div className="text-xs font-bold text-[#A17A2F] mb-1">
                    {lang === 'bn' ? 'জেলার পরিচিত ঐতিহাসিক ও দর্শনীয় স্থানসমূহ' : 'Notable Landmarks of the District'}
                  </div>
                  <p>{district.touristAttractionsBn}</p>
                </div>
              )
            )}

            {places.length < 2 && nearbyRegionalPlaces.length > 0 && (
              <div>
                <h3 className="text-sm font-bold text-stone-700 dark:text-stone-300 mb-3">
                  {lang === 'bn'
                    ? `${district.nameBn}-এর নিকটবর্তী ঐতিহাসিক ও প্রত্নতাত্ত্বিক স্থাপনা`
                    : `Closest Heritage Destinations Near ${district.nameEn}`}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {nearbyRegionalPlaces.map((np) => (
                    <article
                      key={np.id}
                      onClick={() => navigate(`/places/${np.slug}`)}
                      className="cursor-pointer group flex gap-3 p-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] hover:border-[#14532D] transition-colors"
                    >
                      <div className="w-20 h-20 shrink-0 rounded-lg overflow-hidden">
                        <MediaImage src={np.coverImage} alt={np.nameBn} aspectClass="w-full h-full" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-mono-num text-[#14532D] dark:text-[#D4AF6A]">
                          ~{np.distanceKm} km · {getCategoryLabel(np.category, lang)}
                        </div>
                        <h4 className="font-bold text-sm mt-0.5 line-clamp-1 group-hover:text-[#14532D] dark:group-hover:text-[#D4AF6A]">
                          {lang === 'bn' ? np.nameBn : np.nameEn}
                        </h4>
                        <p className="text-xs text-stone-500 line-clamp-2 mt-0.5">{lang === 'bn' ? np.summaryBn : np.summaryEn}</p>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Historical Personalities of this District (or Regional Division Fallback) — Clickable to Biography Pages */}
          {(personalities.length > 0 || divisionPersonalities.length > 0) && (
            <section className="pt-6 border-t border-stone-200 dark:border-stone-800">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <h2 className="text-xl font-bold">
                  {personalities.length > 0
                    ? lang === 'bn'
                      ? `${district.nameBn} জেলার বরেণ্য ঐতিহাসিক ব্যক্তিত্ব`
                      : `Historical Personalities of ${district.nameEn}`
                    : lang === 'bn'
                    ? `${division?.nameBn || 'অঞ্চলের'} বরেণ্য ঐতিহাসিক ব্যক্তিত্ব`
                    : `Notable Historical Figures of ${division?.nameEn || 'the Region'}`}
                </h2>
                <button
                  type="button"
                  onClick={() => navigate('/personalities')}
                  className="text-xs font-semibold text-[#14532D] dark:text-[#D4AF6A] hover:underline cursor-pointer"
                >
                  {lang === 'bn' ? 'সকল ব্যক্তিত্ব →' : 'All Personalities →'}
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(personalities.length > 0 ? personalities : divisionPersonalities).map((p) => (
                  <article
                    key={p.id}
                    onClick={() => navigate(`/personalities/${p.slug}`)}
                    className="cursor-pointer group p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] hover:border-[#14532D] transition-colors flex items-start gap-3.5"
                  >
                    <PersonalityPortrait
                      slug={p.slug}
                      nameBn={p.nameBn}
                      nameEn={p.nameEn}
                      portraitImage={p.portraitImage}
                      size="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-sm text-stone-900 dark:text-stone-100 group-hover:text-[#14532D] dark:group-hover:text-[#D4AF6A]">
                        {lang === 'bn' ? p.nameBn : p.nameEn}
                      </h3>
                      <div className="text-[11px] font-mono-num text-stone-500">{lang === 'bn' ? p.lifespanBn : p.lifespanEn}</div>
                      <p className="text-xs text-[#14532D] dark:text-[#D4AF6A] mt-1 line-clamp-1">{lang === 'bn' ? p.roleBn : p.roleEn}</p>
                      <span className="inline-block text-[11px] font-medium text-stone-500 mt-1.5 group-hover:text-[#14532D]">
                        {lang === 'bn' ? 'পূর্ণ জীবনী পড়ুন →' : 'Read Biography →'}
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {media.length > 0 && (
            <section className="pt-6 border-t border-stone-200 dark:border-stone-800">
              <h2 className="text-xl font-bold mb-4">{lang === 'bn' ? 'আর্কাইভাল ও বর্তমান আলোকচিত্র' : 'Archival & Current Photographs'}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {media.map((m) => (
                  <figure key={m.id} className="border border-stone-200 dark:border-stone-800 rounded-xl overflow-hidden bg-white dark:bg-[#171F1C]">
                    <MediaImage src={m.url} alt={m.titleBn} aspectClass="aspect-[16/10]" />
                    <figcaption className="p-3 text-xs text-stone-600 dark:text-stone-400">
                      <span className="font-semibold text-stone-900 dark:text-stone-100">{lang === 'bn' ? m.titleBn : m.titleEn}</span>
                      {m.captureYear ? ` (${m.captureYear})` : ''}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </section>
          )}

          <SourcesSection sources={sources} lang={lang} onContribute={() => navigate('/contribute')} />
        </div>

        {/* Right District Fact Sheet & Map */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C]">
            <h3 className="text-xs uppercase tracking-widest text-stone-500 font-semibold mb-4">
              {lang === 'bn' ? 'জেলা তথ্যছক' : 'District Profile Card'}
            </h3>
            <dl className="divide-y divide-stone-100 dark:divide-stone-800 text-sm">
              <div className="py-2.5 flex justify-between gap-2">
                <dt className="text-stone-500">{lang === 'bn' ? 'বিভাগ' : 'Division'}</dt>
                <dd className="font-medium">{division ? (lang === 'bn' ? division.nameBn : division.nameEn) : '—'}</dd>
              </div>
              <div className="py-2.5 flex justify-between gap-2">
                <dt className="text-stone-500">{lang === 'bn' ? 'প্রতিষ্ঠা' : 'Established'}</dt>
                <dd className="font-medium font-mono-num">{district.establishedYear}</dd>
              </div>
              <div className="py-2.5 flex justify-between gap-2">
                <dt className="text-stone-500">{lang === 'bn' ? 'আয়তন' : 'Area'}</dt>
                <dd className="font-medium font-mono-num">{district.areaSqKm?.toLocaleString()} km²</dd>
              </div>
              <div className="py-2.5 flex justify-between gap-2">
                <dt className="text-stone-500">{lang === 'bn' ? 'জনসংখ্যা (২০২২)' : 'Population (2022)'}</dt>
                <dd className="font-medium font-mono-num">{formatPopulation(district.population, lang)}</dd>
              </div>
              <div className="py-2.5 flex justify-between gap-2">
                <dt className="text-stone-500">{lang === 'bn' ? 'স্থানাঙ্ক' : 'Coordinates'}</dt>
                <dd className="font-mono-num text-xs">
                  {district.latitude.toFixed(4)}°N, {district.longitude.toFixed(4)}°E
                </dd>
              </div>
            </dl>
          </div>

          <BangladeshMap
            districts={[district]}
            places={places}
            localUnits={localUnits}
            lang={lang}
            center={[district.latitude, district.longitude]}
            zoom={10}
            heightClass="h-[290px]"
            showControls={false}
            onSelectPlace={(s) => navigate(`/places/${s}`)}
            onSelectLocalUnit={(s) => navigate(`/local-units/${s}`)}
          />

          {personalities.length > 0 && (
            <div className="p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C]">
              <h3 className="text-sm font-bold mb-3">{lang === 'bn' ? 'জেলার বরেণ্য ব্যক্তিত্ব' : 'Notable Personalities'}</h3>
              <ul className="space-y-3 text-xs">
                {personalities.map((p) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => navigate(`/personalities/${p.slug}`)}
                      className="w-full text-start flex items-center gap-3 group cursor-pointer"
                    >
                      <PersonalityPortrait
                        slug={p.slug}
                        nameBn={p.nameBn}
                        nameEn={p.nameEn}
                        portraitImage={p.portraitImage}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <div className="font-semibold text-stone-900 dark:text-stone-100 group-hover:text-[#14532D] dark:group-hover:text-[#D4AF6A] truncate">
                          {lang === 'bn' ? p.nameBn : p.nameEn}
                        </div>
                        <div className="text-stone-500 line-clamp-1">{lang === 'bn' ? p.roleBn : p.roleEn}</div>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {articles.length > 0 && (
            <div className="p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C]">
              <h3 className="text-sm font-bold mb-3">{lang === 'bn' ? 'সম্পর্কিত প্রবন্ধ' : 'Related Articles'}</h3>
              <ul className="space-y-2 text-xs">
                {articles.map((a) => (
                  <li key={a.id}>
                    <button
                      type="button"
                      onClick={() => navigate(`/articles/${a.slug}`)}
                      className="text-start text-[#14532D] dark:text-[#D4AF6A] hover:underline cursor-pointer"
                    >
                      {lang === 'bn' ? a.titleBn : a.titleEn}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};

// 5. LOCAL UNITS (UPAZILAS, UNIONS, MOUZAS, VILLAGES) DIRECTORY & DETAIL
export const LocalUnitsPage: React.FC = () => {
  const { lang, navigate, setPageSeo } = useApp();
  const [units, setUnits] = useState<LocalUnitItem[]>([]);
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setPageSeo(lang === 'bn' ? 'উপজেলা, ইউনিয়ন, মৌজা ও গ্রাম আর্কাইভ' : 'Upazilas, Unions & Villages Archive');
    fetch('/api/local-units')
      .then((r) => r.json())
      .then(setUnits)
      .finally(() => setLoading(false));
  }, [lang, setPageSeo]);

  const filtered = typeFilter === 'all' ? units : units.filter((u) => u.unitType === typeFilter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Breadcrumbs
        items={[
          { label: lang === 'bn' ? 'হোম' : 'Home', onClick: () => navigate('/') },
          { label: lang === 'bn' ? 'উপজেলা, ইউনিয়ন ও গ্রাম' : 'Upazilas, Unions & Villages' },
        ]}
      />
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-bold mb-2">
            {lang === 'bn' ? 'উপজেলা, ইউনিয়ন, মৌজা ও গ্রাম আর্কাইভ' : 'Upazila, Union, Mouza & Village Archive'}
          </h1>
          <p className="text-sm text-stone-600 dark:text-stone-400">
            {lang === 'bn'
              ? 'ক্ষুদ্রতম গ্রাম থেকে উপজেলা—প্রতিটি জনপদের প্রামাণ্য নামকরণ, পূর্বনাম ও স্থানীয় ঐতিহ্য সংরক্ষণের উন্মুক্ত কাঠামো।'
              : 'Documenting Bangladesh down to the village and mouza level—strictly verified, never fabricated.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/contribute')}
          className="px-4 py-2.5 bg-[#14532D] text-white text-xs font-semibold rounded-lg hover:bg-[#0F3F22] cursor-pointer"
        >
          + {lang === 'bn' ? 'আপনার গ্রামের ইতিহাস জমা দিন' : 'Submit Your Village History'}
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5 mb-6">
        {[
          { id: 'all', bn: 'সকল স্তর', en: 'All Levels' },
          { id: 'upazila', bn: 'উপজেলা', en: 'Upazilas' },
          { id: 'union', bn: 'ইউনিয়ন', en: 'Unions' },
          { id: 'mouza', bn: 'মৌজা (ভূমি একক)', en: 'Mouzas (Cadastral)' },
          { id: 'village', bn: 'গ্রাম / পাড়া', en: 'Villages' },
          { id: 'local_area', bn: 'স্থানীয় এলাকা', en: 'Localities' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setTypeFilter(tab.id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer ${
              typeFilter === tab.id ? 'bg-[#14532D] text-white' : 'bg-stone-200/70 dark:bg-stone-800'
            }`}
          >
            {lang === 'bn' ? tab.bn : tab.en}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="h-48 animate-pulse bg-stone-200 dark:bg-stone-800 rounded-xl" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((u) => (
            <article
              key={u.id}
              onClick={() => navigate(`/local-units/${u.slug}`)}
              className="p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] hover:border-[#14532D] cursor-pointer"
            >
              <div className="text-xs text-stone-500 mb-1 flex items-center justify-between">
                <span className="uppercase">{u.unitType}</span>
                <span>{u.district ? (lang === 'bn' ? `${u.district.nameBn} জেলা` : u.district.nameEn) : ''}</span>
              </div>
              <h2 className="text-lg font-bold mb-1">{lang === 'bn' ? u.nameBn : u.nameEn}</h2>
              {u.previousNames && (
                <p className="text-xs text-[#A17A2F] mb-2">
                  {lang === 'bn' ? 'পূর্বনাম:' : 'Previous:'} {u.previousNames}
                </p>
              )}
              <p className="text-xs text-stone-600 dark:text-stone-400 line-clamp-3 leading-relaxed">
                {u.nameOriginBn || u.establishmentHistoryBn}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export const LocalUnitDetailPage: React.FC<{ slug: string }> = ({ slug }) => {
  const { lang, navigate, setPageSeo } = useApp();
  const [data, setData] = useState<{
    unit: LocalUnitItem;
    parent: LocalUnitItem | null;
    children: LocalUnitItem[];
    district: DistrictItem | null;
    division: DivisionItem | null;
    sources: SourceItem[];
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/local-units/${slug}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        setData(d);
        if (d?.unit) setPageSeo(lang === 'bn' ? d.unit.nameBn : d.unit.nameEn);
      })
      .finally(() => setLoading(false));
  }, [slug, lang, setPageSeo]);

  if (loading) return <div className="max-w-5xl mx-auto px-4 py-16 animate-pulse h-64" />;
  if (!data?.unit) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold mb-2">{lang === 'bn' ? 'স্থান পাওয়া যায়নি' : 'Locality Not Found'}</h1>
        <button type="button" onClick={() => navigate('/local-units')} className="text-sm text-[#14532D] underline cursor-pointer">
          {lang === 'bn' ? 'তালিকায় ফিরে যান' : 'Back to Localities'}
        </button>
      </div>
    );
  }

  const { unit, parent, children, district, division, sources } = data;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Breadcrumbs
        items={[
          { label: lang === 'bn' ? 'বাংলাদেশ' : 'Bangladesh', onClick: () => navigate('/') },
          ...(division ? [{ label: lang === 'bn' ? division.nameBn : division.nameEn, onClick: () => navigate(`/divisions/${division.slug}`) }] : []),
          ...(district ? [{ label: lang === 'bn' ? district.nameBn : district.nameEn, onClick: () => navigate(`/districts/${district.slug}`) }] : []),
          ...(parent ? [{ label: lang === 'bn' ? parent.nameBn : parent.nameEn, onClick: () => navigate(`/local-units/${parent.slug}`) }] : []),
          { label: lang === 'bn' ? unit.nameBn : unit.nameEn },
        ]}
      />

      <header className="pb-6 border-b border-stone-200 dark:border-stone-800 mb-8">
        <div className="text-xs text-stone-500 mb-1.5">
          <span className="uppercase font-semibold text-[#14532D] dark:text-[#D4AF6A]">{unit.unitType}</span>
          {' · '}
          <span>{getEpistemicLabel(unit.foundingStoryEpistemic || 'documented_fact', lang)}</span>
          {unit.alternativeSpellings ? ` · ${lang === 'bn' ? 'বিকল্প বানান:' : 'Alt:'} ${unit.alternativeSpellings}` : ''}
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold">{lang === 'bn' ? unit.nameBn : unit.nameEn}</h1>
        <p className="text-sm text-stone-500 mt-1">{lang === 'bn' ? unit.nameEn : unit.nameBn}</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6 text-sm leading-relaxed">
          {(unit.unitType === 'mouza' || unit.unitType === 'village') && (
            <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-[#F7F4EE] dark:bg-[#17201C] text-xs text-stone-700 dark:text-stone-300">
              <strong className="text-[#14532D] dark:text-[#D4AF6A]">
                {unit.unitType === 'mouza'
                  ? lang === 'bn'
                    ? 'মৌজা বনাম গ্রাম পৃথকীকরণ (BBS স্মল এরিয়া অ্যাটলাস): '
                    : 'Mouza vs. Village Distinction (BBS Small Area Atlas): '
                  : lang === 'bn'
                  ? 'গ্রাম ও মৌজা স্তরবিন্যাস: '
                  : 'Village & Mouza Hierarchy: '}
              </strong>
              {unit.unitType === 'mouza'
                ? lang === 'bn'
                  ? 'মৌজা হলো বাংলাদেশের ভূমি রাজস্ব ও ক্যাডাস্ট্রাল জরিপের একক (JL নম্বরভিত্তিক)। একটি মৌজার অধীনে এক বা একাধিক গ্রাম/পাড়া থাকতে পারে।'
                  : 'A Mouza is Bangladesh’s official land-revenue and cadastral survey unit (with a JL number) and may contain one or more villages.'
                : lang === 'bn'
                ? 'গ্রাম হলো সামাজিক ও বসতিগত একক, যা সাধারণত একটি নির্দিষ্ট মৌজা ও ইউনিয়নের অধীনে অন্তর্ভুক্ত।'
                : 'A Village is a social settlement unit typically located under a specific Mouza and Union.'}
            </div>
          )}
          {unit.verificationStatus && unit.verificationStatus !== 'verified' && (
            <div className="p-4 rounded-xl border border-amber-300/70 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/25 text-xs text-stone-800 dark:text-stone-200 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="font-semibold text-amber-900 dark:text-amber-300">
                  {lang === 'bn' ? 'গবেষণাধীন নথি (Missing Research / Under Verification)' : 'Missing Research / Under Archival Verification'}
                </div>
                <p>
                  {lang === 'bn'
                    ? 'এই অঞ্চলের কিছু ঐতিহাসিক তথ্য এখনো প্রামাণিক উৎসসহ সংকলিত হয়নি। আপনার কাছে নির্ভরযোগ্য দলিল বা তথ্য থাকলে BongoAtlas-এ যুক্ত করতে পারেন।'
                    : 'Some historical fields for this locality are still undergoing archival verification. We never fabricate missing history.'}
                </p>
              </div>
            </div>
          )}
          <div>
            <h2 className="text-lg font-bold mb-1.5">{lang === 'bn' ? 'নামকরণের ইতিহাস' : 'Origin of Name'}</h2>
            <p className="text-stone-700 dark:text-stone-300">{unit.nameOriginBn || t(lang, 'missingInfoNotice')}</p>
          </div>
          <div>
            <h2 className="text-lg font-bold mb-1.5">{lang === 'bn' ? 'প্রতিষ্ঠা ও ঐতিহাসিক পটভূমি' : 'Establishment & Historical Background'}</h2>
            <p className="text-stone-700 dark:text-stone-300">{unit.establishmentHistoryBn || t(lang, 'missingInfoNotice')}</p>
          </div>
          {unit.foundingStoriesBn && (
            <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-[#F7F4EE] dark:bg-[#17201C]">
              <div className="text-xs font-semibold text-[#A17A2F] mb-1">
                {lang === 'bn' ? 'প্রতিষ্ঠার বিবরণ' : 'Founding Account'} · {getEpistemicLabel(unit.foundingStoryEpistemic || 'documented_fact', lang)}
              </div>
              <p className="text-stone-700 dark:text-stone-300">{unit.foundingStoriesBn}</p>
            </div>
          )}
          {unit.landmarksBn && (
            <div>
              <h2 className="text-lg font-bold mb-1.5 flex items-center gap-1.5">
                <Landmark className="w-4 h-4 text-[#14532D]" />
                {lang === 'bn' ? 'ঐতিহাসিক নিদর্শন ও পরিচিত স্থান' : 'Historical Landmarks'}
              </h2>
              <p className="text-stone-700 dark:text-stone-300">{unit.landmarksBn}</p>
            </div>
          )}
          {unit.nearbyRiversBn && (
            <div>
              <h2 className="text-lg font-bold mb-1.5">{lang === 'bn' ? 'নদ-নদী ও ভৌগোলিক পরিবেশ' : 'Nearby Rivers & Geography'}</h2>
              <p className="text-stone-700 dark:text-stone-300">{unit.nearbyRiversBn}</p>
            </div>
          )}
          {children.length > 0 && (
            <div className="pt-4 border-t border-stone-200 dark:border-stone-800">
              <h2 className="text-lg font-bold mb-3">{lang === 'bn' ? 'অধীনস্থ ইউনিয়ন ও গ্রামসমূহ' : 'Constituent Unions & Villages'}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {children.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => navigate(`/local-units/${c.slug}`)}
                    className="text-start p-3.5 rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] hover:border-[#14532D] cursor-pointer"
                  >
                    <div className="text-[11px] uppercase text-stone-500">{c.unitType}</div>
                    <div className="font-semibold">{lang === 'bn' ? c.nameBn : c.nameEn}</div>
                  </button>
                ))}
              </div>
            </div>
          )}
          <SourcesSection sources={sources} lang={lang} onContribute={() => navigate('/contribute')} />
        </div>

        <aside className="lg:col-span-4 space-y-5">
          {unit.latitude != null && unit.longitude != null && (
            <BangladeshMap
              localUnits={[unit]}
              lang={lang}
              center={[unit.latitude, unit.longitude]}
              zoom={11}
              heightClass="h-[260px]"
              showControls={false}
            />
          )}
          <div className="p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] text-xs space-y-2.5">
            <div className="font-bold text-sm">{lang === 'bn' ? 'প্রশাসনিক অবস্থান' : 'Administrative Hierarchy'}</div>
            <div className="flex items-center gap-1.5 text-stone-600 dark:text-stone-400">
              <MapPin className="w-3.5 h-3.5 text-[#14532D]" />
              {division?.nameBn} → {district?.nameBn} → {unit.nameBn}
            </div>
            {unit.previousNames && (
              <div>
                <span className="text-stone-500">{lang === 'bn' ? 'পূর্বনাম: ' : 'Previous Names: '}</span>
                <span className="font-medium">{unit.previousNames}</span>
              </div>
            )}
            <button
              type="button"
              onClick={() => navigate('/contribute')}
              className="w-full mt-3 py-2 bg-[#14532D] text-white font-semibold rounded-lg hover:bg-[#0F3F22] cursor-pointer"
            >
              {lang === 'bn' ? 'এই এলাকার তথ্য সমৃদ্ধ করুন' : 'Contribute Verified Details'}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};
