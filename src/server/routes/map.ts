import { Router } from 'express';
import { and, asc, eq, isNull } from 'drizzle-orm';
import { db } from '../../db/index.ts';
import { ensureSeeded } from '../../db/seed.ts';
import {
  districts,
  divisions,
  historicalPeriods,
  historicalPlaces,
  localUnits,
  siteSettings,
} from '../../db/schema.ts';
import { getOrSetCache } from '../cache.ts';

const router = Router();

// Allowed CARTO raster basemap styles (strict allowlist prevents SSRF)
const CARTO_STYLE_PATHS: Record<string, string> = {
  voyager: 'voyager',
  positron: 'light_all',
  dark_matter: 'dark_all',
};

// Lightweight in-memory LRU tile buffer cache (max 450 tiles, 24h TTL)
interface CachedTile {
  buffer: Buffer;
  contentType: string;
  provider: 'carto' | 'osm';
  expiresAt: number;
}
const tileCache = new Map<string, CachedTile>();
const MAX_TILE_CACHE = 450;

function setTileCache(key: string, entry: CachedTile) {
  if (tileCache.size >= MAX_TILE_CACHE) {
    const oldestKey = tileCache.keys().next().value;
    if (oldestKey) tileCache.delete(oldestKey);
  }
  tileCache.set(key, entry);
}

// Verified simplified GeoJSON overlays for Bangladesh's 8 Administrative Divisions
// (approximate regional bounding envelopes for clean interactive visual orientation)
export const DIVISION_BOUNDARIES_GEOJSON = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { slug: 'rangpur', nameBn: 'রংপুর বিভাগ', nameEn: 'Rangpur Division', color: '#0F766E' },
      geometry: {
        type: 'Polygon',
        coordinates: [[[88.08, 26.62], [89.88, 26.22], [89.86, 25.12], [88.95, 25.08], [88.25, 25.48], [88.08, 26.62]]],
      },
    },
    {
      type: 'Feature',
      properties: { slug: 'rajshahi', nameBn: 'রাজশাহী বিভাগ', nameEn: 'Rajshahi Division', color: '#B45309' },
      geometry: {
        type: 'Polygon',
        coordinates: [[[88.05, 25.18], [89.78, 25.12], [89.75, 23.88], [88.92, 23.95], [88.05, 24.55], [88.05, 25.18]]],
      },
    },
    {
      type: 'Feature',
      properties: { slug: 'mymensingh', nameBn: 'ময়মনসিংহ বিভাগ', nameEn: 'Mymensingh Division', color: '#15803D' },
      geometry: {
        type: 'Polygon',
        coordinates: [[[89.75, 25.25], [91.15, 25.22], [91.12, 24.32], [89.76, 24.22], [89.75, 25.25]]],
      },
    },
    {
      type: 'Feature',
      properties: { slug: 'sylhet', nameBn: 'সিলেট বিভাগ', nameEn: 'Sylhet Division', color: '#047857' },
      geometry: {
        type: 'Polygon',
        coordinates: [[[91.12, 25.22], [92.48, 25.12], [92.22, 24.08], [91.18, 24.05], [91.12, 25.22]]],
      },
    },
    {
      type: 'Feature',
      properties: { slug: 'dhaka', nameBn: 'ঢাকা বিভাগ', nameEn: 'Dhaka Division', color: '#14532D' },
      geometry: {
        type: 'Polygon',
        coordinates: [[[89.38, 24.48], [91.16, 24.38], [90.96, 23.18], [89.68, 22.92], [89.38, 23.82], [89.38, 24.48]]],
      },
    },
    {
      type: 'Feature',
      properties: { slug: 'khulna', nameBn: 'খুলনা বিভাগ', nameEn: 'Khulna Division', color: '#1D4ED8' },
      geometry: {
        type: 'Polygon',
        coordinates: [[[88.58, 24.02], [89.95, 23.68], [89.92, 21.72], [88.95, 21.65], [88.58, 23.02], [88.58, 24.02]]],
      },
    },
    {
      type: 'Feature',
      properties: { slug: 'barishal', nameBn: 'বরিশাল বিভাগ', nameEn: 'Barishal Division', color: '#0369A1' },
      geometry: {
        type: 'Polygon',
        coordinates: [[[89.88, 23.12], [91.02, 22.85], [90.88, 21.82], [89.92, 21.88], [89.88, 23.12]]],
      },
    },
    {
      type: 'Feature',
      properties: { slug: 'chattogram', nameBn: 'চট্টগ্রাম বিভাগ', nameEn: 'Chattogram Division', color: '#991B1B' },
      geometry: {
        type: 'Polygon',
        coordinates: [[[90.62, 24.18], [92.42, 23.75], [92.65, 20.82], [91.95, 20.68], [91.42, 22.22], [90.58, 22.72], [90.62, 24.18]]],
      },
    },
  ],
};

