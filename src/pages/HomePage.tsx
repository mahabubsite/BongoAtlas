import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Compass,
  Globe,
  Map,
  MapPin,
  Search,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatPopulation, getCategoryLabel, t } from '../lib/i18n';
import { prefetchJson } from '../lib/apiCache';
import { MediaImage } from '../components/MediaImage';
import { BangladeshMap } from '../components/BangladeshMap';
import { PersonalityPortrait } from '../components/PersonalityPortrait';

const SUGGESTED_QUERIES = [
  'বাংলাদেশের প্রাচীন রাজধানী',
  'কুমিল্লা জেলার ইতিহাস',
  'মুরাদনগর নামকরণের ইতিহাস',
  'ঢাকার পুরাতন নাম',
  'সোনারগাঁও',
  'ষাটগম্বুজ মসজিদ',
];

export const HomePage: React.FC = () => {
  const { lang, navigate, bootstrap, bootstrapLoading, bootstrapError, setPageSeo } = useApp();
  const [searchText, setSearchText] = useState('');
  const [selectedDivFilter, setSelectedDivFilter] = useState<number | 'all'>('all');
  const [districtFilterText, setDistrictFilterText] = useState('');
  const [placesListExpanded, setPlacesListExpanded] = useState(false);
  const [placesListQuery, setPlacesListQuery] = useState('');
  const [allDistrictsExpanded, setAllDistrictsExpanded] = useState(false);
  const [morePeopleExpanded, setMorePeopleExpanded] = useState(false);

  useEffect(() => {
    setPageSeo(
      lang === 'bn'
        ? 'BongoAtlas — বাংলার প্রতিটি অঞ্চল, প্রতিটি ইতিহাস, প্রতিটি ঐতিহ্য'
        : 'BongoAtlas — Discover Bangladesh. Explore Every Story.',
      t(lang, 'heroSubtitle')
    );
  }, [lang, setPageSeo]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchText.trim()) return;
    navigate(`/search?q=${encodeURIComponent(searchText.trim())}`);
  };

  const divisions = bootstrap?.divisions || [];
  const districts = bootstrap?.districts || [];
  const featuredPlaces = bootstrap?.featuredPlaces || [];
  const allPlaces = bootstrap?.places || [];
  const periods = bootstrap?.periods || [];
  const articles = bootstrap?.articles || [];
  const personalities = bootstrap?.personalities || [];
  const media = bootstrap?.media || [];
  const localUnits = bootstrap?.localUnits || [];

  const filteredDistricts = useMemo(() => {
    return districts.filter((d) => {
      if (selectedDivFilter !== 'all' && d.divisionId !== selectedDivFilter) return false;
      if (districtFilterText.trim()) {
        const q = districtFilterText.toLowerCase();
        return `${d.nameBn} ${d.nameEn} ${d.formerNames || ''}`.toLowerCase().includes(q);
      }
      return true;
    });
  }, [districts, selectedDivFilter, districtFilterText]);

  if (bootstrapLoading && !bootstrap) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10 animate-pulse">
        <div className="h-[460px] rounded-2xl bg-stone-200 dark:bg-stone-800" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-24 rounded-xl bg-stone-200 dark:bg-stone-800" />
          ))}
        </div>
      </div>
    );
  }

  if (bootstrapError && !bootstrap) {
    return (
      <div className="max-w-xl mx-auto px-6 py-24 text-center">
        <h1 className="text-2xl font-bold mb-3">{lang === 'bn' ? 'সংযোগে সাময়িক ত্রুটি' : 'Temporary Connection Issue'}</h1>
        <p className="text-stone-600 dark:text-stone-400 text-sm mb-6">{bootstrapError}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="px-5 py-2.5 bg-[#14532D] text-white text-sm font-medium rounded-lg cursor-pointer"
        >
          {lang === 'bn' ? 'পুনরায় চেষ্টা করুন' : 'Retry'}
        </button>
      </div>
    );
  }

  const leadPlace = featuredPlaces[0];
  const secondaryPlaces = featuredPlaces.slice(1, 5);

  return (
    <div>
      {/* 1. Large Historical Editorial Hero Section */}
      <section className="relative overflow-hidden border-b border-stone-200 dark:border-stone-800">
        <div className="absolute inset-0">
          <img
            src="/src/assets/images/hero_shat_gombuj_1796108702140.jpg"
            alt="ষাটগম্বুজ মসজিদ, বাগেরহাট — বাংলাদেশের ঐতিহ্য"
            referrerPolicy="no-referrer"
            fetchPriority="high"
            decoding="async"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0D1A12]/95 via-[#0D1A12]/70 to-[#0D1A12]/45" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-32">
          <div className="max-w-3xl">
            <p className="text-xs sm:text-sm tracking-widest uppercase text-[#E2C27D] font-medium mb-4">
              {t(lang, 'heroKicker')}
            </p>
            <h1 className="text-3xl sm:text-5xl lg:text-[3.4rem] font-bold text-[#FAF8F4] leading-[1.18] headline-balance mb-5">
              {t(lang, 'heroTitle')}
            </h1>
            <p className="text-base sm:text-lg text-stone-200/90 leading-relaxed max-w-2xl mb-8">
              {t(lang, 'heroSubtitle')}
            </p>

            {/* Main Global Search Bar */}
            <form
              onSubmit={handleSearchSubmit}
              className="flex flex-col sm:flex-row gap-2.5 bg-white/95 dark:bg-[#17201C]/95 p-2 rounded-xl shadow-xl border border-white/20 max-w-2xl"
            >
              <div className="relative flex-1 flex items-center">
                <Search className="w-5 h-5 text-stone-400 ms-3 shrink-0" />
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder={t(lang, 'searchPlaceholder')}
                  className="w-full px-3 py-2.5 text-sm sm:text-base text-stone-900 dark:text-stone-100 bg-transparent focus:outline-none placeholder:text-stone-500"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-2.5 bg-[#14532D] hover:bg-[#0F3F22] text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t(lang, 'searchBtn')}
              </button>
            </form>

            {/* Popular historical queries (unboxed quiet links) */}
            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-stone-300">
              <span className="text-stone-400">{lang === 'bn' ? 'জনপ্রিয় অনুসন্ধান:' : 'Popular:'}</span>
              {SUGGESTED_QUERIES.map((q, idx) => (
                <React.Fragment key={q}>
                  {idx > 0 && <span className="text-stone-500">·</span>}
                  <button
                    type="button"
                    onClick={() => navigate(`/search?q=${encodeURIComponent(q)}`)}
                    className="hover:text-[#E2C27D] underline-offset-4 hover:underline cursor-pointer"
                  >
                    {q}
                  </button>
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Institutional Coverage Strip */}
      <section className="border-b border-stone-200 dark:border-stone-800 bg-white dark:bg-[#151D1A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <button
            type="button"
            onClick={() => navigate('/divisions')}
            className="text-start group cursor-pointer"
          >
            <div className="text-2xl sm:text-3xl font-bold font-mono-num text-[#14532D] dark:text-[#D4AF6A]">
              {bootstrap?.stats.divisions || 8}
            </div>
            <div className="text-sm font-medium text-stone-800 dark:text-stone-200 group-hover:text-[#14532D]">
              {lang === 'bn' ? 'প্রশাসনিক বিভাগ' : 'Administrative Divisions'}
            </div>
            <div className="text-xs text-stone-500 mt-0.5">
              {lang === 'bn' ? 'ঢাকা থেকে ময়মনসিংহ' : 'Complete divisional archives'}
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('/districts')}
            className="text-start group cursor-pointer"
          >
            <div className="text-2xl sm:text-3xl font-bold font-mono-num text-[#14532D] dark:text-[#D4AF6A]">
              {bootstrap?.stats.districts || 64}
            </div>
            <div className="text-sm font-medium text-stone-800 dark:text-stone-200 group-hover:text-[#14532D]">
              {lang === 'bn' ? 'সকল ৬৪টি জেলা' : 'All 64 Districts'}
            </div>
            <div className="text-xs text-stone-500 mt-0.5">
              {lang === 'bn' ? 'নামকরণ, ইতিহাস ও ভূগোল' : 'Structured historical profiles'}
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('/places')}
            className="text-start group cursor-pointer"
          >
            <div className="text-2xl sm:text-3xl font-bold font-mono-num text-[#14532D] dark:text-[#D4AF6A]">
              {bootstrap?.stats.places || 12}+
            </div>
            <div className="text-sm font-medium text-stone-800 dark:text-stone-200 group-hover:text-[#14532D]">
              {lang === 'bn' ? 'ঐতিহাসিক ও প্রত্নস্থল' : 'Heritage & Monuments'}
            </div>
            <div className="text-xs text-stone-500 mt-0.5">
              {lang === 'bn' ? 'ইউনেস্কো ও জাতীয় পুরাকীর্তি' : 'UNESCO & protected sites'}
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('/history')}
            className="text-start group cursor-pointer"
          >
            <div className="text-2xl sm:text-3xl font-bold font-mono-num text-[#14532D] dark:text-[#D4AF6A]">
              {bootstrap?.stats.periods || 11}
            </div>
            <div className="text-sm font-medium text-stone-800 dark:text-stone-200 group-hover:text-[#14532D]">
              {lang === 'bn' ? 'ঐতিহাসিক যুগ ও সময়রেখা' : 'National Historical Eras'}
            </div>
            <div className="text-xs text-stone-500 mt-0.5">
              {lang === 'bn' ? 'খ্রি.পূ. ৪র্থ শতক – বর্তমান' : '4th Century BCE – Present'}
            </div>
          </button>
        </div>
      </section>

      {/* 3. Featured Historical Destinations (Editorial 3-Tier Salience) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#A17A2F] font-semibold mb-1.5">
              {lang === 'bn' ? 'নির্বাচিত পুরাকীর্তি সংগ্রহ' : 'Curated Heritage Exhibition'}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100">
              {t(lang, 'featuredDestinations')}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/places')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#14532D] dark:text-[#D4AF6A] hover:underline cursor-pointer"
          >
            {t(lang, 'viewAll')}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {leadPlace && (
            <article
              onClick={() => navigate(`/places/${leadPlace.slug}`)}
              onMouseEnter={() => prefetchJson(`/api/places/${leadPlace.slug}?lang=${lang}`)}
              className="lg:col-span-6 group cursor-pointer flex flex-col border border-stone-200 dark:border-stone-800 rounded-xl overflow-hidden bg-white dark:bg-[#171F1C]"
            >
              <MediaImage
                src={leadPlace.coverImage}
                alt={lang === 'bn' ? leadPlace.nameBn : leadPlace.nameEn}
                aspectClass="aspect-[16/10]"
                priority
                className="group-hover:[&_img]:scale-[1.03]"
              />
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-xs text-stone-500 dark:text-stone-400 mb-2">
                    <span>{getCategoryLabel(leadPlace.category, lang)}</span>
                    <span className="mx-1.5">·</span>
                    <span>{lang === 'bn' ? leadPlace.establishedPeriodBn : leadPlace.establishedPeriodEn}</span>
                  </div>
                  <h3 className="text-2xl font-bold text-stone-900 dark:text-stone-100 group-hover:text-[#14532D] dark:group-hover:text-[#D4AF6A] transition-colors mb-3">
                    {lang === 'bn' ? leadPlace.nameBn : leadPlace.nameEn}
                  </h3>
                  <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
                    {lang === 'bn' ? leadPlace.summaryBn : leadPlace.summaryEn}
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between text-xs text-stone-500">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#991B1B]" />
                    {lang === 'bn' ? leadPlace.exactLocationBn : leadPlace.exactLocationEn}
                  </span>
                  <span className="font-medium text-[#14532D] dark:text-[#D4AF6A]">
                    {lang === 'bn' ? 'পূর্ণ ইতিহাস →' : 'Read Monograph →'}
                  </span>
                </div>
              </div>
            </article>
          )}

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {secondaryPlaces.map((place) => (
              <article
                key={place.id}
                onClick={() => navigate(`/places/${place.slug}`)}
                onMouseEnter={() => prefetchJson(`/api/places/${place.slug}?lang=${lang}`)}
                className="group cursor-pointer flex flex-col border border-stone-200 dark:border-stone-800 rounded-xl overflow-hidden bg-white dark:bg-[#171F1C]"
              >
                <MediaImage
                  src={place.coverImage}
                  alt={lang === 'bn' ? place.nameBn : place.nameEn}
                  aspectClass="aspect-[4/3]"
                  className="group-hover:[&_img]:scale-[1.03]"
                />
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="text-[11px] text-stone-500 dark:text-stone-400 mb-1">
                      {getCategoryLabel(place.category, lang)} ·{' '}
                      {lang === 'bn' ? place.establishedPeriodBn?.split('(')[0] : place.establishedPeriodEn?.split('(')[0]}
                    </div>
                    <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 group-hover:text-[#14532D] dark:group-hover:text-[#D4AF6A] transition-colors mb-1.5">
                      {lang === 'bn' ? place.nameBn : place.nameEn}
                    </h3>
                    <p className="text-xs text-stone-600 dark:text-stone-400 line-clamp-2 leading-relaxed">
                      {lang === 'bn' ? place.summaryBn : place.summaryEn}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Collapsible Quick-Access Directory of All Historical Places (Minimized by Default) */}
        {allPlaces.length > 5 && (
          <div className="mt-8 pt-6 border-t border-stone-200 dark:border-stone-800">
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C]">
              <button
                type="button"
                onClick={() => setPlacesListExpanded((v) => !v)}
                className="flex items-center gap-2.5 text-start cursor-pointer group flex-1 min-w-0"
              >
                <span className="w-7 h-7 rounded-lg bg-[#14532D]/10 dark:bg-[#D4AF6A]/15 text-[#14532D] dark:text-[#D4AF6A] flex items-center justify-center shrink-0">
                  {placesListExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-stone-900 dark:text-stone-100 group-hover:text-[#14532D] dark:group-hover:text-[#D4AF6A]">
                    {lang === 'bn'
                      ? `সকল ঐতিহাসিক স্থান ও পুরাকীর্তি তালিকা (${allPlaces.length}টি)`
                      : `Complete Directory of Historical Places (${allPlaces.length})`}
                  </div>
                  <div className="text-xs text-stone-500">
                    {placesListExpanded
                      ? lang === 'bn'
                        ? 'তালিকা সংক্ষিপ্ত করতে এখানে ক্লিক করুন'
                        : 'Click to collapse the full index'
                      : lang === 'bn'
                      ? 'সকল স্থানের দ্রুত সূচি দেখতে ক্লিক করে খুলুন'
                      : 'Minimized for clean reading — click to expand all sites'}
                  </div>
                </div>
              </button>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setPlacesListExpanded((v) => !v)}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
                >
                  {placesListExpanded
                    ? lang === 'bn'
                      ? 'সংক্ষিপ্ত করুন'
                      : 'Minimize'
                    : lang === 'bn'
                    ? 'তালিকা খুলুন'
                    : 'Expand List'}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/places')}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#14532D] text-white hover:bg-[#0F3F22] cursor-pointer"
                >
                  {lang === 'bn' ? 'সকল স্থান →' : 'All Places →'}
                </button>
              </div>
            </div>

            {placesListExpanded && (
              <div className="mt-3 p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-[#FAF8F4] dark:bg-[#131A17] space-y-3">
                <div className="relative max-w-sm">
                  <Search className="w-3.5 h-3.5 text-stone-400 absolute start-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={placesListQuery}
                    onChange={(e) => setPlacesListQuery(e.target.value)}
                    placeholder={lang === 'bn' ? 'তালিকা থেকে স্থান খুঁজুন...' : 'Filter sites by name...'}
                    className="w-full ps-8 pe-3 py-1.5 text-xs bg-white dark:bg-[#171F1C] border border-stone-200 dark:border-stone-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                  />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 max-h-[380px] overflow-y-auto pr-1">
                  {allPlaces
                    .filter((pl) => {
                      if (!placesListQuery.trim()) return true;
                      const q = placesListQuery.toLowerCase();
                      return `${pl.nameBn} ${pl.nameEn} ${pl.exactLocationBn || ''}`.toLowerCase().includes(q);
                    })
                    .map((pl) => (
                      <button
                        key={pl.id}
                        type="button"
                        onMouseEnter={() => prefetchJson(`/api/places/${pl.slug}?lang=${lang}`)}
                        onClick={() => navigate(`/places/${pl.slug}`)}
                        className="text-start px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] hover:border-[#14532D] transition-colors cursor-pointer group"
                      >
                        <div className="text-xs font-bold text-stone-900 dark:text-stone-100 group-hover:text-[#14532D] dark:group-hover:text-[#D4AF6A] truncate">
                          {lang === 'bn' ? pl.nameBn : pl.nameEn}
                        </div>
                        <div className="text-[11px] text-stone-500 truncate mt-0.5">
                          {getCategoryLabel(pl.category, lang)}
                        </div>
                      </button>
                    ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* 4. Explore Bangladesh by 8 Divisions */}
      <section className="bg-[#F3EFE6] dark:bg-[#131B18] border-y border-stone-200 dark:border-stone-800 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs uppercase tracking-widest text-[#14532D] dark:text-[#C59B48] font-semibold mb-1.5">
                {lang === 'bn' ? 'প্রশাসনিক ও ভৌগোলিক কাঠামো' : 'Administrative Hierarchy'}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold">{t(lang, 'exploreDivisions')}</h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/divisions')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#14532D] dark:text-[#D4AF6A] hover:underline cursor-pointer"
            >
              {lang === 'bn' ? 'সকল ৮টি বিভাগ দেখুন' : 'View all 8 divisions'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {divisions.map((div, index) => (
              <button
                key={div.id}
                type="button"
                onClick={() => navigate(`/divisions/${div.slug}`)}
                onMouseEnter={() => prefetchJson(`/api/divisions/${div.slug}?lang=${lang}`)}
                className="text-start p-5 rounded-xl border border-stone-200/90 dark:border-stone-800 bg-white dark:bg-[#17201C] hover:border-[#14532D] dark:hover:border-[#C59B48] transition-colors flex flex-col justify-between cursor-pointer group"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-stone-500 font-mono-num mb-2">
                    <span>{String(index + 1).padStart(2, '0')}</span>
                    <span>
                      {div.districtCount} {lang === 'bn' ? 'জেলা' : 'Districts'}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-stone-900 dark:text-stone-100 group-hover:text-[#14532D] dark:group-hover:text-[#D4AF6A]">
                    {lang === 'bn' ? div.nameBn : div.nameEn}
                  </h3>
                  <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                    {lang === 'bn' ? div.nameEn : div.nameBn} · {lang === 'bn' ? 'প্রতিষ্ঠা' : 'Est.'} {div.establishedYear}
                  </p>
                  <p className="text-xs text-stone-600 dark:text-stone-300 mt-3 line-clamp-3 leading-relaxed">
                    {lang === 'bn' ? div.historicalBackgroundBn : div.historicalBackgroundEn}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between text-xs text-stone-500">
                  <span className="font-mono-num">
                    {formatPopulation(div.population, lang)}
                  </span>
                  <span className="text-[#14532D] dark:text-[#D4AF6A] font-medium">
                    {lang === 'bn' ? 'অন্বেষণ →' : 'Explore →'}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Interactive Bangladesh Map Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#A17A2F] font-semibold mb-1.5">
              {lang === 'bn' ? 'ভৌগোলিক অন্বেষণ ব্যবস্থা' : 'Geospatial Heritage Atlas'}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold">{t(lang, 'interactiveMapTitle')}</h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/map')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#14532D] dark:text-[#D4AF6A] hover:underline cursor-pointer"
          >
            {lang === 'bn' ? 'পূর্ণ-স্ক্রিন মানচিত্র খুলুন' : 'Open Full-Screen Map'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <BangladeshMap
          divisions={divisions}
          districts={districts}
          localUnits={localUnits}
          places={allPlaces}
          periods={periods}
          lang={lang}
          heightClass="h-[460px]"
          onSelectDistrict={(slug) => navigate(`/districts/${slug}`)}
          onSelectPlace={(slug) => navigate(`/places/${slug}`)}
          onSelectLocalUnit={(slug) => navigate(`/local-units/${slug}`)}
        />
      </section>

      {/* 6. Explore All 64 Districts Interactive Directory */}
      <section className="bg-white dark:bg-[#141C19] border-y border-stone-200 dark:border-stone-800 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs uppercase tracking-widest text-[#14532D] dark:text-[#C59B48] font-semibold mb-1.5">
                {lang === 'bn' ? 'বাংলাদেশের ৬৪ জেলার পূর্ণাঙ্গ নির্দেশিকা' : 'Complete 64-District Gazetteer'}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold">{t(lang, 'explore64Districts')}</h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={districtFilterText}
                onChange={(e) => setDistrictFilterText(e.target.value)}
                placeholder={lang === 'bn' ? 'জেলার নাম লিখুন...' : 'Filter districts...'}
                className="px-3.5 py-2 text-xs bg-[#FAF8F4] dark:bg-[#1C2622] border border-stone-200 dark:border-stone-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14532D]"
              />
              <button
                type="button"
                onClick={() => navigate('/local-units')}
                className="px-3.5 py-2 text-xs font-medium border border-stone-300 dark:border-stone-700 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
              >
                {lang === 'bn' ? 'উপজেলা ও গ্রাম দেখুন' : 'Upazilas & Villages'}
              </button>
            </div>
          </div>

          {/* Division Filter Tabs (Mobile Horizontal Scroll) */}
          <div className="flex items-center gap-1.5 mb-6 overflow-x-auto no-scrollbar pb-1">
            <button
              type="button"
              onClick={() => setSelectedDivFilter('all')}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedDivFilter === 'all'
                  ? 'bg-[#14532D] text-white'
                  : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700'
              }`}
            >
              {lang === 'bn' ? `সকল (${districts.length})` : `All (${districts.length})`}
            </button>
            {divisions.map((div) => (
              <button
                key={div.id}
                type="button"
                onClick={() => setSelectedDivFilter(div.id)}
                className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedDivFilter === div.id
                    ? 'bg-[#14532D] text-white'
                    : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700'
                }`}
              >
                {lang === 'bn' ? div.nameBn.replace(' বিভাগ', '') : div.nameEn.replace(' Division', '')}
              </button>
            ))}
          </div>

          {/* 64 District Compact Directory Grid (12 shown by default when viewing All; expandable cleanly) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
            {(selectedDivFilter === 'all' && !districtFilterText.trim() && !allDistrictsExpanded
              ? filteredDistricts.slice(0, 12)
              : filteredDistricts
            ).map((dist) => (
              <button
                key={dist.id}
                type="button"
                onClick={() => navigate(`/districts/${dist.slug}`)}
                onMouseEnter={() => prefetchJson(`/api/districts/${dist.slug}?lang=${lang}`)}
                className="text-start px-3.5 py-2.5 rounded-lg border border-stone-200 dark:border-stone-800 bg-[#FAF8F4] dark:bg-[#17201C] hover:border-[#14532D] dark:hover:border-[#C59B48] transition-colors cursor-pointer group"
              >
                <div className="text-sm font-semibold text-stone-900 dark:text-stone-100 group-hover:text-[#14532D] dark:group-hover:text-[#D4AF6A] truncate">
                  {lang === 'bn' ? dist.nameBn : dist.nameEn}
                </div>
                <div className="text-[11px] text-stone-500 dark:text-stone-400 truncate mt-0.5">
                  {lang === 'bn' ? dist.nameEn : dist.nameBn} · {dist.establishedYear}
                </div>
              </button>
            ))}
          </div>

          {selectedDivFilter === 'all' && !districtFilterText.trim() && filteredDistricts.length > 12 && (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setAllDistrictsExpanded((v) => !v)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border border-stone-300 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#17201C] hover:border-[#14532D] cursor-pointer"
              >
                {allDistrictsExpanded ? (
                  <>
                    <ChevronUp className="w-3.5 h-3.5" />
                    {lang === 'bn' ? 'সংক্ষিপ্ত করুন' : 'Show Fewer Districts'}
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-3.5 h-3.5" />
                    {lang === 'bn'
                      ? `সকল ${filteredDistricts.length}টি জেলা দেখুন`
                      : `Show All ${filteredDistricts.length} Districts`}
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => navigate('/districts')}
                className="text-xs font-semibold text-[#14532D] dark:text-[#D4AF6A] hover:underline cursor-pointer"
              >
                {lang === 'bn' ? '৬৪ জেলার পূর্ণ ডিরেক্টরি →' : 'Open Full 64-District Page →'}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 7. National Historical Timeline Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#991B1B] dark:text-[#E2877E] font-semibold mb-1.5">
              {lang === 'bn' ? 'কালানুক্রমিক জাতীয় ইতিহাস' : 'Chronological National History'}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold">{t(lang, 'timelineTitle')}</h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/history')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#14532D] dark:text-[#D4AF6A] hover:underline cursor-pointer"
          >
            {lang === 'bn' ? 'পূর্ণ সময়রেখা ও ঘটনাপ্রবাহ' : 'Explore Full Timeline'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {periods.slice(0, 6).map((p, idx) => (
            <button
              key={p.id}
              type="button"
              onClick={() => navigate(`/history?period=${p.slug}`)}
              className="text-start p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] hover:border-[#14532D] transition-colors cursor-pointer"
            >
              <div className="text-xs font-mono-num text-[#A17A2F] font-medium mb-1">
                {String(idx + 1).padStart(2, '0')} / {lang === 'bn' ? p.yearRangeBn : p.yearRangeEn}
              </div>
              <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 mb-2">
                {lang === 'bn' ? p.nameBn : p.nameEn}
              </h3>
              <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed line-clamp-3">
                {lang === 'bn' ? p.summaryBn : p.summaryEn}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* 8. Regional Stories & Famous Personalities */}
      <section className="bg-[#F3EFE6] dark:bg-[#131B18] border-y border-stone-200 dark:border-stone-800 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Articles & Regional Stories */}
          <div className="lg:col-span-7">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">{t(lang, 'articlesTitle')}</h2>
              <button
                type="button"
                onClick={() => navigate('/archive')}
                className="text-xs font-medium text-[#14532D] dark:text-[#D4AF6A] hover:underline cursor-pointer"
              >
                {t(lang, 'viewAll')} →
              </button>
            </div>
            <div className="divide-y divide-stone-200 dark:divide-stone-800 border-y border-stone-200 dark:border-stone-800">
              {articles.slice(0, 4).map((art) => (
                <article
                  key={art.id}
                  onClick={() => navigate(`/articles/${art.slug}`)}
                  className="py-5 flex flex-col sm:flex-row gap-4 cursor-pointer group"
                >
                  <div className="sm:w-36 shrink-0">
                    <MediaImage
                      src={art.coverImage}
                      alt={lang === 'bn' ? art.titleBn : art.titleEn}
                      aspectClass="aspect-[4/3]"
                      className="rounded-lg"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs text-stone-500 dark:text-stone-400 mb-1">
                      <span>{art.contentType.replace('_', ' ')}</span>
                      <span className="mx-1.5">·</span>
                      <span>{art.authorCredit || 'বাংলার ইতিহাস'}</span>
                    </div>
                    <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 group-hover:text-[#14532D] dark:group-hover:text-[#D4AF6A] mb-1.5">
                      {lang === 'bn' ? art.titleBn : art.titleEn}
                    </h3>
                    <p className="text-xs text-stone-600 dark:text-stone-400 line-clamp-2 leading-relaxed">
                      {lang === 'bn' ? art.excerptBn : art.excerptEn}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Historical Personalities */}
          <div className="lg:col-span-5">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">{t(lang, 'personalitiesTitle')}</h2>
              <button
                type="button"
                onClick={() => navigate('/personalities')}
                className="text-xs font-medium text-[#14532D] dark:text-[#D4AF6A] hover:underline cursor-pointer"
              >
                {t(lang, 'viewAll')} →
              </button>
            </div>
            <div className="space-y-3">
              {personalities.slice(0, 6).map((person) => (
                <button
                  key={person.id}
                  type="button"
                  onClick={() => navigate(`/personalities/${person.slug}`)}
                  onMouseEnter={() => prefetchJson(`/api/personalities/${person.slug}`)}
                  className="w-full text-start p-3.5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#17201C] hover:border-[#14532D] transition-colors cursor-pointer flex items-start gap-3.5 group"
                >
                  <PersonalityPortrait
                    slug={person.slug}
                    nameBn={person.nameBn}
                    nameEn={person.nameEn}
                    portraitImage={person.portraitImage}
                    size="sm"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 group-hover:text-[#14532D] dark:group-hover:text-[#D4AF6A] truncate">
                        {lang === 'bn' ? person.nameBn : person.nameEn}
                      </h3>
                      <span className="text-[11px] font-mono-num text-stone-500 shrink-0">
                        {lang === 'bn' ? person.lifespanBn : person.lifespanEn}
                      </span>
                    </div>
                    <p className="text-xs text-[#14532D] dark:text-[#D4AF6A] mt-0.5 truncate">
                      {lang === 'bn' ? person.roleBn : person.roleEn}
                    </p>
                    <p className="text-xs text-stone-600 dark:text-stone-400 mt-1 line-clamp-2">
                      {lang === 'bn' ? person.biographyBn : person.biographyEn}
                    </p>
                  </div>
                </button>
              ))}
            </div>
            {personalities.length > 6 && (
              <div className="mt-4 pt-3 border-t border-stone-200 dark:border-stone-800">
                <button
                  type="button"
                  onClick={() => setMorePeopleExpanded((v) => !v)}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#17201C] hover:border-[#14532D] text-xs font-semibold text-stone-700 dark:text-stone-200 cursor-pointer"
                >
                  <span>
                    {lang === 'bn'
                      ? `আরও ${personalities.length - 6} জন বরেণ্য ব্যক্তিত্ব (${personalities.length} জনের তালিকা)`
                      : `Show ${personalities.length - 6} More Historical Figures (${personalities.length} total)`}
                  </span>
                  {morePeopleExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                {morePeopleExpanded && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5 max-h-56 overflow-y-auto p-2 rounded-lg bg-white/70 dark:bg-[#17201C]/70 border border-stone-200 dark:border-stone-800">
                    {personalities.slice(6).map((person) => (
                      <button
                        key={person.id}
                        type="button"
                        onMouseEnter={() => prefetchJson(`/api/personalities/${person.slug}`)}
                        onClick={() => navigate(`/personalities/${person.slug}`)}
                        className="px-2.5 py-1 text-xs rounded-lg bg-white dark:bg-[#17201C] border border-stone-200 dark:border-stone-800 hover:border-[#14532D] text-stone-800 dark:text-stone-200 cursor-pointer transition-colors"
                      >
                        {lang === 'bn' ? person.nameBn : person.nameEn}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 8b. Travel Companion & Interactive History Quiz Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Travel & Tourism Platform Card */}
          <div className="lg:col-span-7 p-7 sm:p-8 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] flex flex-col justify-between">
            <div>
              <p className="text-xs uppercase tracking-widest text-[#14532D] dark:text-[#D4AF6A] font-semibold mb-2 inline-flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5" />
                {lang === 'bn' ? 'আন্তর্জাতিক ভ্রমণ ও পর্যটন গাইড' : 'Bangladesh Travel & Tourism Companion'}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold mb-3">
                {lang === 'bn'
                  ? 'বাংলাদেশ ভ্রমণ পরিকল্পনা করুন — ঐতিহ্য, সুন্দরবন, পাহাড় ও সমুদ্র'
                  : 'Plan Your Journey Across Bangladesh’s Heritage, Coast & Hills'}
              </h2>
              <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed mb-6">
                {lang === 'bn'
                  ? '১৫টি ভ্রমণ বিভাগ, ঋতুভিত্তিক সুপারিশ, ইন্টারঅ্যাক্টিভ বহুদিনের ট্রিপ প্ল্যানার (রুট ম্যাপ ও দূরত্ব হিসাবসহ) এবং বিদেশি পর্যটকদের জন্য যাচাইকৃত জরুরি সহায়তা ও বাংলা ফ্রেজবুক।'
                  : 'Explore 15 destination categories, seasonal highlights, our interactive multi-day Trip Planner with live route mapping, and the Foreign Visitor Support Center with verified official references.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => navigate('/travel')}
                onMouseEnter={() => prefetchJson('/api/travel/destinations')}
                className="px-4 py-2.5 bg-[#14532D] hover:bg-[#0F3F22] text-white text-xs sm:text-sm font-semibold rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Compass className="w-4 h-4" />
                {lang === 'bn' ? 'ভ্রমণ গন্তব্য দেখুন' : 'Explore Destinations'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/travel/planner')}
                className="px-4 py-2.5 border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs sm:text-sm font-semibold rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Map className="w-4 h-4" />
                {lang === 'bn' ? 'ট্রিপ প্ল্যানার' : 'Trip Planner'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/travel/foreign-visitors')}
                onMouseEnter={() => prefetchJson('/api/travel/foreign-visitor-guide')}
                className="px-4 py-2.5 border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs sm:text-sm font-semibold rounded-lg cursor-pointer"
              >
                {lang === 'bn' ? 'বিদেশি পর্যটক গাইড' : 'Foreign Visitor Guide'}
              </button>
            </div>
          </div>

          {/* Interactive History Quiz Platform Card */}
          <div className="lg:col-span-5 p-7 sm:p-8 rounded-2xl border border-[#14532D]/20 dark:border-stone-800 bg-[#F3EFE6] dark:bg-[#141E1A] flex flex-col justify-between">
            <div>
              <p className="text-xs uppercase tracking-widest text-[#991B1B] dark:text-[#E2C27D] font-semibold mb-2 inline-flex items-center gap-1.5">
                <Trophy className="w-3.5 h-3.5" />
                {lang === 'bn' ? 'ইতিহাস কুইজ ও শিক্ষণ প্ল্যাটফর্ম' : 'Interactive History Quiz'}
              </p>
              <h2 className="text-2xl font-bold mb-2.5">
                {lang === 'bn' ? 'বাংলাদেশের ইতিহাস কতটা জানেন? পরীক্ষা দিন!' : 'Test Your Knowledge of Bangladesh History'}
              </h2>
              <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed mb-5">
                {lang === 'bn'
                  ? '১৮টি ঐতিহাসিক বিভাগ, ৫টি কঠিনতার স্তর, দৈনিক চ্যালেঞ্জ, সময়রেখা বিন্যাস এবং প্রতিটি প্রশ্নের সাথে প্রামাণ্য ব্যাখ্যা ও সূত্র।'
                  : '18 categories, 5 difficulty tiers, Daily Challenge, Timeline Ordering, XP & Badges — every question backed by verified historical explanations.'}
              </p>
              <div className="grid grid-cols-3 gap-2 mb-6 text-center">
                <div className="p-2.5 rounded-lg bg-white/80 dark:bg-[#192420] border border-stone-200 dark:border-stone-800">
                  <div className="text-lg font-bold font-mono-num text-[#14532D] dark:text-[#D4AF6A]">18</div>
                  <div className="text-[11px] text-stone-500">{lang === 'bn' ? 'বিভাগ' : 'Categories'}</div>
                </div>
                <div className="p-2.5 rounded-lg bg-white/80 dark:bg-[#192420] border border-stone-200 dark:border-stone-800">
                  <div className="text-lg font-bold font-mono-num text-[#14532D] dark:text-[#D4AF6A]">9</div>
                  <div className="text-[11px] text-stone-500">{lang === 'bn' ? 'গেম মোড' : 'Game Modes'}</div>
                </div>
                <div className="p-2.5 rounded-lg bg-white/80 dark:bg-[#192420] border border-stone-200 dark:border-stone-800">
                  <div className="text-lg font-bold font-mono-num text-[#14532D] dark:text-[#D4AF6A]">XP</div>
                  <div className="text-[11px] text-stone-500">{lang === 'bn' ? 'লিডারবোর্ড' : 'Leaderboard'}</div>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('/quiz')}
              onMouseEnter={() => prefetchJson('/api/quiz/hub')}
              className="w-full py-3 bg-[#14532D] hover:bg-[#0F3F22] text-white text-sm font-semibold rounded-lg inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Award className="w-4 h-4" />
              {lang === 'bn' ? 'দৈনিক কুইজ ও লিডারবোর্ড খেলুন' : 'Play Daily Quiz & Challenge'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 9. Old Bangladesh Photo Archive + AI Assistant & Community Contribution Callouts */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
        {/* Archival Photo Spotlight */}
        <div>
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs uppercase tracking-widest text-[#A17A2F] font-semibold mb-1">
                {lang === 'bn' ? 'দৃশ্যমান ইতিহাস সংগ্রহশালা' : 'Visual Heritage Collection'}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold">{t(lang, 'archiveTitle')}</h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/archive')}
              className="text-sm font-medium text-[#14532D] dark:text-[#D4AF6A] hover:underline cursor-pointer"
            >
              {lang === 'bn' ? 'সম্পূর্ণ আর্কাইভ দেখুন →' : 'Browse Full Archive →'}
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {media.slice(0, 3).map((m) => (
              <figure
                key={m.id}
                onClick={() => navigate('/archive')}
                className="cursor-pointer group border border-stone-200 dark:border-stone-800 rounded-xl overflow-hidden bg-white dark:bg-[#171F1C]"
              >
                <MediaImage
                  src={m.url}
                  alt={lang === 'bn' ? m.titleBn : m.titleEn}
                  aspectClass="aspect-[16/10]"
                  className="group-hover:[&_img]:scale-[1.03]"
                />
                <figcaption className="p-4">
                  <div className="text-[11px] text-stone-500 mb-1">
                    {m.collectionName} · {m.captureYear}
                  </div>
                  <div className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                    {lang === 'bn' ? m.titleBn : m.titleEn}
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        {/* BongoAtlas National Master Directory & Culture/Nature Strip */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="p-6 rounded-xl border border-stone-200 dark:border-stone-800 bg-[#F7F4EE] dark:bg-[#151D1A] flex flex-col justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-widest text-[#14532D] dark:text-[#C59B48] font-semibold mb-1.5">
                BongoAtlas · {lang === 'bn' ? 'জাতীয় মাস্টার সূচি' : 'National Master Directory'}
              </p>
              <h3 className="text-xl font-bold text-stone-900 dark:text-stone-100">
                {lang === 'bn'
                  ? '৮ বিভাগ, ৬৪ জেলা ও ৯০,০৪৯ গ্রামের গবেষণা সূচি'
                  : '8 Divisions, 64 Districts & National Research Coverage'}
              </h3>
              <p className="text-sm text-stone-600 dark:text-stone-400 mt-1.5 leading-relaxed">
                {lang === 'bn'
                  ? 'উপজেলা, ইউনিয়ন, মৌজা ও গ্রাম স্তরবিন্যাস, সরাসরি ডেটাবেস কভারেজ পরিসংখ্যান এবং ৬টি সরকারি ও প্রামাণিক গবেষণা উৎসের পূর্ণাঙ্গ তালিকা দেখুন।'
                  : 'Inspect live database coverage against the BBS 2022 census baseline, Mouza vs. Village hierarchy, A–Z heritage categories, and authoritative sources.'}
              </p>
            </div>
            <div>
              <button
                type="button"
                onClick={() => navigate('/directory')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14532D] dark:text-[#D4AF6A] hover:underline cursor-pointer"
              >
                {lang === 'bn' ? 'জাতীয় মাস্টার ডিরেক্টরি খুলুন' : 'Open National Master Directory'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="p-6 rounded-xl border border-stone-200 dark:border-stone-800 bg-[#F7F4EE] dark:bg-[#151D1A] flex flex-col justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-widest text-[#991B1B] dark:text-[#E2877E] font-semibold mb-1.5">
                {lang === 'bn' ? 'সংস্কৃতি, জনগোষ্ঠী ও ভূগোল' : 'Culture, Communities & Geography'}
              </p>
              <h3 className="text-xl font-bold text-stone-900 dark:text-stone-100">
                {lang === 'bn'
                  ? 'ক্ষুদ্র নৃগোষ্ঠী, বাউল-জামদানি ও বদ্বীপের প্রাকৃতিক ইতিহাস'
                  : 'Ethnic Communities, Baul-Jamdani & Bengal Delta History'}
              </h3>
              <p className="text-sm text-stone-600 dark:text-stone-400 mt-1.5 leading-relaxed">
                {lang === 'bn'
                  ? 'চাকমা-মারমা-গারো-সাঁওতাল সংস্কৃতি, লোকসংগীত, নকশিকাঁথা, পহেলা বৈশাখ, নদ-নদী ও ঐতিহাসিক জলবায়ু দুর্যোগের প্রামাণিক অধ্যায় পড়ুন।'
                  : 'Explore Bangladesh’s indigenous peoples, UNESCO Baul and Jamdani traditions, seasonal festivals, major rivers, and delta climate history.'}
              </p>
            </div>
            <div>
              <button
                type="button"
                onClick={() => navigate('/culture')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14532D] dark:text-[#D4AF6A] hover:underline cursor-pointer"
              >
                {lang === 'bn' ? 'সংস্কৃতি ও প্রাকৃতিক ইতিহাস পড়ুন' : 'Explore Culture & Natural History'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* AI Assistant & Village Contribution Two-Column Strip */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-7 rounded-xl border border-stone-200 dark:border-stone-800 bg-[#14532D] text-white flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 text-xs text-[#E2C27D] uppercase tracking-wider mb-3">
                <Sparkles className="w-4 h-4" />
                {lang === 'bn' ? 'তথ্যসূত্রভিত্তিক এআই গবেষণা সহায়ক' : 'Database-Grounded AI Assistant'}
              </div>
              <h3 className="text-2xl font-bold mb-2">{t(lang, 'aiAssistantTitle')}</h3>
              <p className="text-sm text-stone-200 leading-relaxed mb-6">
                {lang === 'bn'
                  ? 'বাংলাদেশের প্রাচীন রাজধানী, যেকোনো জেলা, উপজেলা বা ঐতিহাসিক ঘটনা সম্পর্কে বাংলা বা ইংরেজিতে প্রশ্ন করুন—যাচাইকৃত বিশ্বকোষের সূত্রসহ উত্তর পান।'
                  : 'Ask questions in Bangla, English, or any supported language and receive scholarly answers grounded in our verified historical database.'}
              </p>
            </div>
            <div>
              <button
                type="button"
                onClick={() => navigate('/assistant')}
                className="px-5 py-2.5 bg-white text-[#14532D] text-sm font-semibold rounded-lg hover:bg-stone-100 transition-colors cursor-pointer inline-flex items-center gap-2"
              >
                <Compass className="w-4 h-4" />
                {lang === 'bn' ? 'ইতিহাস সহায়ক চালু করুন' : 'Launch AI History Assistant'}
              </button>
            </div>
          </div>

          <div className="p-7 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 text-xs text-[#A17A2F] uppercase tracking-wider font-semibold mb-3">
                <Users className="w-4 h-4" />
                {lang === 'bn' ? 'নাগরিক ইতিহাস ও গ্রাম আর্কাইভ উদ্যোগ' : 'Community Village Archive'}
              </div>
              <h3 className="text-2xl font-bold mb-2">
                {lang === 'bn' ? 'আপনার গ্রাম বা অঞ্চলের ইতিহাস সংরক্ষণে যুক্ত হোন' : 'Help Document Your Village & Local Heritage'}
              </h3>
              <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed mb-6">
                {lang === 'bn'
                  ? 'আমরা কখনো কাল্পনিক ইতিহাস তৈরি করি না। আপনার উপজেলা, ইউনিয়ন, মৌজা বা গ্রামের প্রামাণ্য ইতিহাস, পুরনো ছবি বা মৌখিক ঐতিহ্য সূত্রসহ জমা দিন—সম্পাদকীয় যাচাইয়ের পর প্রকাশিত হবে।'
                  : 'We never fabricate village histories. Submit documented records, corrections, or oral traditions for editorial review and preservation.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate('/contribute')}
                className="px-5 py-2.5 bg-[#14532D] text-white text-sm font-semibold rounded-lg hover:bg-[#0F3F22] transition-colors cursor-pointer inline-flex items-center gap-2"
              >
                <BookOpen className="w-4 h-4" />
                {t(lang, 'contributeCta')}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
