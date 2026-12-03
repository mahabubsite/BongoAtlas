import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  Layers,
  Map as MapIcon,
  MapPin,
  RefreshCw,
  Save,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { MAP_STYLES, type MapStyleId } from '../lib/mapTiles';

interface MapAuditPlace {
  id: number;
  slug: string;
  districtId: number;
  category: string;
  nameBn: string;
  nameEn: string;
  coverImage: string | null;
  latitude: number | null;
  longitude: number | null;
  isPublished: boolean;
}

interface MapAuditDistrict {
  id: number;
  slug: string;
  nameBn: string;
  nameEn: string;
  latitude: number | null;
  longitude: number | null;
}

interface MapAuditLocalUnit {
  id: number;
  districtId: number;
  unitType: string;
  slug: string;
  nameBn: string;
  nameEn: string;
  latitude: number | null;
  longitude: number | null;
}

interface InvalidRecord {
  entityType: 'place' | 'district' | 'local_unit';
  id: number;
  slug: string;
  nameBn: string;
  nameEn: string;
  latitude: number | null;
  longitude: number | null;
  issue: string;
}

interface MapAuditPayload {
  cartoConfigured: boolean;
  defaultStyle: MapStyleId;
  enabledLayers: {
    districts: boolean;
    places: boolean;
    localUnits: boolean;
    divisionBoundaries: boolean;
    historicalRegions: boolean;
    heritageRoutes: boolean;
  };
  customBoundaries: any | null;
  places: MapAuditPlace[];
  districts: MapAuditDistrict[];
  localUnits: MapAuditLocalUnit[];
  invalidRecords: InvalidRecord[];
}

interface AdminMapManagerProps {
  authedFetch: (url: string, options?: RequestInit) => Promise<any>;
  flash: (msg: string, isError?: boolean) => void;
  refreshBootstrap: () => void;
}

const PLACE_CATEGORIES = [
  { value: 'archaeological', label: 'প্রত্নতাত্ত্বিক নিদর্শন (Archaeological)' },
  { value: 'palace', label: 'রাজবাড়ী ও প্রাসাদ (Palace)' },
  { value: 'fort', label: 'দুর্গ (Fort)' },
  { value: 'mosque', label: 'ঐতিহাসিক মসজিদ (Mosque)' },
  { value: 'temple', label: 'ঐতিহাসিক মন্দির (Temple)' },
  { value: 'monastery', label: 'বৌদ্ধ বিহার (Monastery)' },
  { value: 'liberation_war', label: 'মুক্তিযুদ্ধ স্মৃতিস্তম্ভ (Liberation War)' },
  { value: 'museum', label: 'জাদুঘর (Museum)' },
  { value: 'nature', label: 'প্রাকৃতিক ঐতিহ্য (Nature)' },
  { value: 'river_port', label: 'নদী ও প্রাচীন বন্দর (River Port)' },
  { value: 'landmark', label: 'ঐতিহাসিক স্থাপনা (Landmark)' },
];