// Clearly Separated Ancient Historical Regions (Janapadas — NOT modern administrative divisions!)
export const HISTORICAL_JANAPADAS = [
  {
    id: 'pundra',
    nameBn: 'পুণ্ড্র / বরেন্দ্র (প্রাচীন জনপদ)',
    nameEn: 'Pundra / Varendra (Ancient Janapada)',
    eraBn: 'খ্রি.পূ. ৪র্থ শতক – দ্বাদশ শতক',
    eraEn: '4th Century BCE – 12th Century CE',
    capitalBn: 'পুণ্ড্রনগর (মহাস্থানগড়, বগুড়া)',
    capitalEn: 'Pundranagara (Mahasthangarh, Bogura)',
    summaryBn: 'উত্তরবঙ্গের বগুড়া, রাজশাহী, নওগাঁ, দিনাজপুর ও রংপুর অঞ্চলজুড়ে বিস্তৃত প্রাচীন বাংলার সবচেয়ে প্রাচীন নথিবদ্ধ নগর-সভ্যতা।',
    summaryEn: 'Ancient northern Bengal civilization centered at Pundranagara (Mahasthangarh), spanning Bogura, Rajshahi, Naogaon, and Dinajpur.',
    color: '#B45309',
    coordinates: [
      [25.68, 88.45],
      [25.58, 89.65],
      [24.32, 89.62],
      [24.38, 88.35],
    ],
  },
  {
    id: 'vanga',
    nameBn: 'বঙ্গ জনপদ (প্রাচীন নদীবহুল বদ্বীপ)',
    nameEn: 'Vanga Janapada (Ancient Riverine Delta)',
    eraBn: 'প্রাচীন ও আদি-মধ্যযুগ',
    eraEn: 'Ancient & Early Medieval Era',
    capitalBn: 'বিক্রমপুর ও ঢাকা-ফরিদপুর অববাহিকা',
    capitalEn: 'Bikrampur & Central-South Delta',
    summaryBn: 'পদ্মা, মেঘনা ও ব্রহ্মপুত্রের মিলিত মধ্য ও দক্ষিণ বদ্বীপ—ঢাকা, বিক্রমপুর (মুন্সীগঞ্জ), ফরিদপুর, বরিশাল ও খুলনা অঞ্চলের প্রাচীন ঐতিহাসিক জনপদ।',
    summaryEn: 'Historic riverine core covering Bikrampur, Dhaka, Faridpur, Barishal, and coastal deltaic regions from which “Bengal/Bangladesh” derives its name.',
    color: '#14532D',
    coordinates: [
      [24.08, 89.45],
      [23.95, 90.75],
      [22.15, 90.62],
      [22.25, 89.25],
    ],
  },
  {
    id: 'samatata',
    nameBn: 'সমতট জনপদ (প্রাচীন পূর্ব-দক্ষিণ বাংলা)',
    nameEn: 'Samatata Janapada (Ancient Southeast Bengal)',
    eraBn: '৪র্থ – দ্বাদশ শতক',
    eraEn: '4th – 12th Century CE',
    capitalBn: 'দেবপর্বত ও ময়নামতি (কুমিল্লা)',
    capitalEn: 'Devaparvata & Mainamati (Cumilla)',
    summaryBn: 'মেঘনার পূর্বাঞ্চল—কুমিল্লা, ব্রাহ্মণবাড়িয়া, চাঁদপুর ও নোয়াখালীজুড়ে বিস্তৃত সমৃদ্ধ বৌদ্ধ শিক্ষাকেন্দ্র ও রাজবংশীয় জনপদ।',
    summaryEn: 'East of the Meghna covering Cumilla, Brahmanbaria, Chandpur, and Noakhali—home to Shalban Vihara and the Deva/Chandra dynasties.',
    color: '#991B1B',
    coordinates: [
      [24.18, 90.78],
      [24.05, 91.42],
      [22.78, 91.42],
      [22.88, 90.68],
    ],
  },
  {
    id: 'harikela',
    nameBn: 'হরিকেল জনপদ (সিলেট ও চট্টগ্রাম অঞ্চল)',
    nameEn: 'Harikela Janapada (Sylhet–Chattogram Frontier)',
    eraBn: '৭ম – ত্রয়োদশ শতক',
    eraEn: '7th – 13th Century CE',
    capitalBn: 'প্রাচীন শ্রীহট্ট ও চট্টগ্রাম বন্দর অঞ্চল',
    capitalEn: 'Historic Srihatta & Chattogram Port Belt',
    summaryBn: 'বাংলাদেশের পূর্ব সীমান্তজুড়ে সিলেট অববাহিকা থেকে চট্টগ্রাম উপকূলীয় সামুদ্রিক বন্দর পর্যন্ত বিস্তৃত ঐতিহাসিক বাণিজ্য ও সাংস্কৃতিক জনপদ।',
    summaryEn: 'Eastern frontier kingdom linking Srihatta (Sylhet) and the maritime port of Chattogram with Southeast Asian trade routes.',
    color: '#0F766E',
    coordinates: [
      [25.12, 91.32],
      [25.02, 92.35],
      [21.65, 92.32],
      [22.05, 91.48],
    ],
  },
  {
    id: 'gauda',
    nameBn: 'গৌড় (মধ্যযুগীয় রাজধানী ও সুলতানি কেন্দ্র)',
    nameEn: 'Gauda (Ancient & Sultanate Core)',
    eraBn: '৭ম – ষোড়শ শতক',
    eraEn: '7th – 16th Century CE',
    capitalBn: 'গৌড়-লখনৌতি (চাঁপাইনবাবগঞ্জ সীমান্ত)',
    capitalEn: 'Gauda–Lakhnauti (Chapainawabganj Border)',
    summaryBn: 'রাজা শশাঙ্ক থেকে পাল, সেন এবং স্বাধীন বাংলা সুলতানি আমলের প্রধান রাজনৈতিক ও স্থাপত্যিক কেন্দ্র—বর্তমান চাঁপাইনবাবগঞ্জের ছোট সোনা মসজিদ এর সাক্ষ্য বহন করে।',
    summaryEn: 'Political heartland from King Shashanka through the Independent Bengal Sultanate, evidenced in Bangladesh by Choto Sona Mosque in Chapainawabganj.',
    color: '#7C2D12',
    coordinates: [
      [25.05, 88.02],
      [25.02, 88.58],
      [24.42, 88.56],
      [24.46, 88.02],
    ],
  },
];

