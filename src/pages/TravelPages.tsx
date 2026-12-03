import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Bell,
  Calendar,
  CalendarPlus,
  Car,
  Check,
  CheckCircle2,
  CheckSquare,
  Clock,
  Compass,
  Copy,
  ExternalLink,
  FilePlus2,
  Globe,
  MapPin,
  PhoneCall,
  Plane,
  Plus,
  Printer,
  Save,
  Search,
  Share2,
  ShieldCheck,
  Square,
  Sun,
  Train,
  Trash2,
  Utensils,
  Volume2,
  XCircle,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { HistoricalPlaceItem, ItineraryDayPlan, TravelItineraryItem } from '../types/encyclopedia';
import { getTravelCategoryLabel, TRAVEL_CATEGORIES } from '../lib/i18n';
import { fetchCachedJson, haversineKm, prefetchJson } from '../lib/apiCache';
import { Breadcrumbs } from '../components/SourcesSection';
import { MediaImage } from '../components/MediaImage';
import { createManagedTileLayer, PublicMapConfig } from '../lib/mapTiles';

// 1. INTERNATIONAL TRAVEL & TOURISM DISCOVERY HUB (/travel)
export const TravelHubPage: React.FC = () => {
  const { lang, navigate, setPageSeo } = useApp();
  const [destinations, setDestinations] = useState<HistoricalPlaceItem[]>([]);
  const [divisions, setDivisions] = useState<any[]>([]);
  const [category, setCategory] = useState('all');
  const [season, setSeason] = useState('all');
  const [divisionSlug, setDivisionSlug] = useState('all');
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setPageSeo(
      lang === 'bn' ? 'বাংলাদেশ ভ্রমণ ও পর্যটন গাইড' : 'Bangladesh Travel Guide — Destinations, Heritage & Trip Planning',
      lang === 'bn'
        ? 'বাংলাদেশের ঐতিহাসিক স্থান, সুন্দরবন, কক্সবাজার, শ্রীমঙ্গল ও পার্বত্য চট্টগ্রামের পূর্ণাঙ্গ ভ্রমণ ও পর্যটন নির্দেশিকা।'
        : 'Complete international travel guide to Bangladesh: 15 destination categories, seasonal recommendations, interactive Trip Planner, and Foreign Visitor Support.'
    );
    fetchCachedJson<any>('/api/travel/destinations', 180_000)
      .then((d) => {
        setDestinations(d.destinations || []);
        setDivisions(d.divisions || []);
      })
      .finally(() => setLoading(false));
  }, [lang, setPageSeo]);

  const filtered = useMemo(() => {
    return destinations.filter((p) => {
      if (category !== 'all' && p.travelCategory !== category && p.category !== category) return false;
      if (season !== 'all' && p.bestSeason !== season && p.bestSeason !== 'all_year') return false;
      if (divisionSlug !== 'all' && p.division?.slug !== divisionSlug) return false;
      if (q.trim()) {
        const lower = q.toLowerCase();
        return `${p.nameBn} ${p.nameEn} ${p.summaryBn} ${p.summaryEn} ${p.district?.nameBn || ''} ${p.district?.nameEn || ''}`
          .toLowerCase()
          .includes(lower);
      }
      return true;
    });
  }, [destinations, category, season, divisionSlug, q]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
      <Breadcrumbs
        items={[
          { label: lang === 'bn' ? 'হোম' : 'Home', onClick: () => navigate('/') },
          { label: lang === 'bn' ? 'বাংলাদেশ ভ্রমণ গাইড' : 'Bangladesh Travel Guide' },
        ]}
      />

      {/* Travel Hero */}
      <section className="relative rounded-2xl overflow-hidden bg-[#0D1A12] text-white p-6 sm:p-10">
        <div className="absolute inset-0">
          <img
            src="/src/assets/images/archive_bengal_river_1796108706157.jpg"
            alt="Riverine Bangladesh Travel"
            className="w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0D1A12]/95 via-[#0D1A12]/80 to-[#0D1A12]/50" />
        </div>
        <div className="relative max-w-3xl space-y-4">
          <p className="text-xs uppercase tracking-widest text-[#E2C27D] font-semibold">
            {lang === 'bn' ? 'দেশি ও আন্তর্জাতিক পর্যটকদের ভ্রমণ সহায়িকা' : 'International Bangladesh Travel & Tourism Platform'}
          </p>
          <h1 className="text-2xl sm:text-4xl font-bold leading-tight">
            {lang === 'bn'
              ? 'ঐতিহ্য, নদী, পাহাড় ও প্রকৃতির বাংলাদেশ ভ্রমণ করুন'
              : 'Discover Bangladesh: Heritage Sites, Rivers, Hills & Coastal Wonders'}
          </h1>
          <p className="text-sm text-stone-200 leading-relaxed">
            {lang === 'bn'
              ? 'ইউনেস্কো বিশ্ব ঐতিহ্য, প্রাচীন প্রত্ননগরী, সুন্দরবন, কক্সবাজার ও চায়ের দেশ ঘুরে দেখার প্রামাণ্য ভ্রমণ তথ্য, ইন্টারেক্টিভ ট্রিপ প্ল্যানার এবং বিদেশি পর্যটক সহায়তা কেন্দ্র।'
              : 'Explore UNESCO landmarks, the Sundarbans, Cox’s Bazar, Sylhet tea valleys, and ancient capitals with verified travel guidance, an interactive Trip Planner, and our Foreign Visitor Support Center.'}
          </p>
          <div className="flex flex-wrap gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => navigate('/travel/planner')}
              className="px-5 py-2.5 rounded-xl bg-[#C59B48] hover:bg-[#b58c3c] text-[#0D1A12] text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <Plane className="w-4 h-4" />
              {lang === 'bn' ? 'ইন্টারেক্টিভ ট্রিপ প্ল্যানার খুলুন' : 'Open Interactive Trip Planner'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/travel/foreign-visitors')}
              className="px-5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <Globe className="w-4 h-4" />
              {lang === 'bn' ? 'বিদেশি পর্যটক সহায়তা কেন্দ্র' : 'Foreign Visitor Support Center'}
            </button>
          </div>
        </div>
      </section>

      {/* Seasonal & Division Filter Strip */}
      <div className="p-4 sm:p-5 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute start-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={lang === 'bn' ? 'গন্তব্য বা জেলা খুঁজুন...' : 'Search destinations or districts...'}
              className="w-full ps-9 pe-3 py-2 text-sm rounded-xl border border-stone-200 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#131B18]"
            />
          </div>

          <select
            value={season}
            onChange={(e) => setSeason(e.target.value)}
            className="px-3 py-2 text-sm rounded-xl border border-stone-200 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#131B18]"
          >
            <option value="all">{lang === 'bn' ? 'সকল ভ্রমণ মৌসুম' : 'All Seasons'}</option>
            <option value="winter">{lang === 'bn' ? 'শীতকাল (নভেম্বর – ফেব্রুয়ারি)' : 'Winter (Nov – Feb · Peak Heritage)'}</option>
            <option value="monsoon">{lang === 'bn' ? 'বর্ষাকাল (জুন – সেপ্টেম্বর)' : 'Monsoon (Jun – Sep · Lush Rivers)'}</option>
            <option value="autumn">{lang === 'bn' ? 'শরৎ ও হেমন্ত (অক্টোবর)' : 'Autumn (Oct)'}</option>
            <option value="all_year">{lang === 'bn' ? 'সারা বছর ভ্রমণযোগ্য' : 'Year-Round'}</option>
          </select>

          <select
            value={divisionSlug}
            onChange={(e) => setDivisionSlug(e.target.value)}
            className="px-3 py-2 text-sm rounded-xl border border-stone-200 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#131B18]"
          >
            <option value="all">{lang === 'bn' ? 'সকল ৮টি বিভাগ' : 'All 8 Divisions'}</option>
            {divisions.map((d) => (
              <option key={d.id} value={d.slug}>
                {lang === 'bn' ? d.nameBn : d.nameEn}
              </option>
            ))}
          </select>
        </div>

        {/* 15 Destination Category Chips */}
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {TRAVEL_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                category === cat.id
                  ? 'bg-[#14532D] text-white'
                  : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-200'
              }`}
            >
              {lang === 'bn' ? cat.bn : cat.en}
            </button>
          ))}
        </div>
      </div>

      {/* Destinations Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-80 rounded-xl bg-stone-200 dark:bg-stone-800" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-12 text-center rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C]">
          <p className="text-sm text-stone-500">
            {lang === 'bn' ? 'এই ফিল্টারে কোনো গন্তব্য পাওয়া যায়নি।' : 'No destinations matched this filter.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((dest) => (
            <article
              key={dest.id}
              onMouseEnter={() => prefetchJson(`/api/places/${dest.slug}?lang=${lang}`)}
              className="group border border-stone-200 dark:border-stone-800 rounded-xl overflow-hidden bg-white dark:bg-[#171F1C] flex flex-col justify-between"
            >
              <div onClick={() => navigate(`/places/${dest.slug}`)} className="cursor-pointer">
                <MediaImage
                  src={dest.coverImage}
                  alt={lang === 'bn' ? dest.nameBn : dest.nameEn}
                  aspectClass="aspect-[4/3]"
                  className="group-hover:[&_img]:scale-[1.03]"
                />
                <div className="p-5">
                  <div className="flex items-center justify-between gap-2 text-xs text-stone-500 mb-1.5">
                    <span className="text-[#14532D] dark:text-[#D4AF6A] font-semibold truncate">
                      {getTravelCategoryLabel(dest.travelCategory || dest.category, lang)}
                    </span>
                    {dest.bestSeason && (
                      <span className="inline-flex items-center gap-1 shrink-0 capitalize">
                        <Sun className="w-3 h-3 text-[#A17A2F]" />
                        {dest.bestSeason.replace('_', ' ')}
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg font-bold group-hover:text-[#14532D] dark:group-hover:text-[#D4AF6A] mb-2">
                    {lang === 'bn' ? dest.nameBn : dest.nameEn}
                  </h2>
                  <p className="text-xs text-stone-600 dark:text-stone-400 line-clamp-3 leading-relaxed">
                    {lang === 'bn' ? dest.summaryBn : dest.summaryEn}
                  </p>
                </div>
              </div>
              <div className="px-5 py-3.5 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1 text-stone-500 truncate">
                  <MapPin className="w-3.5 h-3.5 text-[#991B1B] shrink-0" />
                  <span className="truncate">
                    {dest.district ? (lang === 'bn' ? dest.district.nameBn : dest.district.nameEn) : dest.exactLocationBn}
                  </span>
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => navigate(`/travel/planner?add=${dest.slug}`)}
                    className="px-2.5 py-1 rounded-md bg-[#14532D]/10 text-[#14532D] dark:text-[#D4AF6A] font-semibold hover:bg-[#14532D] hover:text-white transition-colors cursor-pointer"
                  >
                    + {lang === 'bn' ? 'প্ল্যান' : 'Plan'}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(`/places/${dest.slug}`)}
                    className="font-semibold text-stone-700 dark:text-stone-200 hover:text-[#14532D] cursor-pointer"
                  >
                    {lang === 'bn' ? 'গাইড →' : 'Guide →'}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

// Helper: format local datetime string to RFC 5545 floating ICS format
function toIcsDateTime(dtStr: string): string {
  const d = new Date(dtStr);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
}

function escapeIcsText(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
}

const TRIP_DRAFT_KEY = 'banglar_itihas_trip_draft_v2';
const ARRIVAL_CHECKLIST_KEY = 'banglar_itihas_arrival_checklist_v1';

// 2. INTERACTIVE MULTI-DAY TRIP PLANNER (/travel/planner & /travel/itinerary/:shareCode)
export const TripPlannerPage: React.FC<{ shareCode?: string }> = ({ shareCode }) => {
  const { lang, navigate, bootstrap, dbUser, getIdToken, setPageSeo } = useApp();
  const defaultTitle =
    lang === 'bn' ? 'আমার বাংলাদেশ ঐতিহ্য ও ভ্রমণ পরিকল্পনা' : 'My Bangladesh Heritage & Discovery Itinerary';

  const [title, setTitle] = useState(defaultTitle);
  const [tripType, setTripType] = useState<
    'one_day' | 'weekend' | 'multi_day' | 'district_tour' | 'historical_tour' | 'custom'
  >('historical_tour');
  const [startLocation, setStartLocation] = useState('Dhaka');
  const [startDate, setStartDate] = useState('');
  const [days, setDays] = useState<ItineraryDayPlan[]>([
    { dayNumber: 1, title: lang === 'bn' ? 'দিন ১ — ঢাকা ও সোনারগাঁও' : 'Day 1 — Dhaka & Heritage Start', stops: [] },
    { dayNumber: 2, title: lang === 'bn' ? 'দিন ২ — ঐতিহাসিক ও প্রাকৃতিক গন্তব্য' : 'Day 2 — Regional Discovery', stops: [] },
  ]);
  const [activeDayIdx, setActiveDayIdx] = useState(0);
  const [placeSearch, setPlaceSearch] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [savedItinerary, setSavedItinerary] = useState<TravelItineraryItem | null>(null);
  const [mySavedList, setMySavedList] = useState<TravelItineraryItem[]>([]);
  const [copiedLink, setCopiedLink] = useState(false);
  const [openReminderKey, setOpenReminderKey] = useState<string | null>(null);
  const [notifStatus, setNotifStatus] = useState<string | null>(null);
  const [draftHydrated, setDraftHydrated] = useState(false);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const routeLayerRef = useRef<L.LayerGroup | null>(null);

  const allPlaces = bootstrap?.places || [];

  useEffect(() => {
    setPageSeo(
      lang === 'bn' ? 'বাংলাদেশ ট্রিপ প্ল্যানার, রিমাইন্ডার ও ভ্রমণ চেকলিস্ট' : 'Bangladesh Trip Planner, Reminders & Travel Checklist'
    );
  }, [lang, setPageSeo]);

  // Load shared itinerary OR restore local draft
  useEffect(() => {
    if (shareCode) {
      fetch(`/api/travel/itineraries/${shareCode}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((it: TravelItineraryItem | null) => {
          if (it) {
            setTitle(it.title);
            setTripType(it.tripType as any);
            setStartLocation(it.startLocation);
            setStartDate(it.startDate || '');
            setDays(Array.isArray(it.daysJson) && it.daysJson.length ? it.daysJson : []);
            setSavedItinerary(it);
          }
          setDraftHydrated(true);
        })
        .catch(() => setDraftHydrated(true));
      return;
    }

    try {
      const raw = localStorage.getItem(TRIP_DRAFT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.days) && parsed.days.length > 0) {
          if (parsed.title) setTitle(parsed.title);
          if (parsed.tripType) setTripType(parsed.tripType);
          if (parsed.startLocation) setStartLocation(parsed.startLocation);
          if (typeof parsed.startDate === 'string') setStartDate(parsed.startDate);
          setDays(parsed.days);
        }
      }
    } catch {
      // Ignore corrupt draft
    }
    setDraftHydrated(true);
  }, [shareCode]);

  // Pre-add place from ?add=slug query param
  useEffect(() => {
    if (!draftHydrated || shareCode || allPlaces.length === 0) return;
    const addSlug = new URLSearchParams(window.location.search).get('add');
    if (!addSlug) return;
    const target = allPlaces.find((p) => p.slug === addSlug);
    if (!target) return;

    setDays((prev) => {
      const already = prev.some((d) => d.stops.some((s) => s.placeSlug === target.slug));
      if (already) return prev;
      const copy = [...prev];
      if (!copy[0]) {
        copy.push({ dayNumber: 1, title: lang === 'bn' ? 'দিন ১' : 'Day 1', stops: [] });
      }
      copy[0] = {
        ...copy[0],
        stops: [
          ...copy[0].stops,
          {
            placeSlug: target.slug,
            nameBn: target.nameBn,
            nameEn: target.nameEn,
            latitude: target.latitude,
            longitude: target.longitude,
            category: target.category,
            visited: false,
          },
        ],
      };
      return copy;
    });
  }, [draftHydrated, shareCode, allPlaces.length, lang]);

  // Auto-save local draft when editing unsaved planner
  useEffect(() => {
    if (!draftHydrated || shareCode) return;
    try {
      localStorage.setItem(
        TRIP_DRAFT_KEY,
        JSON.stringify({ title, tripType, startLocation, startDate, days })
      );
    } catch {
      // Ignore quota errors
    }
  }, [draftHydrated, shareCode, title, tripType, startLocation, startDate, days]);

  useEffect(() => {
    getIdToken().then((token) => {
      fetch('/api/travel/itineraries', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      })
        .then((r) => r.json())
        .then((list) => Array.isArray(list) && setMySavedList(list))
        .catch(() => {});
    });
  }, [getIdToken, dbUser]);

  // Compute exact Haversine route distance & visited / reminder stats
  const flatStops = useMemo(
    () =>
      days.flatMap((d, dayIdx) =>
        d.stops.map((s, stopIdx) => ({ ...s, dayNumber: d.dayNumber, dayIdx, stopIdx }))
      ),
    [days]
  );

  const visitedCount = useMemo(() => flatStops.filter((s) => Boolean(s.visited)).length, [flatStops]);
  const completionPct = flatStops.length > 0 ? Math.round((visitedCount / flatStops.length) * 100) : 0;

  const upcomingReminders = useMemo(() => {
    return flatStops
      .filter((s) => Boolean(s.reminderAt))
      .sort((a, b) => new Date(a.reminderAt!).getTime() - new Date(b.reminderAt!).getTime());
  }, [flatStops]);

  const totalKm = useMemo(() => {
    let total = 0;
    for (let i = 1; i < flatStops.length; i++) {
      total += haversineKm(
        flatStops[i - 1].latitude,
        flatStops[i - 1].longitude,
        flatStops[i].latitude,
        flatStops[i].longitude
      );
    }
    return Math.round(total * 10) / 10;
  }, [flatStops]);

  // Render Leaflet Route Map with managed CARTO/OSM tiles and distinct emerald (visited) vs crimson (upcoming) markers
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (!mapRef.current) {
      const map = L.map(mapContainerRef.current, { center: [23.8103, 90.3563], zoom: 7 });
      const initialTiles = createManagedTileLayer('osm', false).addTo(map);
      routeLayerRef.current = L.layerGroup().addTo(map);
      mapRef.current = map;

      fetchCachedJson<PublicMapConfig>('/api/map/config', 600_000)
        .then((cfg) => {
          if (!mapRef.current || !cfg?.cartoConfigured) return;
          mapRef.current.removeLayer(initialTiles);
          createManagedTileLayer(cfg.defaultStyle || 'voyager', true).addTo(mapRef.current);
        })
        .catch(() => {});
    }

    const layer = routeLayerRef.current!;
    const map = mapRef.current!;
    layer.clearLayers();

    if (flatStops.length > 0) {
      const latLngs: Array<[number, number]> = flatStops.map((s) => [s.latitude, s.longitude]);
      if (latLngs.length >= 2) {
        L.polyline(latLngs, { color: '#14532D', weight: 3, dashArray: '6 6' }).addTo(layer);
      }
      flatStops.forEach((s, idx) => {
        const isDone = Boolean(s.visited);
        const marker = L.circleMarker([s.latitude, s.longitude], {
          radius: 9,
          color: '#ffffff',
          weight: 2.5,
          fillColor: isDone ? '#15803D' : '#991B1B',
          fillOpacity: 0.95,
        });
        marker.bindTooltip(
          `${isDone ? '✓ ' : `${idx + 1}. `}${lang === 'bn' ? s.nameBn : s.nameEn}`,
          { direction: 'top' }
        );
        marker.addTo(layer);
      });
      if (latLngs.length === 1) {
        map.setView(latLngs[0], 10);
      } else {
        map.fitBounds(L.latLngBounds(latLngs), { padding: [35, 35] });
      }
    }
  }, [flatStops, lang]);

  useEffect(() => {
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  const addStopToActiveDay = (place: HistoricalPlaceItem) => {
    setDays((prev) =>
      prev.map((d, idx) =>
        idx === activeDayIdx
          ? {
              ...d,
              stops: [
                ...d.stops,
                {
                  placeSlug: place.slug,
                  nameBn: place.nameBn,
                  nameEn: place.nameEn,
                  latitude: place.latitude,
                  longitude: place.longitude,
                  category: place.category,
                  visited: false,
                },
              ],
            }
          : d
      )
    );
  };

  const toggleStopVisited = (dayIdx: number, stopIdx: number) => {
    setDays((prev) =>
      prev.map((d, dI) =>
        dI === dayIdx
          ? {
              ...d,
              stops: d.stops.map((s, sI) => {
                if (sI !== stopIdx) return s;
                const nextVisited = !s.visited;
                return {
                  ...s,
                  visited: nextVisited,
                  visitedAt: nextVisited ? new Date().toISOString() : null,
                };
              }),
            }
          : d
      )
    );
  };

  const updateStopReminder = (
    dayIdx: number,
    stopIdx: number,
    patch: { reminderAt?: string | null; reminderNote?: string | null }
  ) => {
    setDays((prev) =>
      prev.map((d, dI) =>
        dI === dayIdx
          ? {
              ...d,
              stops: d.stops.map((s, sI) => (sI === stopIdx ? { ...s, ...patch } : s)),
            }
          : d
      )
    );
  };

  const moveStop = (dayIdx: number, stopIdx: number, dir: -1 | 1) => {
    setDays((prev) =>
      prev.map((d, dI) => {
        if (dI !== dayIdx) return d;
        const target = stopIdx + dir;
        if (target < 0 || target >= d.stops.length) return d;
        const copy = [...d.stops];
        [copy[stopIdx], copy[target]] = [copy[target], copy[stopIdx]];
        return { ...d, stops: copy };
      })
    );
  };

  const removeStop = (dayIdx: number, stopIdx: number) => {
    setDays((prev) =>
      prev.map((d, idx) => (idx === dayIdx ? { ...d, stops: d.stops.filter((_, i) => i !== stopIdx) } : d))
    );
  };

  const addDay = () => {
    const nextNum = days.length + 1;
    setDays((prev) => [
      ...prev,
      { dayNumber: nextNum, title: lang === 'bn' ? `দিন ${nextNum}` : `Day ${nextNum}`, stops: [] },
    ]);
    setActiveDayIdx(days.length);
  };

  const resetNewTrip = () => {
    setSavedItinerary(null);
    setTitle(defaultTitle);
    setTripType('historical_tour');
    setStartLocation('Dhaka');
    setStartDate('');
    setDays([
      { dayNumber: 1, title: lang === 'bn' ? 'দিন ১ — ঢাকা ও সোনারগাঁও' : 'Day 1 — Dhaka & Heritage Start', stops: [] },
      { dayNumber: 2, title: lang === 'bn' ? 'দিন ২ — ঐতিহাসিক ও প্রাকৃতিক গন্তব্য' : 'Day 2 — Regional Discovery', stops: [] },
    ]);
    setActiveDayIdx(0);
    setSaveMessage(null);
    try {
      localStorage.removeItem(TRIP_DRAFT_KEY);
    } catch {
      // ignore
    }
    if (shareCode) navigate('/travel/planner');
  };

  const handleSaveItinerary = async (mode: 'create' | 'update' = 'create') => {
    setSaving(true);
    setSaveMessage(null);
    try {
      const token = await getIdToken();
      const isUpdate = mode === 'update' && Boolean(savedItinerary?.shareCode);
      const url = isUpdate
        ? `/api/travel/itineraries/${savedItinerary!.shareCode}`
        : '/api/travel/itineraries';
      const res = await fetch(url, {
        method: isUpdate ? 'PATCH' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          title: title.trim() || defaultTitle,
          tripType,
          startLocation: startLocation.trim() || 'Dhaka',
          startDate: startDate || null,
          durationDays: days.length,
          daysJson: days,
          isPublic: true,
        }),
      });
      const out = await res.json();
      if (res.ok) {
        setSavedItinerary(out);
        setMySavedList((prev) => [out, ...prev.filter((i) => i.id !== out.id)]);
        setSaveMessage(
          isUpdate
            ? lang === 'bn'
              ? 'পরিবর্তনগুলো সংরক্ষণ করা হয়েছে (চেকলিস্ট ও রিমাইন্ডারসহ)।'
              : 'Saved updates (including visited checkmarks & reminders).'
            : lang === 'bn'
            ? 'নতুন ভ্রমণ পরিকল্পনা সংরক্ষিত হয়েছে!'
            : 'Trip plan saved successfully!'
        );
      } else {
        setSaveMessage(out.error || (lang === 'bn' ? 'সংরক্ষণ করা যায়নি।' : 'Could not save itinerary.'));
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSaved = async (id: number) => {
    const token = await getIdToken();
    if (!token) return;
    const res = await fetch(`/api/travel/itineraries/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setMySavedList((prev) => prev.filter((item) => item.id !== id));
      if (savedItinerary?.id === id) setSavedItinerary(null);
    }
  };

  const handleExportIcsCalendar = () => {
    const lines: string[] = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Banglar Itihas//Bangladesh Trip Planner//EN',
      'CALSCALE:GREGORIAN',
    ];

    const nowStamp = toIcsDateTime(new Date().toISOString()) || '20260101T090000';
    let eventCount = 0;

    if (startDate) {
      const compactDate = startDate.replace(/-/g, '');
      lines.push(
        'BEGIN:VEVENT',
        `UID:trip-start-${compactDate}@banglaritihas`,
        `DTSTAMP:${nowStamp}`,
        `DTSTART;VALUE=DATE:${compactDate}`,
        `SUMMARY:${escapeIcsText(title)}`,
        `DESCRIPTION:${escapeIcsText(`Bangladesh Trip starting from ${startLocation} (${flatStops.length} places)`)}`,
        'BEGIN:VALARM',
        'TRIGGER:-PT12H',
        'ACTION:DISPLAY',
        `DESCRIPTION:${escapeIcsText(`Trip reminder: ${title}`)}`,
        'END:VALARM',
        'END:VEVENT'
      );
      eventCount++;
    }

    flatStops.forEach((s, idx) => {
      if (!s.reminderAt) return;
      const dtStart = toIcsDateTime(s.reminderAt);
      if (!dtStart) return;
      const endObj = new Date(new Date(s.reminderAt).getTime() + 60 * 60 * 1000);
      const dtEnd = toIcsDateTime(endObj.toISOString()) || dtStart;
      const stopTitle = lang === 'bn' ? s.nameBn : s.nameEn;
      lines.push(
        'BEGIN:VEVENT',
        `UID:stop-${idx}-${s.placeSlug}@banglaritihas`,
        `DTSTAMP:${nowStamp}`,
        `DTSTART:${dtStart}`,
        `DTEND:${dtEnd}`,
        `SUMMARY:${escapeIcsText(`Visit: ${stopTitle}`)}`,
        `DESCRIPTION:${escapeIcsText(s.reminderNote || `Day ${s.dayNumber} stop in ${title}`)}`,
        'BEGIN:VALARM',
        'TRIGGER:-PT60M',
        'ACTION:DISPLAY',
        `DESCRIPTION:${escapeIcsText(`Upcoming visit: ${stopTitle}`)}`,
        'END:VALARM',
        'END:VEVENT'
      );
      eventCount++;
    });

    if (eventCount === 0) {
      setNotifStatus(
        lang === 'bn'
          ? 'ক্যালেন্ডার রিমাইন্ডার এক্সপোর্ট করতে অন্তত একটি যাত্রার তারিখ অথবা কোনো স্থানে রিমাইন্ডার সময় যুক্ত করুন।'
          : 'Add a trip start date or a reminder time on any stop to export a calendar (.ics) reminder.'
      );
      return;
    }

    lines.push('END:VCALENDAR');
    const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bangladesh-trip-reminders.ics';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setNotifStatus(
      lang === 'bn'
        ? `${eventCount}টি রিমাইন্ডারসহ ক্যালেন্ডার ফাইল (.ics) ডাউনলোড হয়েছে। গুগল বা অ্যাপল ক্যালেন্ডারে ওপেন করুন।`
        : `Downloaded ${eventCount} calendar reminder(s) (.ics). Open with Google, Apple, or Outlook Calendar.`
    );
  };

  const handleEnableBrowserReminder = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setNotifStatus(
        lang === 'bn'
          ? 'এই ব্রাউজারে নোটিফিকেশন সমর্থিত নয়। অনুগ্রহ করে ক্যালেন্ডার (.ics) এক্সপোর্ট ব্যবহার করুন।'
          : 'Browser notifications are unavailable here. Use the Calendar (.ics) export instead.'
      );
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') {
      setNotifStatus(
        lang === 'bn'
          ? 'ব্রাউজার নোটিফিকেশন অনুমতি দেওয়া হয়নি। ক্যালেন্ডার (.ics) এক্সপোর্ট দিয়ে ফোনে রিমাইন্ডার সেট করুন।'
          : 'Notification permission was not granted. Use Calendar (.ics) export for phone reminders.'
      );
      return;
    }
    const nextUp = upcomingReminders[0];
    new Notification(lang === 'bn' ? 'ভ্রমণ রিমাইন্ডার সক্রিয় হয়েছে' : 'Trip Reminder Enabled', {
      body: nextUp
        ? `${lang === 'bn' ? nextUp.nameBn : nextUp.nameEn} — ${new Date(nextUp.reminderAt!).toLocaleString()}`
        : `${title} (${flatStops.length} stops)`,
    });
    setNotifStatus(lang === 'bn' ? 'ব্রাউজার রিমাইন্ডার সক্রিয় হয়েছে!' : 'Browser reminder alert confirmed!');
  };

  const catalogMatches = useMemo(() => {
    const q = placeSearch.trim().toLowerCase();
    return allPlaces
      .filter((p) => !q || `${p.nameBn} ${p.nameEn} ${p.exactLocationBn || ''}`.toLowerCase().includes(q))
      .slice(0, 14);
  }, [allPlaces, placeSearch]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <div className="print:hidden">
        <Breadcrumbs
          items={[
            { label: lang === 'bn' ? 'হোম' : 'Home', onClick: () => navigate('/') },
            { label: lang === 'bn' ? 'ভ্রমণ গাইড' : 'Travel Guide', onClick: () => navigate('/travel') },
            { label: lang === 'bn' ? 'ট্রিপ প্ল্যানার' : 'Trip Planner' },
          ]}
        />
      </div>

      {/* Header & Action Controls */}
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-stone-200 dark:border-stone-800 pb-6">
        <div className="space-y-1.5">
          <p className="text-xs uppercase tracking-widest text-[#14532D] dark:text-[#D4AF6A] font-semibold">
            {lang === 'bn' ? 'ভ্রমণ পরিকল্পনা, চেকলিস্ট ও রিমাইন্ডার' : 'Itinerary Builder, Visited Checklist & Reminders'}
          </p>
          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight">
            {lang === 'bn' ? 'বাংলাদেশ ট্রিপ প্ল্যানার' : 'Bangladesh Trip Planner'}
          </h1>
          <p className="text-sm text-stone-600 dark:text-stone-400">
            {lang === 'bn'
              ? 'দিনভিত্তিক গন্তব্য সাজান, রিমাইন্ডার সেট করুন, সংরক্ষণ করুন এবং একটি করে স্থান ঘোরা শেষ হলে টিক মার্ক দিন।'
              : 'Organize multi-day routes, set visit reminders, save your trips, and check off each destination as you explore.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 print:hidden">
          {savedItinerary ? (
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSaveItinerary('update')}
              className="px-4 py-2.5 rounded-xl bg-[#14532D] hover:bg-[#0F3F22] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {saving
                ? lang === 'bn'
                  ? 'আপডেট হচ্ছে...'
                  : 'Updating...'
                : lang === 'bn'
                ? 'পরিবর্তন সংরক্ষণ করুন'
                : 'Save Updates'}
            </button>
          ) : (
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSaveItinerary('create')}
              className="px-4 py-2.5 rounded-xl bg-[#14532D] hover:bg-[#0F3F22] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {saving
                ? lang === 'bn'
                  ? 'সংরক্ষণ হচ্ছে...'
                  : 'Saving...'
                : lang === 'bn'
                ? 'ট্রিপ সংরক্ষণ করুন'
                : 'Save Trip'}
            </button>
          )}

          <button
            type="button"
            onClick={handleExportIcsCalendar}
            className="px-3.5 py-2.5 rounded-xl border border-[#14532D]/40 bg-[#F7F4EE] dark:bg-[#151E1B] text-[#14532D] dark:text-[#D4AF6A] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-[#EFEAE0] dark:hover:bg-[#1C2824] cursor-pointer"
          >
            <CalendarPlus className="w-4 h-4" />
            {lang === 'bn' ? 'ক্যালেন্ডার রিমাইন্ডার (.ics)' : 'Export Reminders (.ics)'}
          </button>

          <button
            type="button"
            onClick={handleEnableBrowserReminder}
            className="px-3.5 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
          >
            <Bell className="w-4 h-4 text-[#A17A2F]" />
            {lang === 'bn' ? 'অ্যালার্ট' : 'Alert'}
          </button>

          {savedItinerary && (
            <button
              type="button"
              onClick={resetNewTrip}
              className="px-3.5 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
            >
              <FilePlus2 className="w-4 h-4" />
              {lang === 'bn' ? 'নতুন ট্রিপ' : 'New Trip'}
            </button>
          )}

          <button
            type="button"
            onClick={() => window.print()}
            className="px-3.5 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            {lang === 'bn' ? 'প্রিন্ট' : 'Print'}
          </button>
        </div>
      </header>

      {/* Feedback & Share Link Banner */}
      {(saveMessage || savedItinerary || notifStatus) && (
        <div className="space-y-2 print:hidden">
          {(saveMessage || savedItinerary) && (
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-900 flex flex-wrap items-center justify-between gap-3 text-sm">
              <div className="flex items-center gap-2 text-emerald-900 dark:text-emerald-200">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  {saveMessage ||
                    (lang === 'bn'
                      ? `সংরক্ষিত পরিকল্পনা লোড হয়েছে (${savedItinerary?.shareCode})`
                      : `Loaded saved trip (${savedItinerary?.shareCode})`)}
                </span>
              </div>
              {savedItinerary && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      const shareUrl = `${window.location.origin}/${lang}/travel/itinerary/${savedItinerary.shareCode}`;
                      await navigator.clipboard.writeText(shareUrl).catch(() => {});
                      setCopiedLink(true);
                      setTimeout(() => setCopiedLink(false), 2500);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#14532D] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    {copiedLink
                      ? lang === 'bn'
                        ? 'লিঙ্ক কপি হয়েছে!'
                        : 'Link Copied!'
                      : lang === 'bn'
                      ? 'শেয়ার লিঙ্ক কপি করুন'
                      : 'Copy Share Link'}
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleSaveItinerary('create')}
                    className="px-3 py-1.5 rounded-lg border border-emerald-700/40 text-emerald-900 dark:text-emerald-200 text-xs font-semibold cursor-pointer"
                  >
                    {lang === 'bn' ? 'নতুন কপি সেভ' : 'Save as Copy'}
                  </button>
                </div>
              )}
            </div>
          )}

          {notifStatus && (
            <div className="p-3.5 rounded-xl bg-[#F7F4EE] dark:bg-[#151E1B] border border-stone-200 dark:border-stone-800 text-xs sm:text-sm text-stone-700 dark:text-stone-300 flex items-center justify-between gap-3">
              <span className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#A17A2F] shrink-0" />
                {notifStatus}
              </span>
              <button
                type="button"
                onClick={() => setNotifStatus(null)}
                className="text-xs text-stone-500 hover:text-stone-800 cursor-pointer"
              >
                ✕
              </button>
            </div>
          )}
        </div>
      )}

      {/* Visited Progress Summary Strip */}
      <div className="p-5 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        <div className="md:col-span-6 space-y-2">
          <div className="flex items-center justify-between text-xs sm:text-sm">
            <span className="font-semibold text-stone-800 dark:text-stone-200 flex items-center gap-2">
              <CheckSquare className="w-4 h-4 text-[#14532D] dark:text-[#D4AF6A]" />
              {lang === 'bn'
                ? `ভ্রমণ অগ্রগতি: ${visitedCount} / ${flatStops.length} টি স্থান ঘোরা সম্পন্ন`
                : `Trip Checklist Progress: ${visitedCount} of ${flatStops.length} places visited`}
            </span>
            <span className="font-mono-num font-bold text-[#14532D] dark:text-[#D4AF6A]">{completionPct}%</span>
          </div>
          <div className="h-2.5 rounded-full bg-stone-200 dark:bg-stone-800 overflow-hidden">
            <div
              className="h-full bg-[#14532D] dark:bg-[#C59B48] transition-all duration-300"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>

        <div className="md:col-span-6 grid grid-cols-3 gap-3 text-center">
          <div className="p-2.5 rounded-xl bg-[#FAF8F4] dark:bg-[#131B18]">
            <div className="text-base sm:text-lg font-mono-num font-bold text-[#14532D] dark:text-[#D4AF6A]">
              {days.length}
            </div>
            <div className="text-[11px] text-stone-500">{lang === 'bn' ? 'মোট দিন' : 'Days'}</div>
          </div>
          <div className="p-2.5 rounded-xl bg-[#FAF8F4] dark:bg-[#131B18]">
            <div className="text-base sm:text-lg font-mono-num font-bold">{totalKm} km</div>
            <div className="text-[11px] text-stone-500">{lang === 'bn' ? 'আনুমানিক দূরত্ব' : 'Est. Route'}</div>
          </div>
          <div className="p-2.5 rounded-xl bg-[#FAF8F4] dark:bg-[#131B18]">
            <div className="text-base sm:text-lg font-mono-num font-bold text-[#A17A2F]">
              {upcomingReminders.length}
            </div>
            <div className="text-[11px] text-stone-500">{lang === 'bn' ? 'রিমাইন্ডার' : 'Reminders'}</div>
          </div>
        </div>
      </div>

      {/* Upcoming Reminders Strip */}
      {upcomingReminders.length > 0 && (
        <div className="p-4 sm:p-5 rounded-2xl border border-[#C59B48]/40 bg-[#FAF7F0] dark:bg-[#191E1A] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold flex items-center gap-2 text-[#14532D] dark:text-[#D4AF6A]">
              <Bell className="w-4 h-4 text-[#A17A2F]" />
              {lang === 'bn' ? 'আপনার সেট করা ভ্রমণ রিমাইন্ডারসমূহ' : 'Your Scheduled Trip Reminders'}
            </h2>
            <button
              type="button"
              onClick={handleExportIcsCalendar}
              className="text-xs font-semibold text-[#14532D] dark:text-[#D4AF6A] hover:underline cursor-pointer"
            >
              {lang === 'bn' ? 'সবগুলো ক্যালেন্ডারে এক্সপোর্ট করুন →' : 'Export all to Calendar →'}
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {upcomingReminders.map((rem) => (
              <div
                key={`${rem.dayIdx}-${rem.stopIdx}-${rem.placeSlug}`}
                className="p-3 rounded-xl bg-white dark:bg-[#131B18] border border-stone-200 dark:border-stone-800 flex items-start justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">
                    {rem.visited ? '✓ ' : ''}
                    {lang === 'bn' ? rem.nameBn : rem.nameEn}
                  </div>
                  <div className="text-[11px] font-mono-num text-[#A17A2F] mt-0.5 flex items-center gap-1">
                    <Clock className="w-3 h-3 shrink-0" />
                    {new Date(rem.reminderAt!).toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US', {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                  {rem.reminderNote && (
                    <p className="text-[11px] text-stone-500 mt-1 line-clamp-1">{rem.reminderNote}</p>
                  )}
                </div>
                <span className="text-[10px] font-mono-num text-stone-400 shrink-0">D{rem.dayNumber}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main 12-Col Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Trip Config & Day-by-Day Interactive Checklist */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-5 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1.5 text-stone-600 dark:text-stone-400">
                {lang === 'bn' ? 'ভ্রমণ পরিকল্পনার শিরোনাম' : 'Itinerary Title'}
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-stone-300 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#131B18]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5 text-stone-600 dark:text-stone-400">
                {lang === 'bn' ? 'ভ্রমণের ধরন' : 'Trip Style'}
              </label>
              <select
                value={tripType}
                onChange={(e) => setTripType(e.target.value as any)}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-stone-300 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#131B18]"
              >
                <option value="one_day">{lang === 'bn' ? 'একদিনের ভ্রমণ' : 'One-Day Trip'}</option>
                <option value="weekend">{lang === 'bn' ? 'সাপ্তাহিক ছুটি (উইকেন্ড)' : 'Weekend Trip'}</option>
                <option value="multi_day">{lang === 'bn' ? 'বহুদিনের ভ্রমণ' : 'Multi-Day Tour'}</option>
                <option value="district_tour">{lang === 'bn' ? 'জেলাভিত্তিক ভ্রমণ' : 'District Tour'}</option>
                <option value="historical_tour">{lang === 'bn' ? 'ঐতিহাসিক সার্কিট' : 'Historical Circuit'}</option>
                <option value="custom">{lang === 'bn' ? 'কাস্টম পরিকল্পনা' : 'Custom Itinerary'}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5 text-stone-600 dark:text-stone-400">
                {lang === 'bn' ? 'যাত্রা শুরুর শহর ও তারিখ' : 'Starting Hub & Start Date'}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={startLocation}
                  onChange={(e) => setStartLocation(e.target.value)}
                  placeholder="Dhaka"
                  className="px-3 py-2.5 text-sm rounded-xl border border-stone-300 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#131B18]"
                />
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="px-2.5 py-2.5 text-sm rounded-xl border border-stone-300 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#131B18]"
                />
              </div>
            </div>
          </div>

          {/* Day-by-Day Cards */}
          <div className="space-y-4">
            {days.map((day, dIdx) => {
              const dayDone = day.stops.filter((s) => s.visited).length;
              return (
                <div
                  key={day.dayNumber}
                  onClick={() => setActiveDayIdx(dIdx)}
                  className={`p-5 rounded-2xl border bg-white dark:bg-[#171F1C] transition-colors ${
                    activeDayIdx === dIdx
                      ? 'border-[#14532D] ring-1 ring-[#14532D]/20'
                      : 'border-stone-200 dark:border-stone-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-3.5">
                    <div className="flex items-center gap-2.5 flex-1 min-w-0">
                      <span className="text-xs font-mono-num font-bold text-[#14532D] dark:text-[#D4AF6A] shrink-0">
                        {lang === 'bn' ? `দিন ${day.dayNumber}` : `DAY ${day.dayNumber}`}
                      </span>
                      <input
                        type="text"
                        value={day.title}
                        onChange={(e) =>
                          setDays((prev) =>
                            prev.map((d, i) => (i === dIdx ? { ...d, title: e.target.value } : d))
                          )
                        }
                        className="font-bold text-sm sm:text-base bg-transparent border-b border-transparent focus:border-[#14532D] outline-none flex-1 min-w-0"
                      />
                    </div>
                    <span className="text-xs font-mono-num text-stone-500 shrink-0">
                      {dayDone}/{day.stops.length} {lang === 'bn' ? 'সম্পন্ন' : 'visited'}
                    </span>
                  </div>

                  {day.stops.length === 0 ? (
                    <p className="text-xs text-stone-500 py-4 text-center border border-dashed border-stone-300 dark:border-stone-700 rounded-xl">
                      {lang === 'bn'
                        ? 'ডান পাশের তালিকা থেকে ঐতিহাসিক বা দর্শনীয় স্থান "+ যোগ" বাটনে ক্লিক করে যুক্ত করুন।'
                        : 'Click "+ Add" on any place from the catalog on the right to add it to this day.'}
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {day.stops.map((stop, sIdx) => {
                        const remKey = `${dIdx}-${sIdx}`;
                        const isRemOpen = openReminderKey === remKey;
                        const isVisited = Boolean(stop.visited);

                        return (
                          <div
                            key={`${stop.placeSlug}-${sIdx}`}
                            className={`p-3.5 rounded-xl border transition-colors ${
                              isVisited
                                ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-200 dark:border-emerald-900/70'
                                : 'bg-[#FAF8F4] dark:bg-[#131B18] border-stone-200/80 dark:border-stone-800'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2.5">
                              {/* Visited Checkmark Toggle */}
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleStopVisited(dIdx, sIdx);
                                }}
                                aria-label={isVisited ? 'Mark as not visited' : 'Mark as visited'}
                                className="mt-0.5 shrink-0 text-[#14532D] dark:text-[#D4AF6A] hover:scale-105 transition-transform cursor-pointer"
                              >
                                {isVisited ? (
                                  <CheckSquare className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
                                ) : (
                                  <Square className="w-5 h-5 text-stone-400 hover:text-[#14532D]" />
                                )}
                              </button>

                              {/* Stop Title & Metadata */}
                              <div className="flex-1 min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      navigate(`/places/${stop.placeSlug}`);
                                    }}
                                    className={`text-sm font-semibold text-start hover:underline cursor-pointer ${
                                      isVisited ? 'line-through text-stone-500 dark:text-stone-400' : ''
                                    }`}
                                  >
                                    {lang === 'bn' ? stop.nameBn : stop.nameEn}
                                  </button>
                                  {isVisited && (
                                    <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                                      ✓ {lang === 'bn' ? 'ঘোরা শেষ' : 'Visited'}
                                    </span>
                                  )}
                                </div>

                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-stone-500 mt-1">
                                  <span className="font-mono-num">
                                    {stop.latitude.toFixed(3)}, {stop.longitude.toFixed(3)}
                                  </span>
                                  {stop.reminderAt && (
                                    <span className="inline-flex items-center gap-1 text-[#A17A2F] font-semibold">
                                      <Bell className="w-3 h-3" />
                                      {new Date(stop.reminderAt).toLocaleString(
                                        lang === 'bn' ? 'bn-BD' : 'en-US',
                                        { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }
                                      )}
                                    </span>
                                  )}
                                </div>
                                {stop.reminderNote && (
                                  <p className="text-xs text-stone-600 dark:text-stone-400 mt-1">
                                    {stop.reminderNote}
                                  </p>
                                )}
                              </div>

                              {/* Stop Actions */}
                              <div className="flex items-center gap-1 shrink-0 print:hidden">
                                <button
                                  type="button"
                                  title={lang === 'bn' ? 'রিমাইন্ডার সেট করুন' : 'Set reminder'}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setOpenReminderKey(isRemOpen ? null : remKey);
                                  }}
                                  className={`p-1.5 rounded-lg cursor-pointer transition-colors ${
                                    stop.reminderAt || isRemOpen
                                      ? 'text-[#A17A2F] bg-amber-100/70 dark:bg-amber-950/50'
                                      : 'text-stone-500 hover:bg-stone-200 dark:hover:bg-stone-800'
                                  }`}
                                >
                                  <Bell className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  disabled={sIdx === 0}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    moveStop(dIdx, sIdx, -1);
                                  }}
                                  className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 disabled:opacity-25 cursor-pointer"
                                >
                                  <ArrowUp className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  disabled={sIdx === day.stops.length - 1}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    moveStop(dIdx, sIdx, 1);
                                  }}
                                  className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 disabled:opacity-25 cursor-pointer"
                                >
                                  <ArrowDown className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    removeStop(dIdx, sIdx);
                                  }}
                                  className="p-1.5 rounded-lg text-stone-400 hover:text-red-600 cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>

                            {/* Collapsible Per-Stop Reminder Editor */}
                            {isRemOpen && (
                              <div
                                onClick={(e) => e.stopPropagation()}
                                className="mt-3 pt-3 border-t border-stone-200 dark:border-stone-800 grid grid-cols-1 sm:grid-cols-2 gap-2.5 print:hidden"
                              >
                                <div>
                                  <label className="block text-[11px] font-semibold text-stone-500 mb-1">
                                    {lang === 'bn' ? 'রিমাইন্ডারের তারিখ ও সময়' : 'Reminder Date & Time'}
                                  </label>
                                  <input
                                    type="datetime-local"
                                    value={stop.reminderAt || ''}
                                    onChange={(e) =>
                                      updateStopReminder(dIdx, sIdx, { reminderAt: e.target.value || null })
                                    }
                                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#171F1C]"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px] font-semibold text-stone-500 mb-1">
                                    {lang === 'bn' ? 'নোট (টিকিট / সময় / সাথে যা নেবেন)' : 'Note (Tickets / Tips)'}
                                  </label>
                                  <div className="flex gap-1.5">
                                    <input
                                      type="text"
                                      value={stop.reminderNote || ''}
                                      onChange={(e) =>
                                        updateStopReminder(dIdx, sIdx, { reminderNote: e.target.value })
                                      }
                                      placeholder={
                                        lang === 'bn' ? 'যেমন: সকাল ৯টায় রওনা, জাদুঘর সোমবার বন্ধ' : 'e.g. Leave 9 AM, bring water'
                                      }
                                      className="flex-1 min-w-0 px-2.5 py-1.5 text-xs rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#171F1C]"
                                    />
                                    {(stop.reminderAt || stop.reminderNote) && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          updateStopReminder(dIdx, sIdx, { reminderAt: null, reminderNote: null })
                                        }
                                        className="px-2 py-1 text-[11px] rounded-lg border border-stone-300 dark:border-stone-700 text-stone-500 hover:text-red-600 cursor-pointer"
                                      >
                                        {lang === 'bn' ? 'মুছুন' : 'Clear'}
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}

            <button
              type="button"
              onClick={addDay}
              className="w-full py-3 rounded-xl border border-dashed border-[#14532D]/50 text-[#14532D] dark:text-[#D4AF6A] text-sm font-semibold hover:bg-[#14532D]/5 inline-flex items-center justify-center gap-1.5 cursor-pointer print:hidden"
            >
              <Plus className="w-4 h-4" />
              {lang === 'bn' ? 'আরেকটি দিন যোগ করুন' : 'Add Another Day'}
            </button>
          </div>
        </div>

        {/* Right: Route Map, Place Catalog & Saved Trips */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl overflow-hidden border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C]">
            <div className="px-4 py-3 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between text-xs font-semibold">
              <span className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#991B1B]" />
                {lang === 'bn' ? 'লাইভ ভ্রমণ রুট ম্যাপ' : 'Live Route Map'}
              </span>
              <div className="flex items-center gap-3 text-[11px] font-normal text-stone-500">
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#15803D]" />
                  {lang === 'bn' ? 'ঘোরা শেষ' : 'Visited'}
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#991B1B]" />
                  {lang === 'bn' ? 'বাকি আছে' : 'Upcoming'}
                </span>
              </div>
            </div>
            <div ref={mapContainerRef} className="w-full h-[300px] z-0" />
          </div>

          {/* Add Places to Active Day */}
          <div className="p-5 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] space-y-3 print:hidden">
            <h3 className="font-bold text-sm">
              {lang === 'bn'
                ? `দিন ${days[activeDayIdx]?.dayNumber || 1}-এ গন্তব্য যোগ করুন`
                : `Add Destinations to Day ${days[activeDayIdx]?.dayNumber || 1}`}
            </h3>
            <div className="relative">
              <Search className="w-4 h-4 absolute start-3 top-2.5 text-stone-400" />
              <input
                type="text"
                value={placeSearch}
                onChange={(e) => setPlaceSearch(e.target.value)}
                placeholder={lang === 'bn' ? 'ঐতিহাসিক স্থান বা জেলা খুঁজুন...' : 'Search heritage places...'}
                className="w-full ps-9 pe-3 py-2 text-xs sm:text-sm rounded-xl border border-stone-300 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#131B18]"
              />
            </div>
            <div className="max-h-64 overflow-y-auto divide-y divide-stone-100 dark:divide-stone-800">
              {catalogMatches.map((p) => (
                <div key={p.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">{lang === 'bn' ? p.nameBn : p.nameEn}</div>
                    <div className="text-[11px] text-stone-500 truncate">{p.exactLocationBn}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => addStopToActiveDay(p)}
                    className="px-2.5 py-1.5 rounded-lg bg-[#14532D] hover:bg-[#0F3F22] text-white text-xs font-semibold shrink-0 cursor-pointer"
                  >
                    + {lang === 'bn' ? 'যোগ' : 'Add'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Saved Itineraries */}
          {mySavedList.length > 0 && (
            <div className="p-5 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] space-y-3 print:hidden">
              <h3 className="text-xs uppercase tracking-wider font-bold text-stone-500">
                {lang === 'bn' ? 'সংরক্ষিত ভ্রমণ পরিকল্পনাসমূহ' : 'Saved Trip Plans'}
              </h3>
              <div className="space-y-2">
                {mySavedList.slice(0, 8).map((it) => {
                  const stops = Array.isArray(it.daysJson) ? it.daysJson.flatMap((d) => d.stops || []) : [];
                  const done = stops.filter((s) => s.visited).length;
                  const isActive = savedItinerary?.shareCode === it.shareCode;
                  return (
                    <div
                      key={it.id}
                      className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 ${
                        isActive
                          ? 'border-[#14532D] bg-[#14532D]/5'
                          : 'border-stone-200/70 dark:border-stone-800 hover:bg-stone-50 dark:hover:bg-stone-800/40'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => navigate(`/travel/itinerary/${it.shareCode}`)}
                        className="flex-1 min-w-0 text-start cursor-pointer"
                      >
                        <div className="text-xs font-semibold truncate">{it.title}</div>
                        <div className="text-[11px] text-stone-500 font-mono-num">
                          {it.durationDays}d · {done}/{stops.length} {lang === 'bn' ? 'সম্পন্ন' : 'visited'}
                        </div>
                      </button>
                      {dbUser && it.userId === dbUser.id && (
                        <button
                          type="button"
                          onClick={() => handleDeleteSaved(it.id)}
                          aria-label="Delete saved trip"
                          className="p-1.5 text-stone-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// 3. INTERNATIONAL VISITOR SUPPORT CENTER (/travel/foreign-visitors)
export const ForeignVisitorGuidePage: React.FC = () => {
  const { lang, navigate, setPageSeo } = useApp();
  const [guide, setGuide] = useState<any | null>(null);
  const [activeTab, setActiveTab] = useState<'first48' | 'visa' | 'essentials' | 'culture' | 'emergency'>('first48');
  const [phraseQuery, setPhraseQuery] = useState('');
  const [phraseCat, setPhraseCat] = useState<string>('all');
  const [copiedPhraseIdx, setCopiedPhraseIdx] = useState<number | null>(null);
  const [checklist, setChecklist] = useState<Record<string, boolean>>({});

  const arrivalItems = [
    {
      id: 'docs',
      en: 'Print hotel confirmation, return ticket & visa / e-visa letter',
      bn: 'হোটেল বুকিং, রিটার্ন টিকিট ও ভিসার প্রিন্ট কপি সাথে রাখুন',
    },
    {
      id: 'bdt',
      en: 'Withdraw initial BDT cash (including 100 & 500 BDT notes) at arrivals ATM',
      bn: 'বিমানবন্দরের এটিএম/ব্যাংক বুথ থেকে প্রাথমিক নগদ টাকা (BDT) নিন',
    },
    {
      id: 'sim',
      en: 'Register a local 4G tourist SIM (Grameenphone / Robi / Banglalink) at arrivals',
      bn: 'অ্যারাইভাল কাউন্টার থেকে পাসপোর্ট দেখিয়ে ট্যুরিস্ট সিম নিবন্ধন করুন',
    },
    {
      id: 'apps',
      en: 'Install Uber / Pathao + download offline Bangladesh map on Google Maps',
      bn: 'উবার/পাঠাও অ্যাপ ও গুগল ম্যাপের অফলাইন বাংলাদেশ ম্যাপ ডাউনলোড করুন',
    },
    {
      id: 'adapter',
      en: 'Pack universal 220V plug adapter (Type C/D/G) and a 10,000+ mAh power bank',
      bn: '২২০ ভোল্ট ইউনিভার্সাল প্লাগ অ্যাডাপ্টার ও পাওয়ার ব্যাংক সাথে রাখুন',
    },
  ];

  useEffect(() => {
    setPageSeo(
      lang === 'bn' ? 'বিদেশি পর্যটকদের বাংলাদেশ ভ্রমণ সহায়তা কেন্দ্র' : 'Foreign Visitor Support Center — Visit Bangladesh Guide'
    );
    fetchCachedJson<any>('/api/travel/foreign-visitor-guide', 600_000)
      .then(setGuide)
      .catch(() => {});

    try {
      const saved = localStorage.getItem(ARRIVAL_CHECKLIST_KEY);
      if (saved) setChecklist(JSON.parse(saved));
    } catch {
      // ignore
    }
  }, [lang, setPageSeo]);

  const toggleChecklist = (id: string) => {
    setChecklist((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        localStorage.setItem(ARRIVAL_CHECKLIST_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const speakPhrase = (textBn: string, phonetic: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const voices = window.speechSynthesis.getVoices();
      const bnVoice = voices.find((v) => v.lang.toLowerCase().startsWith('bn'));
      const utter = new SpeechSynthesisUtterance(bnVoice ? textBn : phonetic);
      utter.lang = bnVoice ? bnVoice.lang : 'en-US';
      utter.rate = 0.88;
      if (bnVoice) utter.voice = bnVoice;
      window.speechSynthesis.speak(utter);
    } catch {
      // ignore speech errors
    }
  };

  if (!guide) {
    return <div className="max-w-5xl mx-auto px-4 py-16 animate-pulse h-96" />;
  }

  const phrases = (guide.phrasebook || []).filter((p: any) => {
    if (phraseCat !== 'all' && p.category !== phraseCat) return false;
    if (!phraseQuery.trim()) return true;
    return `${p.en} ${p.bn} ${p.phonetic}`.toLowerCase().includes(phraseQuery.toLowerCase());
  });

  const checkedCount = arrivalItems.filter((i) => checklist[i.id]).length;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <Breadcrumbs
        items={[
          { label: lang === 'bn' ? 'হোম' : 'Home', onClick: () => navigate('/') },
          { label: lang === 'bn' ? 'ভ্রমণ গাইড' : 'Travel Guide', onClick: () => navigate('/travel') },
          { label: lang === 'bn' ? 'বিদেশি পর্যটক সহায়তা' : 'Foreign Visitor Support' },
        ]}
      />

      {/* Editorial Header */}
      <header className="space-y-4 border-b border-stone-200 dark:border-stone-800 pb-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="uppercase tracking-widest text-[#14532D] dark:text-[#D4AF6A] font-semibold inline-flex items-center gap-1.5">
            <Globe className="w-4 h-4" />
            {lang === 'bn' ? 'আন্তর্জাতিক পর্যটক অভিযোজন ও সহায়িকা' : 'International Arrival & Adaptation Guide'}
          </span>
          <span className="inline-flex items-center gap-1.5 text-stone-500 font-mono-num">
            <Calendar className="w-3.5 h-3.5" />
            {lang === 'bn' ? `যাচাইকৃত: ${guide.lastVerifiedDate}` : `Verified: ${guide.lastVerifiedDate}`}
          </span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-bold tracking-tight">
          {lang === 'bn'
            ? 'বিদেশি পর্যটকদের জন্য বাংলাদেশ ভ্রমণ সহায়তা কেন্দ্র'
            : 'Welcome to Bangladesh — Foreign Visitor Guide'}
        </h1>
        <p className="text-sm sm:text-base text-stone-600 dark:text-stone-400 max-w-3xl leading-relaxed">
          {lang === 'bn'
            ? 'বিমানবন্দর থেকে হোটেলে পৌঁছানো, সিম কার্ড, লোকাল ট্রান্সপোর্ট, সাংস্কৃতিক শিষ্টাচার, বাংলা বাক্যাংশ ও জরুরি নম্বর—একজন পর্যটক যেন বাংলাদেশে এসে সহজেই মানিয়ে নিতে পারেন।'
            : 'Everything an international visitor needs to settle in smoothly from landing to exploring heritage sites: first 48 hours playbook, local apps, cultural do’s & don’ts, spoken Bangla phrasebook, and emergency numbers.'}
        </p>

        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-900/70 text-xs sm:text-sm text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{lang === 'bn' ? guide.advisoryNoticeBn : guide.advisoryNoticeEn}</span>
        </div>
      </header>

      {/* Clean Interactive Section Tabs */}
      <nav className="flex flex-wrap gap-2 border-b border-stone-200 dark:border-stone-800 pb-3">
        {(
          [
            { id: 'first48', en: 'First 48 Hours', bn: 'প্রথম ৪৮ ঘণ্টা' },
            { id: 'visa', en: 'Visa & Airports', bn: 'ভিসা ও বিমানবন্দর' },
            { id: 'essentials', en: 'Transport & Essentials', bn: 'যাতায়াত ও প্রয়োজনীয় তথ্য' },
            { id: 'culture', en: 'Culture & Phrasebook', bn: 'সংস্কৃতি ও বাংলা বাক্যাংশ' },
            { id: 'emergency', en: 'Emergency & FAQs', bn: 'জরুরি নম্বর ও প্রশ্নোত্তর' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              activeTab === t.id
                ? 'bg-[#14532D] text-white'
                : 'bg-stone-200/70 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-300/70 dark:hover:bg-stone-700'
            }`}
          >
            {lang === 'bn' ? t.bn : t.en}
          </button>
        ))}
      </nav>

      {/* TAB 1: FIRST 48 HOURS + ARRIVAL CHECKLIST */}
      {activeTab === 'first48' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-xl font-bold">
              {lang === 'bn' ? 'বিমানবন্দরে নামার পর ধাপে ধাপে করণীয়' : 'Step-by-Step Arrival Playbook'}
            </h2>
            <div className="space-y-3.5">
              {(guide.arrivalFirst48Hours || []).map((step: any) => (
                <div
                  key={step.step}
                  className="p-5 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] flex items-start gap-4"
                >
                  <div className="w-8 h-8 rounded-full bg-[#14532D] text-white font-mono-num text-sm font-bold flex items-center justify-center shrink-0">
                    {step.step}
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-bold text-sm sm:text-base">
                      {lang === 'bn' ? step.titleBn : step.titleEn}
                    </h3>
                    <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
                      {lang === 'bn' ? step.bodyBn : step.bodyEn}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            {/* Interactive Arrival Checklist */}
            <div className="p-6 rounded-2xl border border-stone-200 dark:border-stone-800 bg-[#F7F4EE] dark:bg-[#151E1B] space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-base flex items-center gap-2">
                  <CheckSquare className="w-4 h-4 text-[#14532D] dark:text-[#D4AF6A]" />
                  {lang === 'bn' ? 'অ্যারাইভাল চেকলিস্ট' : 'Arrival Readiness Checklist'}
                </h3>
                <span className="text-xs font-mono-num font-bold text-[#14532D] dark:text-[#D4AF6A]">
                  {checkedCount}/{arrivalItems.length}
                </span>
              </div>
              <div className="space-y-2.5">
                {arrivalItems.map((item) => {
                  const done = Boolean(checklist[item.id]);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleChecklist(item.id)}
                      className={`w-full text-start p-3 rounded-xl border text-xs sm:text-sm flex items-start gap-2.5 transition-colors cursor-pointer ${
                        done
                          ? 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900 text-stone-500 line-through'
                          : 'bg-white dark:bg-[#171F1C] border-stone-200 dark:border-stone-800'
                      }`}
                    >
                      {done ? (
                        <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-4 h-4 text-stone-400 shrink-0 mt-0.5" />
                      )}
                      <span>{lang === 'bn' ? item.bn : item.en}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick Emergency Box */}
            <div className="p-5 rounded-2xl border border-red-200 dark:border-red-900/60 bg-red-50/40 dark:bg-red-950/20 space-y-3">
              <h3 className="font-bold text-sm flex items-center gap-2 text-red-900 dark:text-red-300">
                <PhoneCall className="w-4 h-4" />
                {lang === 'bn' ? 'তাৎক্ষণিক জরুরি নম্বর' : 'Save These Numbers First'}
              </h3>
              <div className="grid grid-cols-2 gap-2.5">
                {(guide.emergencyContacts || []).slice(0, 4).map((c: any) => (
                  <a
                    key={c.number}
                    href={`tel:${c.number.replace(/\s+/g, '')}`}
                    className="p-2.5 rounded-xl bg-white dark:bg-[#171F1C] border border-stone-200 dark:border-stone-800 hover:border-red-400"
                  >
                    <div className="font-mono-num text-sm font-bold text-[#991B1B] dark:text-[#E2877E]">
                      {c.number}
                    </div>
                    <div className="text-[11px] text-stone-600 dark:text-stone-400 line-clamp-2 mt-0.5">
                      {lang === 'bn' ? c.labelBn : c.labelEn}
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: VISA & AIRPORTS */}
      {activeTab === 'visa' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 p-6 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-bold">{lang === 'bn' ? 'ভিসা ও প্রবেশের নিয়মাবলি' : 'Visa & Entry Guidelines'}</h2>
              <a
                href={guide.visaAndEntry.officialPortal}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#14532D] dark:text-[#D4AF6A] hover:underline"
              >
                visa.gov.bd <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
            <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
              {lang === 'bn' ? guide.visaAndEntry.passportValidityBn : guide.visaAndEntry.passportValidityEn}
            </p>
            <div className="space-y-3">
              {guide.visaAndEntry.visaTypes.map((v: any, idx: number) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-[#FAF8F4] dark:bg-[#131B18] border border-stone-200 dark:border-stone-800"
                >
                  <div className="font-bold text-sm mb-1">{lang === 'bn' ? v.nameBn : v.nameEn}</div>
                  <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
                    {lang === 'bn' ? v.detailsBn : v.detailsEn}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 space-y-4">
            <div className="p-6 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] space-y-3">
              <h3 className="font-bold text-base flex items-center gap-2">
                <Plane className="w-4 h-4 text-[#14532D] dark:text-[#D4AF6A]" />
                {lang === 'bn' ? 'আন্তর্জাতিক বিমানবন্দর' : 'International Gateways'}
              </h3>
              <ul className="space-y-2.5 text-xs sm:text-sm text-stone-700 dark:text-stone-300">
                {guide.airportsAndTransport.map((a: any) => (
                  <li key={a.code} className="pb-2 border-b border-stone-100 dark:border-stone-800 last:border-0">
                    <span className="font-mono-num font-bold text-[#14532D] dark:text-[#D4AF6A]">{a.code}</span>
                    <div className="text-xs text-stone-600 dark:text-stone-400 mt-0.5">
                      {lang === 'bn' ? a.nameBn : a.nameEn}
                    </div>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-stone-500 leading-relaxed pt-1">
                {lang === 'bn' ? guide.intercityOverviewBn : guide.intercityOverviewEn}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: TRANSPORT & DAILY ESSENTIALS */}
      {activeTab === 'essentials' && (
        <div className="space-y-8">
          <section className="space-y-4">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Train className="w-5 h-5 text-[#14532D] dark:text-[#D4AF6A]" />
              {lang === 'bn' ? 'শহরের ভেতরে ও আন্তঃজেলা যাতায়াত' : 'Getting Around Cities & Districts'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(guide.localTransportGuide || []).map((item: any, idx: number) => (
                <div
                  key={idx}
                  className="p-5 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] space-y-2"
                >
                  <div className="font-bold text-sm sm:text-base flex items-center gap-2">
                    <Car className="w-4 h-4 text-[#A17A2F] shrink-0" />
                    {lang === 'bn' ? item.modeBn : item.modeEn}
                  </div>
                  <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
                    {lang === 'bn' ? item.tipBn : item.tipEn}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Zap className="w-5 h-5 text-[#A17A2F]" />
              {lang === 'bn' ? 'দৈনন্দিন প্রয়োজনীয় তথ্য (বিদ্যুৎ, আবহাওয়া, খাবার ও পেমেন্ট)' : 'Daily Practical Essentials'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(guide.practicalEssentials || []).map((ess: any, idx: number) => (
                <div
                  key={idx}
                  className="p-5 rounded-2xl border border-stone-200 dark:border-stone-800 bg-[#FAF8F4] dark:bg-[#151E1B] space-y-1.5"
                >
                  <h3 className="font-bold text-sm sm:text-base text-[#14532D] dark:text-[#D4AF6A]">
                    {lang === 'bn' ? ess.labelBn : ess.labelEn}
                  </h3>
                  <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
                    {lang === 'bn' ? ess.valueBn : ess.valueEn}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] space-y-2">
              <h3 className="font-bold text-base">{lang === 'bn' ? 'মুদ্রা ও পেমেন্ট' : 'Currency & Payments'}</h3>
              <div className="text-xs font-semibold text-[#14532D] dark:text-[#D4AF6A]">
                {guide.currencyAndPayments.currencyName}
              </div>
              <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
                {lang === 'bn' ? guide.currencyAndPayments.cashAdviceBn : guide.currencyAndPayments.cashAdviceEn}
              </p>
              <p className="text-xs text-stone-500">
                {lang === 'bn'
                  ? guide.currencyAndPayments.mobileFinanceNoteBn
                  : guide.currencyAndPayments.mobileFinanceNoteEn}
              </p>
            </div>
            <div className="p-5 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C] space-y-2">
              <h3 className="font-bold text-base">{lang === 'bn' ? 'সিম কার্ড ও ইন্টারনেট' : 'SIM Cards & 4G Data'}</h3>
              <div className="text-xs font-semibold text-[#14532D] dark:text-[#D4AF6A]">
                {guide.connectivityAndSim.operators.join(' · ')}
              </div>
              <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
                {lang === 'bn' ? guide.connectivityAndSim.airportAdviceBn : guide.connectivityAndSim.airportAdviceEn}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: CULTURE DO'S & DON'TS + INTERACTIVE AUDIO PHRASEBOOK */}
      {activeTab === 'culture' && (
        <div className="space-y-8">
          {guide.culturalDosAndDonts && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="p-6 rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/20 space-y-3">
                <h2 className="text-lg font-bold text-emerald-900 dark:text-emerald-300 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  {lang === 'bn' ? 'যা করা উচিত (Do’s)' : 'Cultural Do’s'}
                </h2>
                <ul className="space-y-2.5 text-xs sm:text-sm text-stone-700 dark:text-stone-300">
                  {guide.culturalDosAndDonts.dos.map((d: any, i: number) => (
                    <li key={i} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{lang === 'bn' ? d.bn : d.en}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-6 rounded-2xl border border-red-200 dark:border-red-900/60 bg-red-50/40 dark:bg-red-950/20 space-y-3">
                <h2 className="text-lg font-bold text-red-900 dark:text-red-300 flex items-center gap-2">
                  <XCircle className="w-5 h-5 text-red-600" />
                  {lang === 'bn' ? 'যা এড়িয়ে চলা উচিত (Don’ts)' : 'Cultural Don’ts'}
                </h2>
                <ul className="space-y-2.5 text-xs sm:text-sm text-stone-700 dark:text-stone-300">
                  {guide.culturalDosAndDonts.donts.map((d: any, i: number) => (
                    <li key={i} className="flex items-start gap-2">
                      <XCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                      <span>{lang === 'bn' ? d.bn : d.en}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(guide.etiquetteAndSafety || []).map((item: any, idx: number) => (
              <div
                key={idx}
                className="p-5 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C]"
              >
                <h3 className="font-bold text-sm mb-2 flex items-center gap-2">
                  {idx === 1 ? (
                    <Utensils className="w-4 h-4 text-[#A17A2F]" />
                  ) : (
                    <ShieldCheck className="w-4 h-4 text-[#14532D] dark:text-[#D4AF6A]" />
                  )}
                  {lang === 'bn' ? item.titleBn : item.titleEn}
                </h3>
                <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
                  {lang === 'bn' ? item.bodyBn : item.bodyEn}
                </p>
              </div>
            ))}
          </div>

          <section className="p-6 rounded-2xl border border-stone-200 dark:border-stone-800 bg-[#F7F4EE] dark:bg-[#151E1B] space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Volume2 className="w-5 h-5 text-[#A17A2F]" />
                  {lang === 'bn' ? 'প্রয়োজনীয় বাংলা ভ্রমণ বাক্যাংশ (অডিওসহ)' : 'Interactive Bangla Travel Phrasebook'}
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  {lang === 'bn'
                    ? 'উচ্চারণ শুনতে স্পিকার আইকনে ক্লিক করুন বা কপি করে রাখুন।'
                    : 'Tap the speaker icon to hear pronunciation or copy any phrase to show locals.'}
                </p>
              </div>
              <input
                type="text"
                value={phraseQuery}
                onChange={(e) => setPhraseQuery(e.target.value)}
                placeholder={lang === 'bn' ? 'বাক্যাংশ খুঁজুন...' : 'Search phrases...'}
                className="px-3.5 py-2 text-xs sm:text-sm rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#171F1C]"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'all', en: 'All', bn: 'সবগুলো' },
                  { id: 'greetings', en: 'Greetings', bn: 'সম্ভাষণ' },
                  { id: 'navigation', en: 'Navigation', bn: 'যাতায়াত' },
                  { id: 'food', en: 'Food & Water', bn: 'খাবার ও পানি' },
                  { id: 'shopping', en: 'Shopping', bn: 'কেনাকাটা' },
                  { id: 'emergency', en: 'Emergency', bn: 'জরুরি' },
                ] as const
              ).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setPhraseCat(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    phraseCat === cat.id
                      ? 'bg-[#14532D] text-white'
                      : 'bg-white dark:bg-[#171F1C] border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300'
                  }`}
                >
                  {lang === 'bn' ? cat.bn : cat.en}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {phrases.map((p: any, idx: number) => (
                <div
                  key={`${p.phonetic}-${idx}`}
                  className="p-4 rounded-xl bg-white dark:bg-[#171F1C] border border-stone-200 dark:border-stone-800 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-xs text-stone-500">{p.en}</div>
                    <div className="text-base font-bold text-[#14532D] dark:text-[#D4AF6A] mt-0.5">{p.bn}</div>
                    <div className="text-xs font-mono-num text-stone-500 mt-0.5">{p.phonetic}</div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => speakPhrase(p.bn, p.phonetic)}
                      title={lang === 'bn' ? 'উচ্চারণ শুনুন' : 'Listen'}
                      className="p-2 rounded-lg bg-[#FAF8F4] dark:bg-[#131B18] border border-stone-200 dark:border-stone-700 text-[#14532D] dark:text-[#D4AF6A] hover:bg-[#14532D] hover:text-white transition-colors cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await navigator.clipboard.writeText(`${p.bn} (${p.phonetic})`).catch(() => {});
                        setCopiedPhraseIdx(idx);
                        setTimeout(() => setCopiedPhraseIdx(null), 1800);
                      }}
                      title={lang === 'bn' ? 'কপি করুন' : 'Copy phrase'}
                      className="p-2 rounded-lg bg-[#FAF8F4] dark:bg-[#131B18] border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:border-[#14532D] cursor-pointer"
                    >
                      {copiedPhraseIdx === idx ? (
                        <Check className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 5: EMERGENCY CONTACTS & FAQS */}
      {activeTab === 'emergency' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {(guide.emergencyContacts || []).map((c: any) => (
              <a
                key={c.number}
                href={`tel:${c.number.replace(/\s+/g, '')}`}
                className="p-5 rounded-2xl border border-red-200 dark:border-red-900/60 bg-white dark:bg-[#171F1C] hover:border-red-500 transition-colors space-y-1.5"
              >
                <div className="font-mono-num text-xl font-bold text-[#991B1B] dark:text-[#E2877E]">
                  {c.number}
                </div>
                <div className="text-xs sm:text-sm text-stone-600 dark:text-stone-400">
                  {lang === 'bn' ? c.labelBn : c.labelEn}
                </div>
              </a>
            ))}
          </div>

          <section className="space-y-3">
            <h2 className="text-2xl font-bold">
              {lang === 'bn' ? 'সাধারণ জিজ্ঞাসা (FAQs)' : 'Frequently Asked Questions'}
            </h2>
            {(guide.faqs || []).map((faq: any, idx: number) => (
              <div
                key={idx}
                className="p-5 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#171F1C]"
              >
                <h3 className="font-bold text-sm sm:text-base mb-1.5">{lang === 'bn' ? faq.qBn : faq.qEn}</h3>
                <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
                  {lang === 'bn' ? faq.aBn : faq.aEn}
                </p>
              </div>
            ))}
          </section>
        </div>
      )}

      {/* Bottom Action Footer */}
      <div className="flex flex-wrap gap-3 pt-4 border-t border-stone-200 dark:border-stone-800">
        <button
          type="button"
          onClick={() => navigate('/travel/planner')}
          className="px-5 py-3 rounded-xl bg-[#14532D] hover:bg-[#0F3F22] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
        >
          <Compass className="w-4 h-4" />
          {lang === 'bn' ? 'ট্রিপ প্ল্যানার দিয়ে যাত্রা সাজান' : 'Build Your Bangladesh Itinerary'}
        </button>
        <button
          type="button"
          onClick={() => navigate('/assistant')}
          className="px-5 py-3 rounded-xl border border-stone-300 dark:border-stone-700 text-xs sm:text-sm font-semibold hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
        >
          {lang === 'bn' ? 'এআই ভ্রমণ ও ইতিহাস সহায়ককে জিজ্ঞেস করুন' : 'Ask the AI History & Travel Assistant'}
        </button>
      </div>
    </div>
  );
};
