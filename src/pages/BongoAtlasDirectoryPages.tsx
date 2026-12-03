import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Compass,
  Database,
  ExternalLink,
  Feather,
  Globe,
  Landmark,
  Layers,
  MapPin,
  Mountain,
  Music,
  Search,
  ShieldCheck,
  TreePine,
  Users,
  Waves,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { fetchCachedJson } from '../lib/apiCache';
import { getCategoryLabel, getTravelCategoryLabel } from '../lib/i18n';
import { MediaImage } from '../components/MediaImage';

interface ResearchCoverageData {
  platformName: string;
  bbsNationalVillageBaseline: number;
  summary: {
    divisions: number;
    districts: number;
    districtsResearched: number;
    localUnitsTotal: number;
    upazilas: number;
    unions: number;
    mouzas: number;
    villages: number;
    localAreas: number;
    placesTotal: number;
    verifiedPlaces: number;
    touristDestinations: number;
    personalitiesTotal: number;
    periodsTotal: number;
    eventsTotal: number;
    articlesTotal: number;
    verifiedArticles: number;
    sourcesTotal: number;
    verifiedSources: number;
    pendingResearchRecords: number;
    pendingContributions: number;
    approvedTranslations: number;
    totalTranslations: number;
  };
  categoryCounts: Record<string, number>;
  travelCategoryCounts: Record<string, number>;
  divisionsHierarchy: Array<{
    id: number;
    slug: string;
    nameBn: string;
    nameEn: string;
    districtCount: number;
    districts: Array<{
      id: number;
      slug: string;
      nameBn: string;
      nameEn: string;
      establishedYear: number | null;
      formerNames: string | null;
      verificationStatus: string;
      hasLongFormHistory: boolean;
      placeCount: number;
      personalityCount: number;
      localUnitCount: number;
      eventCount: number;
    }>;
  }>;
  periods: Array<{
    id: number;
    slug: string;
    nameBn: string;
    nameEn: string;
    yearRangeBn: string;
    startYear: number | null;
  }>;
  sources: Array<{
    id: number;
    title: string;
    authorOrInstitution: string;
    publicationYear: string | null;
    publisher: string | null;
    sourceUrl: string | null;
    sourceType: string;
    verificationStatus: string;
  }>;
}