// Verified Historical Heritage & Trade Routes
export const HISTORICAL_HERITAGE_ROUTES = [
  {
    id: 'grand-trunk-mughal',
    nameBn: 'ঐতিহাসিক সড়ক-ই-আযম ও মুঘল নৌ-করিডোর',
    nameEn: 'Historic Sadak-e-Azam (Grand Trunk) & Mughal Corridor',
    descriptionBn: 'ষোড়শ শতকে শের শাহ সুরি নির্মিত সোনারগাঁও থেকে ঢাকা ও চট্টগ্রাম বন্দর অভিমুখী ঐতিহাসিক বাণিজ্য ও সামরিক পথ।',
    descriptionEn: 'Historic 16th-century Sher Shah Suri & Mughal corridor linking Sonargaon, Dhaka, Cumilla, and Chattogram Port.',
    color: '#991B1B',
    waypoints: [
      [23.6458, 90.6003], // Sonargaon
      [23.7196, 90.3881], // Lalbagh Fort / Dhaka
      [23.4282, 91.1369], // Mainamati, Cumilla
      [22.3569, 91.7832], // Chattogram
    ],
  },
  {
    id: 'varendra-archaeological',
    nameBn: 'উত্তরবঙ্গ প্রত্নতাত্ত্বিক ও বৌদ্ধবিহার পথ',
    nameEn: 'North Bengal Archaeological & Buddhist Circuit',
    descriptionBn: 'মহাস্থানগড়, পাহাড়পুর সোমপুর মহাবিহার, কান্তজিউ মন্দির ও ছোট সোনা মসজিদ সংযোগকারী প্রাচীন বরেন্দ্র ঐতিহ্য পথ।',
    descriptionEn: 'Ancient Varendra corridor connecting Mahasthangarh, Paharpur Somapura Mahavihara, Kantajew Temple, and Choto Sona Mosque.',
    color: '#A17A2F',
    waypoints: [
      [24.8235, 88.1656], // Choto Sona Mosque
      [25.0312, 88.9765], // Paharpur
      [24.9613, 89.3426], // Mahasthangarh
      [25.7833, 88.6606], // Kantajew Temple
    ],
  },
];

