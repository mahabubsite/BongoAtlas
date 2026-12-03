import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Database, Download, RefreshCw, Search } from 'lucide-react';

interface DistrictAuditRow {
  id: number;
  slug: string;
  nameBn: string;
  nameEn: string;
  divisionBn: string;
  divisionEn: string;
  verificationStatus: string;
  hasHistory: boolean;
  hasCitation: boolean;
  placeCount: number;
  personalityCount: number;
  localUnitCount: number;
  eventCount: number;
}

interface AdminCoveragePayload {
  generatedAt: string;
  bbsNationalVillageBaseline: number;
  metrics: {
    totalGeographicRecords: number;
    divisions: number;
    districtsTotal: number;
    districtsResearched: number;
    verifiedDistricts: number;
    localUnitsTotal: number;
    verifiedLocalUnits: number;
    unitBreakdown: {
      upazila: number;
      union: number;
      mouza: number;
      village: number;
      local_area: number;
    };
    historicalPlacesTotal: number;
    verifiedPlaces: number;
    touristDestinationsTotal: number;
    personalitiesTotal: number;
    historicalPeriodsTotal: number;
    historicalEventsTotal: number;
    articlesTotal: number;
    publishedArticles: number;
    verifiedArticles: number;
    sourcesTotal: number;
    verifiedSources: number;
    contentCitationsLinked: number;
    pendingResearchRecords: number;
    missingReferences: {
      total: number;
      districts: number;
      places: number;
      articles: number;
      localUnits: number;
    };
    translations: {
      total: number;
      approved: number;
      pending: number;
      completionPct: number;
    };
    contributions: {
      total: number;
      pending: number;
      approved: number;
    };
  };
  districtAudit: DistrictAuditRow[];
}

interface Props {
  authedFetch: (url: string, opts?: RequestInit) => Promise<any>;
  onFlash: (msg: string, isErr?: boolean) => void;
}