export const MasterDirectoryPage: React.FC = () => {
  const { lang, navigate, setPageSeo } = useApp();
  const isBn = lang === 'bn';

  const [data, setData] = useState<ResearchCoverageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedDiv, setSelectedDiv] = useState<string>('all');
  const [districtSearch, setDistrictSearch] = useState('');

  useEffect(() => {
    setPageSeo(
      isBn
        ? 'জাতীয় মাস্টার ডিরেক্টরি ও গবেষণা সূচি'
        : 'National Master Directory & Research Coverage',
      isBn
        ? 'BongoAtlas-এর ৮ বিভাগ, ৬৪ জেলা, উপজেলা-মৌজা-গ্রাম প্রশাসনিক কাঠামো, ঐতিহাসিক স্থাপনা ও প্রামাণিক উৎসসূচি।'
        : 'BongoAtlas complete national hierarchy: 8 divisions, 64 districts, Upazila-Mouza-Village structure, verified places, personalities, and primary sources.'
    );
    let mounted = true;
    fetchCachedJson<ResearchCoverageData>('/api/research-coverage', 300_000)
      .then((res) => {
        if (mounted) setData(res);
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [isBn]);

  const filteredDivisions = useMemo(() => {
    if (!data) return [];
    const q = districtSearch.trim().toLowerCase();
    return data.divisionsHierarchy
      .filter((div) => selectedDiv === 'all' || div.slug === selectedDiv)
      .map((div) => ({
        ...div,
        districts: q
          ? div.districts.filter(
              (d) =>
                d.nameBn.toLowerCase().includes(q) ||
                d.nameEn.toLowerCase().includes(q) ||
                (d.formerNames || '').toLowerCase().includes(q)
            )
          : div.districts,
      }))
      .filter((div) => div.districts.length > 0);
  }, [data, selectedDiv, districtSearch]);

  const sortedCategories = useMemo(() => {
    if (!data) return [];
    return Object.entries(data.categoryCounts).sort((a, b) => b[1] - a[1]);
  }, [data]);

  const sortedTravelCategories = useMemo(() => {
    if (!data) return [];
    return Object.entries(data.travelCategoryCounts).sort((a, b) => b[1] - a[1]);
  }, [data]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-6 animate-pulse">
        <div className="h-10 w-80 bg-stone-200 dark:bg-stone-800 rounded" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-24 bg-stone-200 dark:bg-stone-800 rounded-lg" />
          ))}
        </div>
        <div className="h-72 bg-stone-200 dark:bg-stone-800 rounded-xl" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-stone-600 dark:text-stone-400">
        {isBn ? 'মাস্টার ডিরেক্টরি তথ্য লোড করা যায়নি।' : 'Unable to load the Master Directory right now.'}
      </div>
    );
  }

  const s = data.summary;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Masthead */}
      <header className="border-b border-stone-200 dark:border-stone-800 pb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-800 dark:text-emerald-400">
          BongoAtlas · {isBn ? 'জাতীয় ঐতিহাসিক ও ভৌগোলিক জ্ঞানভাণ্ডার' : 'National Historical & Geographic Knowledge Database'}
        </p>
        <div className="mt-3 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-3xl">
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900 dark:text-stone-50 tracking-tight">
              {isBn ? 'বাংলাদেশ জাতীয় মাস্টার ডিরেক্টরি ও গবেষণা সূচি' : 'Bangladesh National Master Directory & Research Coverage'}
            </h1>
            <p className="mt-3 text-base text-stone-600 dark:text-stone-300 leading-relaxed">
              {isBn
                ? 'বাংলার প্রতিটি অঞ্চল, প্রতিটি ইতিহাস, প্রতিটি ঐতিহ্য। এই সূচিতে BongoAtlas ডেটাবেসে সংরক্ষিত সকল প্রকৃত ও যাচাইকৃত রেকর্ডের সরাসরি পরিসংখ্যান, প্রশাসনিক স্তরবিন্যাস, ৬৪ জেলা, ঐতিহাসিক যুগ ও প্রামাণিক উৎস প্রদর্শিত হয়েছে।'
                : 'Discover Bangladesh. Explore Every Story. Live database-backed directory covering all 8 divisions, 64 districts, Upazila-Mouza-Village hierarchy, verified heritage sites, biographies, historical periods, and authoritative primary sources.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={() => navigate('/contribute')}
              className="px-4 py-2.5 rounded-lg bg-emerald-800 text-white text-sm font-medium hover:bg-emerald-900 transition-colors cursor-pointer inline-flex items-center gap-2"
            >
              <BookOpen className="w-4 h-4" />
              {isBn ? 'গ্রামের ইতিহাস জমা দিন' : 'Contribute Village Research'}
            </button>
            <button
              onClick={() => navigate('/culture')}
              className="px-4 py-2.5 rounded-lg border border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200 text-sm font-medium hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer inline-flex items-center gap-2"
            >
              <Feather className="w-4 h-4" />
              {isBn ? 'সংস্কৃতি ও প্রাকৃতিক ইতিহাস' : 'Culture & Natural History'}
            </button>
          </div>
        </div>
      </header>

      {/* Live Database Coverage Counters (Zero Fake Numbers) */}
      <section aria-label="Live database coverage">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-serif text-xl font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
            <Database className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
            {isBn ? 'সরাসরি ডেটাবেস গবেষণা পরিসংখ্যান' : 'Live Database Coverage Metrics'}
          </h2>
          <span className="text-xs text-stone-500 dark:text-stone-400">
            {isBn ? 'PostgreSQL থেকে সরাসরি গণনাকৃত' : 'Computed live from PostgreSQL'}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-px bg-stone-200 dark:bg-stone-800 border border-stone-200 dark:border-stone-800 rounded-xl overflow-hidden">
          {[
            { labelBn: 'বিভাগ', labelEn: 'Divisions', val: s.divisions, sub: isBn ? '৮ / ৮ সম্পূর্ণ' : '8 / 8 complete' },
            { labelBn: 'জেলা', labelEn: 'Districts', val: s.districts, sub: isBn ? `${s.districtsResearched}টি দীর্ঘ ইতিহাসযুক্ত` : `${s.districtsResearched} with history` },
            { labelBn: 'ঐতিহাসিক ও পর্যটন স্থান', labelEn: 'Heritage & Travel Sites', val: s.placesTotal, sub: isBn ? `${s.verifiedPlaces}টি যাচাইকৃত` : `${s.verifiedPlaces} verified` },
            { labelBn: 'ঐতিহাসিক ব্যক্তিত্ব', labelEn: 'Personalities', val: s.personalitiesTotal, sub: isBn ? 'পূর্ণ জীবনীসহ' : 'Full biographies' },
            { labelBn: 'ঐতিহাসিক যুগ ও ঘটনা', labelEn: 'Periods & Events', val: s.periodsTotal, sub: isBn ? `${s.eventsTotal}টি ঐতিহাসিক ঘটনা` : `${s.eventsTotal} key events` },
            { labelBn: 'প্রামাণিক উৎস ও প্রবন্ধ', labelEn: 'Sources & Articles', val: s.sourcesTotal, sub: isBn ? `${s.articlesTotal}টি প্রকাশিত প্রবন্ধ` : `${s.articlesTotal} articles` },
          ].map((item) => (
            <div key={item.labelEn} className="bg-white dark:bg-stone-900 p-5">
              <p className="text-xs font-medium text-stone-500 dark:text-stone-400">{isBn ? item.labelBn : item.labelEn}</p>
              <p className="mt-1.5 font-serif text-3xl font-bold text-stone-900 dark:text-stone-50 tabular-nums">{item.val}</p>
              <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">{item.sub}</p>
            </div>
          ))}
        </div>

        {/* Transparent BBS 90,049 Village Baseline & Honesty Policy */}
        <div className="mt-4 rounded-xl border border-amber-300/70 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/25 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-900 dark:text-amber-300">
              {isBn ? 'গবেষণা স্বচ্ছতা নীতি · BBS ২০২২ জনশুমারি মানদণ্ড' : 'Research Integrity Policy · BBS 2022 Census Baseline'}
            </p>
            <p className="text-sm text-stone-800 dark:text-stone-200 leading-relaxed">
              {isBn
                ? `বাংলাদেশ পরিসংখ্যান ব্যুরো (BBS)-এর ২০২২ সালের জনশুমারি অনুযায়ী বাংলাদেশে মোট ৯০,০৪৯টি গ্রাম রয়েছে। বর্তমানে BongoAtlas ডেটাবেসে ${s.localUnitsTotal}টি স্থানীয় প্রশাসনিক নথি রয়েছে (${s.upazilas}টি উপজেলা, ${s.unions}টি ইউনিয়ন, ${s.mouzas}টি মৌজা ও ${s.villages}টি গ্রাম/পাড়া)। প্রামাণিক তথ্য না থাকা কোনো গ্রামের ইতিহাস কল্পনা করে লেখা হয় না—বরং সেগুলো স্পষ্টভাবে “গবেষণাধীন (Missing Research)” হিসেবে চিহ্নিত রাখা হয়।`
                : `According to the Bangladesh Bureau of Statistics (BBS) 2022 Census, Bangladesh comprises ${data.bbsNationalVillageBaseline.toLocaleString()} villages. BongoAtlas currently holds ${s.localUnitsTotal} documented local administrative units (${s.upazilas} Upazilas, ${s.unions} Unions, ${s.mouzas} Mouzas, and ${s.villages} Villages/Local areas). We never fabricate missing village histories—undocumented records are explicitly flagged as “Missing Research”.`}
            </p>
          </div>
          <button
            onClick={() => navigate('/local-units')}
            className="shrink-0 px-4 py-2 rounded-lg border border-amber-700/30 bg-white dark:bg-stone-900 text-amber-900 dark:text-amber-200 text-sm font-medium hover:bg-amber-100/60 dark:hover:bg-amber-900/40 transition-colors cursor-pointer inline-flex items-center gap-1.5"
          >
            {isBn ? 'উপজেলা, মৌজা ও গ্রাম দেখুন' : 'Explore Local Units'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Administrative Hierarchy Explainer: Mouza vs Village */}
      <section className="space-y-4">
        <div className="border-b border-stone-200 dark:border-stone-800 pb-3">
          <h2 className="font-serif text-2xl font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
            <Layers className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
            {isBn ? 'প্রশাসনিক ও ভৌগোলিক স্তরবিন্যাস (মৌজা ও গ্রাম পৃথকীকরণ)' : 'Administrative & Geographic Hierarchy (Mouza vs. Village Separation)'}
          </h2>
          <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
            {isBn
              ? 'BBS স্মল এরিয়া অ্যাটলাস ও ভূমি জরিপ কাঠামো অনুসারে প্রতিটি স্তর স্বতন্ত্রভাবে সংরক্ষিত।'
              : 'Modeled strictly on the BBS Small Area Atlas and Bangladesh cadastral structure, keeping Mouza distinct from Village.'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
          {[
            { step: '01', bn: 'বাংলাদেশ', en: 'Bangladesh', count: '1', noteBn: 'জাতীয় স্তর', noteEn: 'National' },
            { step: '02', bn: 'বিভাগ', en: 'Division', count: String(s.divisions), noteBn: '৮টি প্রশাসনিক বিভাগ', noteEn: '8 Divisions' },
            { step: '03', bn: 'জেলা', en: 'District', count: String(s.districts), noteBn: '৬৪টি জেলা', noteEn: '64 Districts' },
            { step: '04', bn: 'উপজেলা / থানা', en: 'Upazila / Thana', count: String(s.upazilas), noteBn: '৪৯৫টি জাতীয়ভাবে', noteEn: '495 nationally' },
            { step: '05', bn: 'ইউনিয়ন / পৌরসভা', en: 'Union / Pourashava', count: String(s.unions), noteBn: 'স্থানীয় সরকার স্তর', noteEn: 'Local government' },
            { step: '06', bn: 'মৌজা (রাজস্ব একক)', en: 'Mouza (Cadastral)', count: String(s.mouzas), noteBn: 'JL নম্বরভিত্তিক ভূমি একক', noteEn: 'JL survey unit (distinct)' },
            { step: '07', bn: 'গ্রাম / পাড়া / মহল্লা', en: 'Village / Para', count: `${s.villages} / 90,049`, noteBn: 'বসতি স্তর (BBS ২০২২)', noteEn: 'Settlements (BBS 2022)' },
          ].map((lvl) => (
            <div
              key={lvl.step}
              className="rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 flex flex-col justify-between"
            >
              <div>
                <span className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400">{lvl.step}</span>
                <h3 className="mt-1 font-semibold text-sm text-stone-900 dark:text-stone-100">{isBn ? lvl.bn : lvl.en}</h3>
              </div>
              <div className="mt-3 pt-2 border-t border-stone-100 dark:border-stone-800">
                <p className="font-serif text-lg font-bold text-stone-900 dark:text-stone-50 tabular-nums">{lvl.count}</p>
                <p className="text-[11px] text-stone-500 dark:text-stone-400">{isBn ? lvl.noteBn : lvl.noteEn}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Complete 8 Divisions -> 64 Districts Master Directory */}
      <section className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-stone-200 dark:border-stone-800 pb-4">
          <div>
            <h2 className="font-serif text-2xl font-bold text-stone-900 dark:text-stone-100">
              {isBn ? '৮ বিভাগ ও ৬৪ জেলার পূর্ণাঙ্গ মাস্টার সূচি' : 'Complete 8 Divisions & 64 Districts Master Index'}
            </h2>
            <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
              {isBn
                ? 'যেকোনো জেলায় ক্লিক করে তার প্রাচীন-আধুনিক ইতিহাস, ঐতিহাসিক স্থাপনা, ব্যক্তিত্ব ও স্থানীয় প্রশাসনিক তথ্য দেখুন।'
                : 'Select any district to inspect its historical narrative, verified monuments, notable personalities, and local units.'}
            </p>
          </div>
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={districtSearch}
              onChange={(e) => setDistrictSearch(e.target.value)}
              placeholder={isBn ? 'জেলা বা পূর্বনাম খুঁজুন...' : 'Filter district or former name...'}
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-emerald-700"
            />
          </div>
        </div>

        {/* Division Tabs */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedDiv('all')}
            className={`px-3 py-1.5 text-sm rounded-md border transition-colors cursor-pointer ${
              selectedDiv === 'all'
                ? 'bg-emerald-800 text-white border-emerald-800'
                : 'bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700 hover:border-emerald-700'
            }`}
          >
            {isBn ? `সকল বিভাগ (${s.districts} জেলা)` : `All Divisions (${s.districts})`}
          </button>
          {data.divisionsHierarchy.map((div) => (
            <button
              key={div.slug}
              onClick={() => setSelectedDiv(div.slug)}
              className={`px-3 py-1.5 text-sm rounded-md border transition-colors cursor-pointer ${
                selectedDiv === div.slug
                  ? 'bg-emerald-800 text-white border-emerald-800'
                  : 'bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700 hover:border-emerald-700'
              }`}
            >
              {isBn ? div.nameBn : div.nameEn} ({div.districtCount})
            </button>
          ))}
        </div>

        <div className="space-y-8">
          {filteredDivisions.map((div) => (
            <div key={div.slug} className="space-y-3">
              <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 pb-2">
                <button
                  onClick={() => navigate(`/divisions/${div.slug}`)}
                  className="font-serif text-lg font-bold text-stone-900 dark:text-stone-100 hover:text-emerald-800 dark:hover:text-emerald-400 transition-colors cursor-pointer flex items-center gap-2"
                >
                  {isBn ? div.nameBn : div.nameEn}
                  <span className="text-xs font-sans font-normal text-stone-500">
                    ({div.districts.length} {isBn ? 'জেলা' : 'districts'})
                  </span>
                </button>
                <button
                  onClick={() => navigate(`/divisions/${div.slug}`)}
                  className="text-xs font-medium text-emerald-800 dark:text-emerald-400 hover:underline cursor-pointer"
                >
                  {isBn ? 'বিভাগের ইতিহাস →' : 'Division dossier →'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {div.districts.map((dist) => (
                  <button
                    key={dist.slug}
                    onClick={() => navigate(`/districts/${dist.slug}`)}
                    className="text-left p-4 rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 hover:border-emerald-700 dark:hover:border-emerald-500 transition-colors cursor-pointer group"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-stone-900 dark:text-stone-100 group-hover:text-emerald-800 dark:group-hover:text-emerald-400">
                          {isBn ? dist.nameBn : dist.nameEn}
                        </p>
                        <p className="text-xs text-stone-500 dark:text-stone-400">
                          {isBn ? dist.nameEn : dist.nameBn}
                          {dist.establishedYear ? ` · ${dist.establishedYear}` : ''}
                        </p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-stone-400 group-hover:text-emerald-700 shrink-0 mt-0.5" />
                    </div>
                    <p className="mt-2.5 text-xs text-stone-600 dark:text-stone-400 tabular-nums">
                      {dist.placeCount} {isBn ? 'স্থাপনা' : 'places'} · {dist.personalityCount} {isBn ? 'ব্যক্তিত্ব' : 'figures'} · {dist.localUnitCount}{' '}
                      {isBn ? 'স্থানীয় একক' : 'units'}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* A-Z Place & Tourism Category Index + Historical Periods */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-4 border-t border-stone-200 dark:border-stone-800">
        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-serif text-xl font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
            <Landmark className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
            {isBn ? 'স্থাপনা ও পর্যটন শ্রেণিবিন্যাস (A–Z)' : 'Historical & Destination Categories (A–Z)'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {sortedCategories.map(([cat, count]) => (
              <button
                key={cat}
                onClick={() => navigate(`/places?category=${encodeURIComponent(cat)}`)}
                className="flex items-center justify-between px-4 py-3 rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 hover:border-emerald-700 transition-colors cursor-pointer text-left"
              >
                <span className="text-sm font-medium text-stone-800 dark:text-stone-200">{getCategoryLabel(cat, lang)}</span>
                <span className="text-xs font-mono text-stone-500 dark:text-stone-400 tabular-nums">{count}</span>
              </button>
            ))}
          </div>

          {sortedTravelCategories.length > 0 && (
            <div className="pt-4">
              <h3 className="text-sm font-semibold text-stone-700 dark:text-stone-300 mb-3">
                {isBn ? 'ভ্রমণ ও প্রাকৃতিক গন্তব্য বিভাগ' : 'Travel & Natural Destination Themes'}
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {sortedTravelCategories.map(([tCat, count]) => (
                  <button
                    key={tCat}
                    onClick={() => navigate(`/travel?category=${encodeURIComponent(tCat)}`)}
                    className="flex items-center justify-between px-3 py-2 rounded-md border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900/60 hover:border-emerald-700 text-xs text-stone-700 dark:text-stone-300 cursor-pointer"
                  >
                    <span className="truncate">{getTravelCategoryLabel(tCat, lang)}</span>
                    <span className="font-mono text-stone-500 ml-2 tabular-nums">{count}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-bold text-stone-900 dark:text-stone-100">
              {isBn ? `ঐতিহাসিক যুগসমূহ (${data.periods.length})` : `Historical Periods (${data.periods.length})`}
            </h2>
            <button
              onClick={() => navigate('/history')}
              className="text-xs font-medium text-emerald-800 dark:text-emerald-400 hover:underline cursor-pointer"
            >
              {isBn ? 'সম্পূর্ণ কালক্রম →' : 'Full timeline →'}
            </button>
          </div>
          <ol className="divide-y divide-stone-200 dark:divide-stone-800 border border-stone-200 dark:border-stone-800 rounded-xl bg-white dark:bg-stone-900 overflow-hidden">
            {data.periods.map((period, idx) => (
              <li key={period.slug}>
                <button
                  onClick={() => navigate(`/history`)}
                  className="w-full px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-stone-50 dark:hover:bg-stone-800/60 transition-colors text-left cursor-pointer"
                >
                  <div className="min-w-0">
                    <span className="text-[11px] font-mono text-stone-400 mr-2">{String(idx + 1).padStart(2, '0')}</span>
                    <span className="text-sm font-medium text-stone-900 dark:text-stone-100">
                      {isBn ? period.nameBn : period.nameEn}
                    </span>
                  </div>
                  <span className="text-xs text-stone-500 dark:text-stone-400 shrink-0">{period.yearRangeBn}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Authoritative Research Sources Registry */}
      <section className="space-y-4 pt-4 border-t border-stone-200 dark:border-stone-800">
        <div>
          <h2 className="font-serif text-2xl font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
            {isBn ? 'প্রামাণিক ও সরকারি গবেষণা উৎসসমূহ' : 'Authoritative Primary & Institutional Sources'}
          </h2>
          <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
            {isBn
              ? 'BongoAtlas-এর সকল ইতিহাস, প্রশাসনিক পরিসংখ্যান ও প্রত্নতাত্ত্বিক তথ্য নিচের প্রামাণিক প্রতিষ্ঠান ও গ্রন্থসূত্রের ওপর ভিত্তি করে সংকলিত।'
              : 'All geographic, census, archaeological, and historical entries in BongoAtlas are anchored to verified national and international institutions.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data.sources.map((src) => (
            <div
              key={src.id}
              className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 flex flex-col justify-between gap-2"
            >
              <div>
                <p className="text-xs font-medium text-emerald-800 dark:text-emerald-400">
                  {src.authorOrInstitution}
                  {src.publicationYear ? ` · ${src.publicationYear}` : ''}
                </p>
                <h3 className="mt-1 font-semibold text-stone-900 dark:text-stone-100">{src.title}</h3>
                {src.publisher && <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">{src.publisher}</p>}
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-stone-100 dark:border-stone-800 text-xs">
                <span className="text-stone-500 dark:text-stone-400">
                  {src.verificationStatus === 'verified'
                    ? isBn
                      ? 'যাচাইকৃত প্রামাণিক উৎস'
                      : 'Verified Authority'
                    : isBn
                    ? 'পর্যালোচনাধীন'
                    : 'Under Review'}
                </span>
                {src.sourceUrl && (
                  <a
                    href={src.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-emerald-800 dark:text-emerald-400 hover:underline font-medium"
                  >
                    {isBn ? 'মূল ওয়েবসাইট' : 'Visit source'}
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

/* ============================================================================
 * Culture, Ethnic Communities & Natural Geography Hub (/culture)
 * ============================================================================ */

type CultureTopic = 'all' | 'ethnic' | 'folk' | 'craft_food' | 'nature_climate';

const TOPIC_SLUGS: Record<Exclude<CultureTopic, 'all'>, string[]> = {
  ethnic: ['indigenous-ethnic-communities-of-bangladesh'],
  folk: ['folk-music-baul-bhatiali-bhawaiya-heritage'],
  craft_food: ['jamdani-muslin-nakshi-kantha-weaving-heritage', 'bengali-festivals-pahela-baishakh-pitha-culinary-heritage'],
  nature_climate: ['major-rivers-and-bengal-delta-formation', 'historical-earthquakes-cyclones-and-climate-resilience'],
};

export const CultureAndNaturePage: React.FC = () => {
  const { lang, bootstrap, navigate, setPageSeo } = useApp();
  const isBn = lang === 'bn';

  const [articles, setArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [topic, setTopic] = useState<CultureTopic>('all');

  useEffect(() => {
    setPageSeo(
      isBn ? 'সংস্কৃতি, নৃগোষ্ঠী ও প্রাকৃতিক ইতিহাস' : 'Culture, Ethnic Heritage & Natural Geography',
      isBn
        ? 'বাংলাদেশের ক্ষুদ্র নৃগোষ্ঠী, বাউল-ভাটিয়ালি লোকসংগীত, জামদানি-নকশিকাঁথা, উৎসব-খাবার, নদ-নদী ও বদ্বীপ গঠনের প্রামাণিক ইতিহাস।'
        : 'Explore Bangladesh’s indigenous communities, Baul & Bhatiali folk music, Jamdani & Nakshi Kantha crafts, culinary traditions, rivers, delta formation, and climate history.'
    );
    let mounted = true;
    fetchCachedJson<any[]>('/api/articles', 300_000)
      .then((list) => {
        if (mounted) setArticles(Array.isArray(list) ? list : []);
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [isBn]);

  const filteredArticles = useMemo(() => {
    if (topic === 'all') return articles;
    const allowed = new Set(TOPIC_SLUGS[topic]);
    const matched = articles.filter((a) => allowed.has(a.slug));
    if (matched.length > 0) return matched;
    if (topic === 'craft_food') return articles.filter((a) => a.contentType === 'food' || a.contentType === 'culture');
    return articles;
  }, [articles, topic]);

  const naturalPlaces = useMemo(() => {
    const all = bootstrap?.places || [];
    return all
      .filter((p) =>
        ['natural_heritage', 'river_heritage', 'beach', 'hill', 'forest', 'haor', 'island', 'waterfall'].includes(p.category) ||
        ['beach', 'hill', 'forest', 'haor', 'island', 'river'].includes(p.travelCategory || '')
      )
      .slice(0, 12);
  }, [bootstrap]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Masthead */}
      <header className="border-b border-stone-200 dark:border-stone-800 pb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-800 dark:text-emerald-400">
          BongoAtlas · {isBn ? 'সংস্কৃতি, জনগোষ্ঠী ও ভৌগোলিক ইতিহাস' : 'Living Culture, Communities & Delta Geography'}
        </p>
        <h1 className="mt-3 font-serif text-3xl sm:text-4xl font-bold text-stone-900 dark:text-stone-50 tracking-tight">
          {isBn ? 'বাংলার সংস্কৃতি, নৃগোষ্ঠী ও প্রাকৃতিক ভূগোল' : 'Culture, Ethnic Communities & Natural History of Bangladesh'}
        </h1>
        <p className="mt-3 max-w-3xl text-base text-stone-600 dark:text-stone-300 leading-relaxed">
          {isBn
            ? 'শুধু স্থাপত্য নয়—বাংলাদেশের প্রকৃত প্রাণ নিহিত রয়েছে এর বহু-জাতিসত্তা, বাউল-ভাটিয়ালি সুর, জামদানি-মসলিন ও নকশিকাঁথার কারুশিল্প, ঋতুভিত্তিক উৎসব-খাবার এবং পদ্মা-মেঘনা-যমুনার পলিবাহিত বদ্বীপ ও সুন্দরবনে।'
            : 'Beyond monuments, Bangladesh’s living heritage is shaped by its diverse indigenous communities, UNESCO-inscribed Baul music and Jamdani weaving, seasonal culinary traditions, and the dynamic Padma–Meghna–Jamuna river delta.'}
        </p>

        {/* Interactive Topic Filters */}
        <div className="mt-6 flex flex-wrap gap-2">
          {(
            [
              { id: 'all', bn: 'সকল অধ্যায়', en: 'All Chapters', icon: Globe },
              { id: 'ethnic', bn: 'ক্ষুদ্র নৃগোষ্ঠী ও আদিবাসী ঐতিহ্য', en: 'Ethnic & Indigenous Communities', icon: Users },
              { id: 'folk', bn: 'লোকসংগীত, বাউল ও ভাটিয়ালি', en: 'Folk Music & Performing Arts', icon: Music },
              { id: 'craft_food', bn: 'জামদানি, নকশিকাঁথা, উৎসব ও খাবার', en: 'Crafts, Textiles & Food', icon: Feather },
              { id: 'nature_climate', bn: 'নদ-নদী, বদ্বীপ ও জলবায়ু ইতিহাস', en: 'Rivers, Delta & Climate', icon: Waves },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setTopic(tab.id)}
                className={`px-3.5 py-2 rounded-lg text-sm font-medium border transition-colors cursor-pointer inline-flex items-center gap-2 ${
                  topic === tab.id
                    ? 'bg-emerald-800 text-white border-emerald-800'
                    : 'bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700 hover:border-emerald-700'
                }`}
              >
                <Icon className="w-4 h-4" />
                {isBn ? tab.bn : tab.en}
              </button>
            );
          })}
        </div>
      </header>

      {/* Thematic Pillars Overview */}
      <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          {
            icon: Users,
            titleBn: 'নৃগোষ্ঠী ও ভাষা বৈচিত্র্য',
            titleEn: '50+ Ethnic Communities',
            descBn: 'চাকমা, মারমা, ত্রিপুরা, গারো, সাঁওতাল, মণিপুরী, খাসিয়া, ম্রো ও রাখাইন সম্প্রদায়ের সংস্কৃতি ও উৎসব।',
            descEn: 'Chakma, Marma, Tripura, Garo, Santal, Manipuri, Khasia, Mro, and Rakhine heritage & festivals.',
            filter: 'ethnic' as CultureTopic,
          },
          {
            icon: Music,
            titleBn: 'বাউল ও লোকসংগীত ধারা',
            titleEn: 'Baul, Bhatiali & Bhawaiya',
            descBn: 'ইউনেস্কো স্বীকৃত বাউল সংগীত, নদীমাতৃক ভাটিয়ালি, উত্তরাঞ্চলের ভাওয়াইয়া, জারি-সারি ও পালাগান।',
            descEn: 'UNESCO-inscribed Baul philosophy, riverine Bhatiali, northern Bhawaiya, Jari-Sari & Pala Gaan.',
            filter: 'folk' as CultureTopic,
          },
          {
            icon: Feather,
            titleBn: 'কারুশিল্প ও ঐতিহ্যবাহী খাবার',
            titleEn: 'Jamdani, Kantha & Cuisine',
            descBn: 'ঢাকাই মসলিন, জামদানি, টাঙ্গাইল তাঁত, নকশিকাঁথা, পহেলা বৈশাখ, নবান্ন, ইলিশ ও পিঠা-পুলি।',
            descEn: 'Dhaka Muslin, Jamdani, Tangail handloom, Nakshi Kantha, Pahela Baishakh, Nabanna & Pitha.',
            filter: 'craft_food' as CultureTopic,
          },
          {
            icon: TreePine,
            titleBn: 'নদ-নদী, বদ্বীপ ও প্রাকৃতিক দুর্যোগ',
            titleEn: 'Delta, Rivers & Climate',
            descBn: 'পদ্মা-মেঘনা-যমুনা-ব্রহ্মপুত্রের গতিপথ পরিবর্তন, সুন্দরবন, হাওর এবং ঐতিহাসিক ভূমিকম্প ও ঘূর্ণিঝড়।',
            descEn: 'Padma-Meghna-Jamuna river dynamics, Sundarbans, Haors, and historic earthquakes & cyclones.',
            filter: 'nature_climate' as CultureTopic,
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.titleEn}
              onClick={() => setTopic(card.filter)}
              className="text-left p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 hover:border-emerald-700 transition-colors cursor-pointer"
            >
              <Icon className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
              <h2 className="mt-3 font-serif text-lg font-bold text-stone-900 dark:text-stone-100">
                {isBn ? card.titleBn : card.titleEn}
              </h2>
              <p className="mt-1.5 text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
                {isBn ? card.descBn : card.descEn}
              </p>
            </button>
          );
        })}
      </section>

      {/* Long-Form Research Essays & Cultural Monographs */}
      <section className="space-y-5">
        <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 pb-3">
          <h2 className="font-serif text-2xl font-bold text-stone-900 dark:text-stone-100">
            {isBn ? 'গবেষণাধর্মী প্রবন্ধ ও সাংস্কৃতিক অধ্যায়' : 'Long-Form Cultural & Geographic Monographs'}
          </h2>
          <button
            onClick={() => navigate('/archive')}
            className="text-xs font-medium text-emerald-800 dark:text-emerald-400 hover:underline cursor-pointer"
          >
            {isBn ? 'সম্পূর্ণ জ্ঞানভাণ্ডার →' : 'Full archive →'}
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-pulse">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-44 rounded-xl bg-stone-200 dark:bg-stone-800" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredArticles.map((art) => (
              <article
                key={art.slug}
                onClick={() => navigate(`/articles/${art.slug}`)}
                className="group rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 overflow-hidden hover:border-emerald-700 transition-colors cursor-pointer flex flex-col sm:flex-row"
              >
                {art.coverImage && (
                  <div className="sm:w-44 h-44 sm:h-auto shrink-0 overflow-hidden bg-stone-100 dark:bg-stone-800">
                    <MediaImage
                      src={art.coverImage}
                      alt={isBn ? art.titleBn : art.titleEn}
                      aspectClass="w-full h-full"
                      className="group-hover:[&_img]:scale-105"
                    />
                  </div>
                )}
                <div className="p-5 flex flex-col justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-emerald-800 dark:text-emerald-400">
                      {art.contentType === 'food'
                        ? isBn
                          ? 'খাদ্য ও উৎসব ঐতিহ্য'
                          : 'Culinary & Festival Heritage'
                        : art.contentType === 'culture'
                        ? isBn
                          ? 'সংস্কৃতি ও জনগোষ্ঠী'
                          : 'Culture & Communities'
                        : isBn
                        ? 'প্রাকৃতিক ও ভৌগোলিক ইতিহাস'
                        : 'Natural & Geographic History'}
                      {art.authorCredit ? ` · ${art.authorCredit}` : ''}
                    </p>
                    <h3 className="mt-1.5 font-serif text-lg font-bold text-stone-900 dark:text-stone-100 group-hover:text-emerald-800 dark:group-hover:text-emerald-400 leading-snug">
                      {isBn ? art.titleBn : art.titleEn}
                    </h3>
                    <p className="mt-2 text-sm text-stone-600 dark:text-stone-400 line-clamp-3 leading-relaxed">
                      {isBn ? art.excerptBn : art.excerptEn}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 dark:text-emerald-400">
                    {isBn ? 'সম্পূর্ণ প্রবন্ধ পড়ুন' : 'Read full monograph'}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Natural & Ecological Landmarks of Bangladesh */}
      {naturalPlaces.length > 0 && (
        <section className="space-y-5 pt-4 border-t border-stone-200 dark:border-stone-800">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif text-2xl font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
                <Mountain className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
                {isBn ? 'নদ-নদী, হাওর, পাহাড়, বন ও উপকূলীয় ঐতিহ্য' : 'Rivers, Haors, Hills, Forests & Coastal Landmarks'}
              </h2>
              <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
                {isBn
                  ? 'বাংলাদেশের প্রাকৃতিক ও পরিবেশগত বৈচিত্র্যের প্রতিনিধিত্বকারী উল্লেখযোগ্য স্থানসমূহ।'
                  : 'Representative ecological and geographic destinations across Bangladesh’s delta, hills, wetlands, and coast.'}
              </p>
            </div>
            <button
              onClick={() => navigate('/travel')}
              className="text-xs font-medium text-emerald-800 dark:text-emerald-400 hover:underline cursor-pointer inline-flex items-center gap-1"
            >
              <Compass className="w-3.5 h-3.5" />
              {isBn ? 'ভ্রমণ হাব' : 'Travel Hub'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {naturalPlaces.map((place) => (
              <button
                key={place.slug}
                onClick={() => navigate(`/places/${place.slug}`)}
                className="text-left group rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 overflow-hidden hover:border-emerald-700 transition-colors cursor-pointer"
              >
                <div className="h-36 bg-stone-100 dark:bg-stone-800 overflow-hidden">
                  <MediaImage
                    src={place.coverImage}
                    alt={isBn ? place.nameBn : place.nameEn}
                    aspectClass="w-full h-full"
                    className="group-hover:[&_img]:scale-105"
                  />
                </div>
                <div className="p-4">
                  <p className="text-[11px] font-medium text-emerald-800 dark:text-emerald-400">
                    {getCategoryLabel(place.category, lang)}
                  </p>
                  <h3 className="mt-1 font-serif font-bold text-stone-900 dark:text-stone-100 group-hover:text-emerald-800 dark:group-hover:text-emerald-400 line-clamp-1">
                    {isBn ? place.nameBn : place.nameEn}
                  </h3>
                  <p className="mt-1 text-xs text-stone-500 dark:text-stone-400 line-clamp-2">
                    {isBn ? place.summaryBn : place.summaryEn}
                  </p>
                  {place.exactLocationBn && (
                    <p className="mt-2 text-[11px] text-stone-500 flex items-center gap-1 truncate">
                      <MapPin className="w-3 h-3 shrink-0" />
                      <span className="truncate">{isBn ? place.exactLocationBn : place.exactLocationEn || place.exactLocationBn}</span>
                    </p>
                  )}
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