export const AdminMapManager: React.FC<AdminMapManagerProps> = ({ authedFetch, flash, refreshBootstrap }) => {
  const [data, setData] = useState<MapAuditPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingSettings, setSavingSettings] = useState(false);

  const [defaultStyle, setDefaultStyle] = useState<MapStyleId>('voyager');
  const [enabledLayers, setEnabledLayers] = useState<MapAuditPayload['enabledLayers']>({
    districts: true,
    places: true,
    localUnits: true,
    divisionBoundaries: false,
    historicalRegions: false,
    heritageRoutes: false,
  });

  const [entityTab, setEntityTab] = useState<'place' | 'district' | 'local_unit'>('place');
  const [searchQuery, setSearchQuery] = useState('');
  const [editing, setEditing] = useState<{
    entityType: 'place' | 'district' | 'local_unit';
    id: number;
    nameBn: string;
    nameEn: string;
    latitude: string;
    longitude: string;
    category: string;
    coverImage: string;
    isPublished: boolean;
  } | null>(null);
  const [savingLoc, setSavingLoc] = useState(false);

  const [geojsonText, setGeojsonText] = useState('');
  const [savingGeojson, setSavingGeojson] = useState(false);

  const loadAudit = useCallback(async () => {
    setLoading(true);
    try {
      const res: MapAuditPayload = await authedFetch('/api/admin/map/audit');
      setData(res);
      setDefaultStyle(res.defaultStyle || 'voyager');
      setEnabledLayers(res.enabledLayers);
      setGeojsonText(res.customBoundaries ? JSON.stringify(res.customBoundaries, null, 2) : '');
    } catch (e: any) {
      flash(e.message || 'মানচিত্র ডেটা লোড করতে ব্যর্থ হয়েছে।', true);
    } finally {
      setLoading(false);
    }
  }, [authedFetch, flash]);

  useEffect(() => {
    loadAudit();
  }, [loadAudit]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await authedFetch('/api/admin/map/settings', {
        method: 'PATCH',
        body: JSON.stringify({ defaultStyle, enabledLayers }),
      });
      flash('মানচিত্রের ডিফল্ট স্টাইল ও লেয়ার সেটিংস সংরক্ষিত হয়েছে।');
      refreshBootstrap();
      await loadAudit();
    } catch (err: any) {
      flash(err.message || 'সেটিংস সংরক্ষণ ব্যর্থ হয়েছে।', true);
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSaveLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const lat = Number(editing.latitude);
    const lng = Number(editing.longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < 20.3 || lat > 26.75 || lng < 87.9 || lng > 92.85) {
      flash('সঠিক বাংলাদেশের স্থানাঙ্ক দিন (Latitude: 20.3–26.75, Longitude: 87.9–92.85)।', true);
      return;
    }
    setSavingLoc(true);
    try {
      const payload: Record<string, any> = {
        latitude: lat,
        longitude: lng,
      };
      if (editing.entityType === 'place') {
        payload.category = editing.category;
        payload.coverImage = editing.coverImage.trim() || null;
        payload.isPublished = editing.isPublished;
      }
      await authedFetch(`/api/admin/map/location/${editing.entityType}/${editing.id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      flash(`"${editing.nameBn}" এর স্থানাঙ্ক ও মানচিত্র তথ্য হালনাগাদ হয়েছে।`);
      setEditing(null);
      refreshBootstrap();
      await loadAudit();
    } catch (err: any) {
      flash(err.message || 'অবস্থান আপডেট ব্যর্থ হয়েছে।', true);
    } finally {
      setSavingLoc(false);
    }
  };

  const handleQuickVisibilityToggle = async (place: MapAuditPlace) => {
    if (place.latitude === null || place.longitude === null) {
      flash('প্রকাশনা পরিবর্তনের আগে বৈধ স্থানাঙ্ক (Latitude/Longitude) সেট করুন।', true);
      return;
    }
    try {
      await authedFetch(`/api/admin/map/location/place/${place.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          latitude: place.latitude,
          longitude: place.longitude,
          isPublished: !place.isPublished,
        }),
      });
      flash(`"${place.nameBn}" মানচিত্রে ${!place.isPublished ? 'দৃশ্যমান' : 'লুকানো'} করা হয়েছে।`);
      await loadAudit();
    } catch (err: any) {
      flash(err.message || 'স্ট্যাটাস আপডেট ব্যর্থ হয়েছে।', true);
    }
  };

  const handleSaveGeoJson = async () => {
    setSavingGeojson(true);
    try {
      const trimmed = geojsonText.trim();
      let parsed: any = null;
      if (trimmed) {
        parsed = JSON.parse(trimmed);
        if (!parsed || parsed.type !== 'FeatureCollection' || !Array.isArray(parsed.features)) {
          throw new Error('GeoJSON অবশ্যই বৈধ "FeatureCollection" এবং "features" অ্যারে হতে হবে।');
        }
      }
      await authedFetch('/api/admin/map/settings', {
        method: 'PATCH',
        body: JSON.stringify({ customBoundaries: parsed }),
      });
      flash(parsed ? 'কাস্টম GeoJSON সীমানা ওভারলে সংরক্ষিত হয়েছে।' : 'কাস্টম GeoJSON ওভারলে অপসারণ করা হয়েছে।');
      await loadAudit();
    } catch (err: any) {
      flash(err.message || 'GeoJSON যাচাইকরণ ব্যর্থ হয়েছে।', true);
    } finally {
      setSavingGeojson(false);
    }
  };

  const handleGeoJsonFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1_500_000) {
      flash('GeoJSON ফাইল সর্বোচ্চ ১.৫ MB হতে পারবে।', true);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setGeojsonText(reader.result);
      }
    };
    reader.readAsText(file);
  };

  const filteredItems = useMemo(() => {
    if (!data) return [];
    const q = searchQuery.trim().toLowerCase();
    const list =
      entityTab === 'place'
        ? data.places
        : entityTab === 'district'
          ? data.districts
          : data.localUnits;
    if (!q) return list;
    return list.filter(
      (item) =>
        item.nameBn.toLowerCase().includes(q) ||
        item.nameEn.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q)
    );
  }, [data, entityTab, searchQuery]);

  if (loading && !data) {
    return (
      <div className="p-8 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] text-xs text-stone-500">
        মানচিত্র ও GIS অডিট ডেটা লোড হচ্ছে...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <MapIcon className="w-6 h-6 text-[#14532D] dark:text-[#D4AF6A]" />
            মানচিত্র ও GIS ব্যবস্থাপনা (Map Management)
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            বেসম্যাপ স্টাইল, লেয়ার ভিজিবিলিটি, ভৌগোলিক স্থানাঙ্ক যাচাই ও কাস্টম GeoJSON সীমানা পরিচালনা করুন
          </p>
        </div>
        <button
          type="button"
          onClick={loadAudit}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-stone-300 dark:border-stone-700 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          অডিট রিফ্রেশ
        </button>
      </header>

      {/* Tile Provider Status & Quick Summary */}
      {data && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C]">
            <div className="text-xs text-stone-500">টাইল প্রোভাইডার স্ট্যাটাস</div>
            <div className="mt-1.5 flex items-center gap-1.5 text-sm font-bold">
              {data.cartoConfigured ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="text-emerald-700 dark:text-emerald-400">CARTO API সক্রিয়</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0" />
                  <span className="text-amber-700 dark:text-amber-400">OSM ফলব্যাক (ওয়াটারমার্ক মুক্ত)</span>
                </>
              )}
            </div>
            <p className="text-[11px] text-stone-500 mt-1">
              {data.cartoConfigured
                ? 'সার্ভার-সাইড প্রক্সির মাধ্যমে CARTO টাইলস পরিবেশিত হচ্ছে।'
                : 'Settings → Secrets-এ CARTO_API_KEY যুক্ত করলে CARTO Voyager/Positron চালু হবে।'}
            </p>
          </div>
          <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C]">
            <div className="text-xs text-stone-500">ঐতিহাসিক স্থান (Places)</div>
            <div className="text-2xl font-bold font-mono-num mt-1 text-[#14532D] dark:text-[#D4AF6A]">{data.places.length}</div>
            <div className="text-[11px] text-stone-500 mt-0.5">
              প্রকাশিত: {data.places.filter((p) => p.isPublished).length}টি
            </div>
          </div>
          <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C]">
            <div className="text-xs text-stone-500">জেলা ও স্থানীয় ইউনিট</div>
            <div className="text-2xl font-bold font-mono-num mt-1 text-[#14532D] dark:text-[#D4AF6A]">
              {data.districts.length} / {data.localUnits.length}
            </div>
            <div className="text-[11px] text-stone-500 mt-0.5">৬৪ জেলা ও উপজেলা/গ্রাম</div>
          </div>
          <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C]">
            <div className="text-xs text-stone-500">স্থানাঙ্ক অডিট ত্রুটি</div>
            <div
              className={`text-2xl font-bold font-mono-num mt-1 ${
                data.invalidRecords.length === 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'
              }`}
            >
              {data.invalidRecords.length}
            </div>
            <div className="text-[11px] text-stone-500 mt-0.5">
              {data.invalidRecords.length === 0 ? 'সব রেকর্ড বাংলাদেশের সীমানায় বৈধ' : 'সংশোধনের প্রয়োজন রয়েছে'}
            </div>
          </div>
        </div>
      )}

      {/* Default Map Style & Layer Visibility */}
      <form
        onSubmit={handleSaveSettings}
        className="p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] space-y-5 text-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#14532D] dark:text-[#D4AF6A]" />
            ডিফল্ট মানচিত্র স্টাইল ও সক্রিয় লেয়ার
          </h2>
          <button
            type="submit"
            disabled={savingSettings}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#14532D] text-white font-semibold rounded-lg disabled:opacity-60 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            {savingSettings ? 'সংরক্ষণ হচ্ছে...' : 'মানচিত্র সেটিংস সংরক্ষণ'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {(Object.keys(MAP_STYLES) as MapStyleId[]).map((styleId) => {
            const meta = MAP_STYLES[styleId];
            const active = defaultStyle === styleId;
            return (
              <button
                key={styleId}
                type="button"
                onClick={() => setDefaultStyle(styleId)}
                className={`p-3 rounded-lg border text-start transition-colors cursor-pointer ${
                  active
                    ? 'border-[#14532D] bg-[#14532D]/10 dark:border-[#D4AF6A] dark:bg-[#D4AF6A]/10'
                    : 'border-stone-200 dark:border-stone-700 hover:bg-stone-50 dark:hover:bg-stone-800/60'
                }`}
              >
                <div className="font-bold text-stone-900 dark:text-stone-100">{meta.labelBn}</div>
                <div className="text-[11px] text-stone-500 mt-0.5">{meta.labelEn}</div>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 pt-2 border-t border-stone-100 dark:border-stone-800">
          {[
            { key: 'places', label: 'ঐতিহাসিক স্থানসমূহ (Places)' },
            { key: 'districts', label: '৬৪ জেলা সদর (Districts)' },
            { key: 'localUnits', label: 'উপজেলা ও গ্রাম (Local Units)' },
            { key: 'divisionBoundaries', label: '৮ বিভাগের সীমানা (Division Polygons)' },
            { key: 'historicalRegions', label: 'প্রাচীন জনপদ ওভারলে (Janapadas)' },
            { key: 'heritageRoutes', label: 'ঐতিহাসিক ভ্রমণ রুট (Heritage Routes)' },
          ].map((item) => {
            const k = item.key as keyof MapAuditPayload['enabledLayers'];
            return (
              <label key={item.key} className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={Boolean(enabledLayers[k])}
                  onChange={(e) => setEnabledLayers({ ...enabledLayers, [k]: e.target.checked })}
                  className="accent-[#14532D] w-4 h-4"
                />
                <span>{item.label}</span>
              </label>
            );
          })}
        </div>
      </form>

      {/* Geographic Data Integrity Audit */}
      {data && (
        <div className="p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] space-y-3 text-xs">
          <h2 className="text-sm font-bold flex items-center gap-2">
            {data.invalidRecords.length === 0 ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-amber-600" />
            )}
            ভৌগোলিক ডেটা শুদ্ধতা অডিট (Coordinate Integrity Audit)
          </h2>

          {data.invalidRecords.length === 0 ? (
            <p className="text-emerald-700 dark:text-emerald-400">
              কোনো ত্রুটিপূর্ণ, ফাঁকা, (0, 0), বাংলাদেশের বাইরের অথবা ডুপ্লিকেট স্থানাঙ্ক পাওয়া যায়নি।
            </p>
          ) : (
            <div className="divide-y divide-stone-100 dark:divide-stone-800">
              {data.invalidRecords.map((rec) => (
                <div key={`${rec.entityType}-${rec.id}`} className="py-2.5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="font-bold">{rec.nameBn}</span>{' '}
                    <span className="text-stone-500">({rec.nameEn} · {rec.entityType})</span>
                    <div className="text-red-700 dark:text-red-400 text-[11px] mt-0.5">{rec.issue}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const placeMatch = rec.entityType === 'place' ? data.places.find((p) => p.id === rec.id) : null;
                      setEditing({
                        entityType: rec.entityType,
                        id: rec.id,
                        nameBn: rec.nameBn,
                        nameEn: rec.nameEn,
                        latitude: rec.latitude !== null ? String(rec.latitude) : '23.8103',
                        longitude: rec.longitude !== null ? String(rec.longitude) : '90.4125',
                        category: placeMatch?.category || 'archaeological',
                        coverImage: placeMatch?.coverImage || '',
                        isPublished: placeMatch?.isPublished ?? true,
                      });
                    }}
                    className="px-3 py-1.5 bg-amber-600 text-white font-semibold rounded-lg cursor-pointer"
                  >
                    স্থানাঙ্ক সংশোধন করুন
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Inline Coordinate / Visibility Editor Drawer */}
      {editing && (
        <form
          onSubmit={handleSaveLocation}
          className="p-5 rounded-xl border-2 border-[#14532D] dark:border-[#D4AF6A] bg-white dark:bg-[#171F1C] space-y-4 text-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[11px] uppercase tracking-wide text-[#14532D] dark:text-[#D4AF6A] font-semibold">
                স্থানাঙ্ক ও মানচিত্র এডিটর ({editing.entityType})
              </div>
              <h3 className="text-base font-bold">{editing.nameBn} — {editing.nameEn}</h3>
            </div>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-3 py-1 border border-stone-300 dark:border-stone-700 rounded-lg cursor-pointer"
            >
              বাতিল
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <label className="space-y-1">
              <span className="text-stone-500 font-medium">Latitude (20.30 – 26.75)</span>
              <input
                type="number"
                step="0.0001"
                required
                value={editing.latitude}
                onChange={(e) => setEditing({ ...editing, latitude: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17] font-mono-num"
              />
            </label>
            <label className="space-y-1">
              <span className="text-stone-500 font-medium">Longitude (87.90 – 92.85)</span>
              <input
                type="number"
                step="0.0001"
                required
                value={editing.longitude}
                onChange={(e) => setEditing({ ...editing, longitude: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17] font-mono-num"
              />
            </label>
            {editing.entityType === 'place' && (
              <>
                <label className="space-y-1">
                  <span className="text-stone-500 font-medium">ক্যাটাগরি (Category)</span>
                  <select
                    value={editing.category}
                    onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                    className="w-full px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]"
                  >
                    {PLACE_CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-stone-500 font-medium">কভার ছবি (/images/... বা https://...)</span>
                  <input
                    type="text"
                    value={editing.coverImage}
                    onChange={(e) => setEditing({ ...editing, coverImage: e.target.value })}
                    placeholder="/images/lalbagh.jpg"
                    className="w-full px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]"
                  />
                </label>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            {editing.entityType === 'place' ? (
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.isPublished}
                  onChange={(e) => setEditing({ ...editing, isPublished: e.target.checked })}
                  className="accent-[#14532D] w-4 h-4"
                />
                <span>পাবলিক মানচিত্রে প্রদর্শন করুন (Published)</span>
              </label>
            ) : (
              <span className="text-stone-500">সংরক্ষণের পর পাবলিক মানচিত্র ও সার্ভার ক্যাশ স্বয়ংক্রিয়ভাবে রিফ্রেশ হবে।</span>
            )}
            <button
              type="submit"
              disabled={savingLoc}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#14532D] text-white font-semibold rounded-lg disabled:opacity-60 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              {savingLoc ? 'সংরক্ষণ হচ্ছে...' : 'স্থানাঙ্ক সংরক্ষণ করুন'}
            </button>
          </div>
        </form>
      )}

      {/* Locations Table */}
      {data && (
        <div className="p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'place', label: `ঐতিহাসিক স্থান (${data.places.length})` },
                { id: 'district', label: `৬৪ জেলা (${data.districts.length})` },
                { id: 'local_unit', label: `উপজেলা ও গ্রাম (${data.localUnits.length})` },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setEntityTab(t.id as any)}
                  className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${
                    entityTab === t.id
                      ? 'bg-[#14532D] text-white'
                      : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute start-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="নাম বা স্লাগ খুঁজুন..."
                className="w-full ps-8 pe-3 py-1.5 border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]"
              />
            </div>
          </div>

          <div className="overflow-x-auto max-h-[420px] overflow-y-auto">
            <table className="w-full text-left">
              <thead className="sticky top-0 bg-white dark:bg-[#171F1C] border-b border-stone-200 dark:border-stone-800 text-stone-500">
                <tr>
                  <th className="py-2 pe-3">নাম</th>
                  {entityTab === 'place' && <th className="py-2 pe-3">ক্যাটাগরি</th>}
                  <th className="py-2 pe-3">স্থানাঙ্ক (Lat, Lng)</th>
                  {entityTab === 'place' && <th className="py-2 pe-3">দৃশ্যমানতা</th>}
                  <th className="py-2 text-end">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                {filteredItems.slice(0, 120).map((item: any) => (
                  <tr key={`${entityTab}-${item.id}`} className="hover:bg-stone-50/70 dark:hover:bg-stone-800/30">
                    <td className="py-2.5 pe-3">
                      <div className="font-semibold text-stone-900 dark:text-stone-100">{item.nameBn}</div>
                      <div className="text-[11px] text-stone-500">{item.nameEn}</div>
                    </td>
                    {entityTab === 'place' && (
                      <td className="py-2.5 pe-3 font-mono-num text-[11px] text-stone-600 dark:text-stone-400">
                        {item.category}
                      </td>
                    )}
                    <td className="py-2.5 pe-3 font-mono-num text-[11px]">
                      {item.latitude !== null && item.longitude !== null
                        ? `${Number(item.latitude).toFixed(4)}, ${Number(item.longitude).toFixed(4)}`
                        : 'Missing'}
                    </td>
                    {entityTab === 'place' && (
                      <td className="py-2.5 pe-3">
                        <button
                          type="button"
                          onClick={() => handleQuickVisibilityToggle(item)}
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium cursor-pointer ${
                            item.isPublished
                              ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                              : 'bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-400'
                          }`}
                        >
                          {item.isPublished ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                          {item.isPublished ? 'দৃশ্যমান' : 'লুকানো'}
                        </button>
                      </td>
                    )}
                    <td className="py-2.5 text-end">
                      <button
                        type="button"
                        onClick={() =>
                          setEditing({
                            entityType: entityTab,
                            id: item.id,
                            nameBn: item.nameBn,
                            nameEn: item.nameEn,
                            latitude: item.latitude !== null ? String(item.latitude) : '23.8103',
                            longitude: item.longitude !== null ? String(item.longitude) : '90.4125',
                            category: item.category || 'archaeological',
                            coverImage: item.coverImage || '',
                            isPublished: item.isPublished ?? true,
                          })
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 border border-stone-300 dark:border-stone-700 rounded-md hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
                      >
                        <MapPin className="w-3 h-3" /> সম্পাদনা
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Custom GeoJSON Boundary Manager */}
      <div className="p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] space-y-3 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold">কাস্টম GeoJSON সীমানা ওভারলে (GeoJSON Boundary Overlays)</h2>
            <p className="text-[11px] text-stone-500 mt-0.5">
              অতিরিক্ত জেলা, প্রত্নতাত্ত্বিক অঞ্চল বা ঐতিহাসিক সীমারেখা যোগ করতে বৈধ GeoJSON FeatureCollection আপলোড বা পেস্ট করুন।
            </p>
          </div>
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-stone-300 dark:border-stone-700 rounded-lg cursor-pointer hover:bg-stone-100 dark:hover:bg-stone-800">
            <Upload className="w-3.5 h-3.5" />
            <span>.geojson ফাইল আপলোড</span>
            <input type="file" accept=".json,.geojson,application/geo+json,application/json" onChange={handleGeoJsonFile} className="hidden" />
          </label>
        </div>

        <textarea
          rows={6}
          value={geojsonText}
          onChange={(e) => setGeojsonText(e.target.value)}
          placeholder='{"type":"FeatureCollection","features":[]}'
          className="w-full p-3 font-mono-num text-[11px] border border-stone-300 dark:border-stone-700 rounded-lg bg-[#FAF8F4] dark:bg-[#131A17]"
        />

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={savingGeojson}
            onClick={handleSaveGeoJson}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#14532D] text-white font-semibold rounded-lg disabled:opacity-60 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            {savingGeojson ? 'সংরক্ষণ হচ্ছে...' : 'GeoJSON সংরক্ষণ করুন'}
          </button>
          {geojsonText.trim().length > 0 && (
            <button
              type="button"
              onClick={() => setGeojsonText('')}
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-lg cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> মুছুন
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