export const AdminResearchCoverage: React.FC<Props> = ({ authedFetch, onFlash }) => {
  const [data, setData] = useState<AdminCoveragePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [auditFilter, setAuditFilter] = useState<'all' | 'no_places' | 'no_citation' | 'unverified'>('all');

  const loadCoverage = useCallback(async () => {
    setLoading(true);
    try {
      const res = await authedFetch('/api/admin/research-coverage');
      setData(res);
    } catch (e: any) {
      onFlash(e.message || 'গবেষণা কভারেজ ডেটা লোড করা যায়নি।', true);
    } finally {
      setLoading(false);
    }
  }, [authedFetch, onFlash]);

  useEffect(() => {
    loadCoverage();
  }, [loadCoverage]);

  const filteredDistricts = useMemo(() => {
    if (!data) return [];
    const q = search.trim().toLowerCase();
    return data.districtAudit.filter((d) => {
      if (auditFilter === 'no_places' && d.placeCount > 0) return false;
      if (auditFilter === 'no_citation' && d.hasCitation) return false;
      if (auditFilter === 'unverified' && d.verificationStatus === 'verified') return false;
      if (!q) return true;
      return (
        d.nameBn.toLowerCase().includes(q) ||
        d.nameEn.toLowerCase().includes(q) ||
        d.divisionBn.toLowerCase().includes(q) ||
        d.divisionEn.toLowerCase().includes(q)
      );
    });
  }, [data, search, auditFilter]);

  const exportJson = () => {
    if (!data) return;
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bongoatlas-research-coverage-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onFlash('BongoAtlas গবেষণা কভারেজ JSON রিপোর্ট ডাউনলোড হয়েছে।');
  };

  const exportCsv = () => {
    if (!data) return;
    const header = [
      'District_EN',
      'District_BN',
      'Division_EN',
      'Verification_Status',
      'Has_History',
      'Has_Citation',
      'Places',
      'Personalities',
      'Local_Units',
      'Events',
    ];
    const rows = data.districtAudit.map((d) =>
      [
        d.nameEn,
        d.nameBn,
        d.divisionEn,
        d.verificationStatus,
        d.hasHistory ? 'yes' : 'no',
        d.hasCitation ? 'yes' : 'no',
        d.placeCount,
        d.personalityCount,
        d.localUnitCount,
        d.eventCount,
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(',')
    );
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bongoatlas-district-coverage-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onFlash('৬৪ জেলার কভারেজ CSV রিপোর্ট ডাউনলোড হয়েছে।');
  };

  if (loading && !data) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-8 w-72 bg-stone-200 dark:bg-stone-800 rounded" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <div key={n} className="h-24 bg-stone-200 dark:bg-stone-800 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!data) return null;
  const m = data.metrics;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Database className="w-6 h-6 text-[#14532D] dark:text-[#D4AF6A]" />
            BongoAtlas গবেষণা কভারেজ ও ডেটা অডিট ড্যাশবোর্ড
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            PostgreSQL থেকে সরাসরি গণনাকৃত প্রকৃত রেকর্ড পরিসংখ্যান (শূন্য কাল্পনিক ডেটা) · আপডেট:{' '}
            {new Date(data.generatedAt).toLocaleString()}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={loadCoverage}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-stone-300 dark:border-stone-700 rounded-lg cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> রিফ্রেশ
          </button>
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-stone-300 dark:border-stone-700 rounded-lg cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> CSV
          </button>
          <button
            type="button"
            onClick={exportJson}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#14532D] text-white rounded-lg cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> JSON রিপোর্ট
          </button>
        </div>
      </header>

      {/* Primary Real-DB KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          {
            label: 'মোট ভৌগোলিক রেকর্ড',
            val: m.totalGeographicRecords,
            sub: `${m.divisions} বিভাগ · ${m.districtsTotal} জেলা · ${m.localUnitsTotal} স্থানীয় একক`,
          },
          {
            label: 'গবেষণাকৃত জেলা',
            val: `${m.districtsResearched} / ${m.districtsTotal}`,
            sub: `যাচাইকৃত জেলা: ${m.verifiedDistricts}`,
          },
          {
            label: 'ঐতিহাসিক ও পর্যটন স্থাপনা',
            val: m.historicalPlacesTotal,
            sub: `যাচাইকৃত: ${m.verifiedPlaces} · পর্যটন গন্তব্য: ${m.touristDestinationsTotal}`,
          },
          {
            label: 'বরেণ্য ঐতিহাসিক ব্যক্তিত্ব',
            val: m.personalitiesTotal,
            sub: `যুগ: ${m.historicalPeriodsTotal} · ঘটনা: ${m.historicalEventsTotal}`,
          },
          {
            label: 'প্রবন্ধ ও প্রামাণিক উৎস',
            val: `${m.publishedArticles} / ${m.articlesTotal}`,
            sub: `উৎস: ${m.verifiedSources}/${m.sourcesTotal} যাচাইকৃত · সাইটেশন: ${m.contentCitationsLinked}`,
          },
          {
            label: 'গবেষণাধীন (Pending Research)',
            val: m.pendingResearchRecords,
            sub: `নাগরিক অবদান সারি: ${m.contributions.pending} পেন্ডিং`,
          },
          {
            label: 'তথ্যসূত্রবিহীন রেকর্ড',
            val: m.missingReferences.total,
            sub: `জেলা ${m.missingReferences.districts} · স্থান ${m.missingReferences.places} · প্রবন্ধ ${m.missingReferences.articles}`,
          },
          {
            label: 'অনুবাদ সম্পন্নতা',
            val: `${m.translations.completionPct}%`,
            sub: `অনুমোদিত: ${m.translations.approved} · রিভিউ বাকি: ${m.translations.pending}`,
          },
        ].map((card) => (
          <div key={card.label} className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C]">
            <div className="text-xs text-stone-500">{card.label}</div>
            <div className="text-2xl font-bold font-mono-num mt-1 text-[#14532D] dark:text-[#D4AF6A]">{card.val}</div>
            <div className="text-[11px] text-stone-500 mt-1">{card.sub}</div>
          </div>
        ))}
      </div>

      {/* Administrative Hierarchy Breakdown (Mouza vs Village Explicit) */}
      <div className="p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold">স্থানীয় প্রশাসনিক স্তর বিভাজন (BBS ২০২২ মানদণ্ড: {data.bbsNationalVillageBaseline.toLocaleString()} গ্রাম)</h2>
          <span className="text-xs text-stone-500">মৌজা ও গ্রাম স্বতন্ত্রভাবে সংরক্ষিত</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
          {[
            { label: 'উপজেলা / থানা (Upazila)', val: m.unitBreakdown.upazila },
            { label: 'ইউনিয়ন / পৌরসভা (Union)', val: m.unitBreakdown.union },
            { label: 'মৌজা / ভূমি একক (Mouza)', val: m.unitBreakdown.mouza },
            { label: 'গ্রাম / পাড়া (Village)', val: m.unitBreakdown.village },
            { label: 'স্থানীয় এলাকা (Local Area)', val: m.unitBreakdown.local_area },
          ].map((u) => (
            <div key={u.label} className="p-3 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900/50">
              <div className="text-stone-500">{u.label}</div>
              <div className="text-lg font-bold font-mono-num mt-1">{u.val}</div>
            </div>
          ))}
        </div>
      </div>

      {/* 64-District Coverage Audit Table */}
      <div className="p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold">৬৪ জেলা ভিত্তিক গবেষণা ও সাইটেশন অডিট ({filteredDistricts.length})</h2>
            <p className="text-[11px] text-stone-500">কোন জেলায় স্থাপনা, ব্যক্তিত্ব বা তথ্যসূত্র বাড়ানো প্রয়োজন তা দ্রুত শনাক্ত করুন</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="জেলা বা বিভাগ খুঁজুন..."
                className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-stone-300 dark:border-stone-700 bg-transparent"
              />
            </div>
            {(
              [
                { id: 'all', label: 'সকল' },
                { id: 'no_places', label: 'স্থাপনাশূন্য' },
                { id: 'no_citation', label: 'সাইটেশন নেই' },
                { id: 'unverified', label: 'গবেষণাধীন' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setAuditFilter(f.id)}
                className={`px-2.5 py-1.5 text-xs rounded-lg border cursor-pointer ${
                  auditFilter === f.id
                    ? 'bg-[#14532D] text-white border-[#14532D]'
                    : 'border-stone-300 dark:border-stone-700 text-stone-600 dark:text-stone-300'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto max-h-[460px]">
          <table className="w-full text-xs text-left">
            <thead className="sticky top-0 bg-stone-50 dark:bg-stone-900 border-b border-stone-200 dark:border-stone-800 text-stone-500">
              <tr>
                <th className="py-2 px-3">জেলা</th>
                <th className="py-2 px-3">বিভাগ</th>
                <th className="py-2 px-3">স্থাপনা</th>
                <th className="py-2 px-3">ব্যক্তিত্ব</th>
                <th className="py-2 px-3">স্থানীয় একক</th>
                <th className="py-2 px-3">সাইটেশন</th>
                <th className="py-2 px-3">যাচাই অবস্থা</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
              {filteredDistricts.map((d) => (
                <tr key={d.id} className="hover:bg-stone-50 dark:hover:bg-stone-900/40">
                  <td className="py-2 px-3 font-medium">
                    {d.nameBn} <span className="text-stone-400">({d.nameEn})</span>
                  </td>
                  <td className="py-2 px-3 text-stone-500">{d.divisionBn}</td>
                  <td className="py-2 px-3 font-mono-num">{d.placeCount}</td>
                  <td className="py-2 px-3 font-mono-num">{d.personalityCount}</td>
                  <td className="py-2 px-3 font-mono-num">{d.localUnitCount}</td>
                  <td className="py-2 px-3">
                    {d.hasCitation ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" /> যুক্ত
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400">
                        <AlertTriangle className="w-3.5 h-3.5" /> প্রয়োজন
                      </span>
                    )}
                  </td>
                  <td className="py-2 px-3 text-stone-600 dark:text-stone-300">{d.verificationStatus}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