// 1. Public Map Config (returns Admin-configured default style, layers, CARTO availability, & historical overlays)
router.get('/config', async (_req, res) => {
  try {
    await ensureSeeded();
    const { data, hit } = await getOrSetCache('public:map:config', 600_000, async () => {
      const rows = await db.select().from(siteSettings);
      const settingsMap: Record<string, any> = {};
      for (const r of rows) settingsMap[r.key] = r.value;

      const defaultStyle = settingsMap.map_default_style?.style || 'voyager';
      const enabledLayers = {
        districts: true,
        places: true,
        localUnits: true,
        divisionBoundaries: false,
        historicalRegions: false,
        heritageRoutes: false,
        ...(settingsMap.map_enabled_layers || {}),
      };
      const customBoundaries = settingsMap.map_geojson_boundaries || null;

      return {
        defaultStyle,
        cartoConfigured: Boolean(process.env.CARTO_API_KEY && process.env.CARTO_API_KEY.trim().length > 4),
        enabledLayers,
        divisionBoundaries: DIVISION_BOUNDARIES_GEOJSON,
        customBoundaries,
        historicalRegions: HISTORICAL_JANAPADAS,
        historicalRoutes: HISTORICAL_HERITAGE_ROUTES,
      };
    });

    res.setHeader('X-Cache', hit ? 'HIT' : 'MISS');
    res.setHeader('Cache-Control', 'public, max-age=300, stale-while-revalidate=1200');
    res.json(data);
  } catch (error) {
    console.error('Map config error:', error);
    res.status(500).json({ error: 'Failed to load map configuration.' });
  }
});

// 2. Secure Server-Side Tile Proxy for CARTO Basemaps (never exposes CARTO_API_KEY to browser)
// Automatically detects watermarked ("wm-") responses or missing key and falls back to clean OSM tiles
router.get('/tiles/:style/:z/:x/:y.png', async (req, res) => {
  try {
    const style = String(req.params.style || '').toLowerCase();
    const z = Number(req.params.z);
    const x = Number(req.params.x);
    const y = Number(req.params.y);

    const cartoStylePath = CARTO_STYLE_PATHS[style];
    if (!cartoStylePath) {
      return res.status(400).json({ error: 'Unsupported map tile style.' });
    }
    if (!Number.isInteger(z) || z < 0 || z > 19) {
      return res.status(400).json({ error: 'Invalid zoom level.' });
    }
    const maxTile = 1 << z;
    if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0 || x >= maxTile || y >= maxTile) {
      return res.status(400).json({ error: 'Invalid tile coordinates.' });
    }

    const cartoKey = process.env.CARTO_API_KEY?.trim() || '';
    const cacheKey = `${cartoKey ? 'carto' : 'osm'}:${style}:${z}:${x}:${y}`;
    const cached = tileCache.get(cacheKey);
    if (cached && Date.now() < cached.expiresAt) {
      res.setHeader('Content-Type', cached.contentType);
      res.setHeader('Cache-Control', 'public, max-age=86400, immutable');
      res.setHeader('X-Tile-Provider', cached.provider);
      res.setHeader('X-Cache', 'HIT');
      return res.send(cached.buffer);
    }

    const fetchWithTimeout = async (url: string, headers: Record<string, string>) => {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 7000);
      try {
        return await fetch(url, { headers, signal: ctrl.signal });
      } finally {
        clearTimeout(timer);
      }
    };

    // Attempt authenticated CARTO raster tile first if CARTO_API_KEY is configured
    if (cartoKey.length > 4) {
      const cartoUrl = `https://basemaps.cartocdn.com/rastertiles/${cartoStylePath}/${z}/${x}/${y}.png?key=${encodeURIComponent(cartoKey)}`;
      try {
        const upstream = await fetchWithTimeout(cartoUrl, {
          'User-Agent': 'BangladeshHeritageExplorer/2.0 (Educational GIS Encyclopedia)',
          Accept: 'image/png,image/*;q=0.9',
        });
        const etag = String(upstream.headers.get('etag') || '');
        // CARTO returns etag starting with "wm-" when API key is missing, invalid, or restricted
        const isWatermark = etag.includes('wm-');
        if (upstream.ok && !isWatermark) {
          const buf = Buffer.from(await upstream.arrayBuffer());
          const contentType = upstream.headers.get('content-type') || 'image/png';
          setTileCache(cacheKey, {
            buffer: buf,
            contentType,
            provider: 'carto',
            expiresAt: Date.now() + 86_400_000,
          });
          res.setHeader('Content-Type', contentType);
          res.setHeader('Cache-Control', 'public, max-age=86400, immutable');
          res.setHeader('X-Tile-Provider', 'carto');
          res.setHeader('X-Cache', 'MISS');
          return res.send(buf);
        }
      } catch {
        // Fall through to clean OpenStreetMap fallback
      }
    }

    // Watermark-free OpenStreetMap fallback when CARTO_API_KEY is unset or unavailable
    const osmUrl = `https://tile.openstreetmap.org/${z}/${x}/${y}.png`;
    const osmRes = await fetchWithTimeout(osmUrl, {
      'User-Agent': 'BangladeshHeritageExplorer/2.0 (https://banglar-itihas.edu; contact@banglar-itihas.edu)',
      Accept: 'image/png,image/*;q=0.9',
    });

    if (!osmRes.ok) {
      return res.status(502).json({ error: 'Upstream map tiles temporarily unavailable.' });
    }

    const buf = Buffer.from(await osmRes.arrayBuffer());
    const contentType = osmRes.headers.get('content-type') || 'image/png';
    setTileCache(cacheKey, {
      buffer: buf,
      contentType,
      provider: 'osm',
      expiresAt: Date.now() + 86_400_000,
    });
    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'public, max-age=86400, immutable');
    res.setHeader('X-Tile-Provider', 'osm');
    res.setHeader('X-Cache', 'MISS');
    return res.send(buf);
  } catch (error) {
    console.error('Tile proxy error:', error);
    res.status(502).json({ error: 'Map tile loading failed.' });
  }
});

// 3. Viewport-Aware Geo Query Endpoint (supports large datasets & dynamic zoom filtering)
router.get('/viewport', async (req, res) => {
  try {
    await ensureSeeded();
    const minLat = Number(req.query.minLat ?? 20.3);
    const maxLat = Number(req.query.maxLat ?? 26.7);
    const minLng = Number(req.query.minLng ?? 87.9);
    const maxLng = Number(req.query.maxLng ?? 92.8);
    const zoom = Number(req.query.zoom ?? 7);
    const divisionId = req.query.divisionId ? Number(req.query.divisionId) : null;
    const districtId = req.query.districtId ? Number(req.query.districtId) : null;

    const { data: fullData, hit } = await getOrSetCache('public:map-viewport-base', 900_000, async () => {
      const [divs, dists, units, places, periods] = await Promise.all([
        db.select({ id: divisions.id, slug: divisions.slug, nameBn: divisions.nameBn, nameEn: divisions.nameEn, latitude: divisions.latitude, longitude: divisions.longitude }).from(divisions).orderBy(asc(divisions.id)),
        db.select({ id: districts.id, divisionId: districts.divisionId, slug: districts.slug, nameBn: districts.nameBn, nameEn: districts.nameEn, establishedYear: districts.establishedYear, formerNames: districts.formerNames, summaryBn: districts.summaryBn, summaryEn: districts.summaryEn, coverImage: districts.coverImage, latitude: districts.latitude, longitude: districts.longitude }).from(districts).orderBy(asc(districts.nameEn)),
        db.select({ id: localUnits.id, districtId: localUnits.districtId, unitType: localUnits.unitType, slug: localUnits.slug, nameBn: localUnits.nameBn, nameEn: localUnits.nameEn, nameOriginBn: localUnits.nameOriginBn, latitude: localUnits.latitude, longitude: localUnits.longitude }).from(localUnits).orderBy(asc(localUnits.id)),
        db.select({ id: historicalPlaces.id, slug: historicalPlaces.slug, districtId: historicalPlaces.districtId, periodId: historicalPlaces.periodId, category: historicalPlaces.category, travelCategory: historicalPlaces.travelCategory, nameBn: historicalPlaces.nameBn, nameEn: historicalPlaces.nameEn, coverImage: historicalPlaces.coverImage, exactLocationBn: historicalPlaces.exactLocationBn, exactLocationEn: historicalPlaces.exactLocationEn, establishedPeriodBn: historicalPlaces.establishedPeriodBn, summaryBn: historicalPlaces.summaryBn, summaryEn: historicalPlaces.summaryEn, latitude: historicalPlaces.latitude, longitude: historicalPlaces.longitude }).from(historicalPlaces).where(and(eq(historicalPlaces.isPublished, true), isNull(historicalPlaces.deletedAt))),
        db.select({ id: historicalPeriods.id, slug: historicalPeriods.slug, nameBn: historicalPeriods.nameBn, nameEn: historicalPeriods.nameEn, yearRangeBn: historicalPeriods.yearRangeBn }).from(historicalPeriods).orderBy(asc(historicalPeriods.sortOrder)),
      ]);
      return { divisions: divs, districts: dists, localUnits: units, places, periods };
    });

    const inBounds = (lat?: number | null, lng?: number | null) =>
      typeof lat === 'number' && typeof lng === 'number' && lat >= minLat && lat <= maxLat && lng >= minLng && lng <= maxLng;

    const filteredDistricts = fullData.districts.filter(
      (d) => (!divisionId || d.divisionId === divisionId) && (!districtId || d.id === districtId) && inBounds(d.latitude, d.longitude)
    );
    const allowedDistrictIds = new Set(filteredDistricts.map((d) => d.id));
    const filteredPlaces = fullData.places.filter(
      (p) => (!districtId || p.districtId === districtId) && (!divisionId || allowedDistrictIds.has(p.districtId)) && inBounds(p.latitude, p.longitude)
    );
    // Avoid overcrowding at low zoom: only emit village/local units when zoomed in >= 9 or explicitly filtered by district
    const filteredLocalUnits =
      zoom >= 9 || districtId
        ? fullData.localUnits.filter((u) => (!districtId || u.districtId === districtId) && inBounds(u.latitude, u.longitude))
        : [];

    res.setHeader('X-Cache', hit ? 'HIT' : 'MISS');
    res.setHeader('Cache-Control', 'public, max-age=120');
    res.json({
      divisions: fullData.divisions,
      districts: filteredDistricts,
      places: filteredPlaces,
      localUnits: filteredLocalUnits,
      periods: fullData.periods,
    });
  } catch (error) {
    console.error('Map viewport error:', error);
    res.status(500).json({ error: 'Failed to load viewport map features.' });
  }
});

export default router;
