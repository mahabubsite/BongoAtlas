import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  AlertTriangle,
  Compass,
  Crosshair,
  ExternalLink,
  Filter,
  Layers,
  MapPin,
  Maximize2,
  Minimize2,
  RotateCcw,
  Route,
  Search,
  X,
} from 'lucide-react';
import {
  DistrictItem,
  DivisionItem,
  HistoricalPeriodItem,
  HistoricalPlaceItem,
  LocalUnitItem,
} from '../types/encyclopedia';
import { getCategoryLabel, PLACE_CATEGORIES } from '../lib/i18n';
import { fetchCachedJson, haversineKm } from '../lib/apiCache';
import { createManagedTileLayer, MAP_STYLES, MapStyleId, PublicMapConfig } from '../lib/mapTiles';

interface BangladeshMapProps {
  divisions?: DivisionItem[];
  districts?: DistrictItem[];
  localUnits?: LocalUnitItem[];
  places?: HistoricalPlaceItem[];
  periods?: HistoricalPeriodItem[];
  lang: string;
  heightClass?: string;
  center?: [number, number];
  zoom?: number;
  showControls?: boolean;
  onSelectDistrict?: (slug: string) => void;
  onSelectPlace?: (slug: string) => void;
  onSelectLocalUnit?: (slug: string) => void;
}

interface SelectedFeatureCard {
  kind: 'place' | 'district' | 'local_unit';
  slug: string;
  title: string;
  subtitle: string;
  categoryLabel: string;
  description: string;
  coverImage?: string | null;
  latitude: number;
  longitude: number;
  distanceKm?: number | null;
}

interface MarkerRecord {
  kind: 'place' | 'district' | 'local_unit';
  id: number;
  slug: string;
  lat: number;
  lng: number;
  title: string;
  subtitle: string;
  category: string;
  categoryLabel: string;
  description: string;
  coverImage?: string | null;
  color: string;
  symbol: string;
}

const BD_CENTER: [number, number] = [23.8103, 90.3563];
const BD_BOUNDS = L.latLngBounds([20.45, 88.0], [26.65, 92.75]);

function getPlacePinVisual(category: string): { color: string; symbol: string } {
  switch (category) {
    case 'archaeology':
    case 'buddhist_vihara':
      return { color: '#B45309', symbol: '◆' };
    case 'museum':
    case 'university':
      return { color: '#4338CA', symbol: 'M' };
    case 'mosque':
    case 'temple':
    case 'shrine':
      return { color: '#0F766E', symbol: '✦' };
    case 'natural_heritage':
    case 'heritage_village':
      return { color: '#15803D', symbol: '●' };
    default:
      return { color: '#991B1B', symbol: '★' };
  }
}

function buildSafePopupElement(
  rec: MarkerRecord,
  lang: string,
  onExplore: () => void
): HTMLDivElement {
  const wrap = document.createElement('div');
  wrap.className = 'w-[250px] bg-white text-stone-900 overflow-hidden';

  if (rec.coverImage && (rec.coverImage.startsWith('/') || rec.coverImage.startsWith('https://'))) {
    const imgWrap = document.createElement('div');
    imgWrap.className = 'w-full h-28 bg-stone-200 overflow-hidden';
    const img = document.createElement('img');
    img.src = rec.coverImage;
    img.alt = rec.title;
    img.loading = 'lazy';
    img.referrerPolicy = 'no-referrer';
    img.className = 'w-full h-full object-cover';
    imgWrap.appendChild(img);
    wrap.appendChild(imgWrap);
  }

  const body = document.createElement('div');
  body.className = 'p-3 space-y-1.5';

  const cat = document.createElement('div');
  cat.className = 'text-[10px] font-bold uppercase tracking-wider';
  cat.style.color = rec.color;
  cat.textContent = rec.categoryLabel;
  body.appendChild(cat);

  const title = document.createElement('div');
  title.className = 'text-sm font-bold text-stone-900 leading-snug';
  title.textContent = rec.title;
  body.appendChild(title);

  if (rec.subtitle) {
    const sub = document.createElement('div');
    sub.className = 'text-[11px] text-stone-500';
    sub.textContent = rec.subtitle;
    body.appendChild(sub);
  }

  if (rec.description) {
    const desc = document.createElement('p');
    desc.className = 'text-xs text-stone-600 leading-relaxed';
    desc.textContent = rec.description.length > 125 ? `${rec.description.slice(0, 122)}…` : rec.description;
    body.appendChild(desc);
  }

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className =
    'mt-2 w-full py-1.5 px-3 rounded-lg text-xs font-semibold text-white cursor-pointer transition-opacity hover:opacity-90';
  btn.style.backgroundColor = '#14532D';
  btn.textContent = lang === 'bn' ? 'বিস্তারিত ইতিহাস দেখুন →' : 'Explore Details →';
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    onExplore();
  });
  body.appendChild(btn);

  wrap.appendChild(body);
  return wrap;
}

export const BangladeshMap: React.FC<BangladeshMapProps> = ({
  divisions = [],
  districts = [],
  localUnits = [],
  places = [],
  periods = [],
  lang,
  heightClass = 'h-[480px]',
  center = BD_CENTER,
  zoom = 7,
  showControls = true,
  onSelectDistrict,
  onSelectPlace,
  onSelectLocalUnit,
}) => {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markerLayerRef = useRef<L.LayerGroup | null>(null);
  const boundaryLayerRef = useRef<L.LayerGroup | null>(null);
  const historicalLayerRef = useRef<L.LayerGroup | null>(null);
  const routeLayerRef = useRef<L.LayerGroup | null>(null);
  const userLocationLayerRef = useRef<L.LayerGroup | null>(null);

  const [mapConfig, setMapConfig] = useState<PublicMapConfig | null>(null);
  const [mapStyle, setMapStyle] = useState<MapStyleId>('voyager');
  const [tileError, setTileError] = useState(false);

  // Filters (with debounced search)
  const [rawSearch, setRawSearch] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDivisionId, setSelectedDivisionId] = useState<number | 'all'>('all');
  const [selectedDistrictId, setSelectedDistrictId] = useState<number | 'all'>('all');
  const [selectedLocalUnitId, setSelectedLocalUnitId] = useState<number | 'all'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedPeriodId, setSelectedPeriodId] = useState<number | 'all'>('all');

  // Toggleable GIS layers (Admin Boundaries vs Ancient Historical Regions strictly separated)
  const [showDistricts, setShowDistricts] = useState(true);
  const [showPlaces, setShowPlaces] = useState(true);
  const [showLocalUnits, setShowLocalUnits] = useState(true);
  const [showDivisionBoundaries, setShowDivisionBoundaries] = useState(false);
  const [showHistoricalRegions, setShowHistoricalRegions] = useState(false);
  const [showHeritageRoutes, setShowHeritageRoutes] = useState(false);
  const [enableClustering, setEnableClustering] = useState(true);

  // Interactive viewport, geolocation, fullscreen & mobile bottom-sheet state
  const [currentZoom, setCurrentZoom] = useState(zoom);
  const [viewportTick, setViewportTick] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [layersMenuOpen, setLayersMenuOpen] = useState(false);
  const [selectedFeature, setSelectedFeature] = useState<SelectedFeatureCard | null>(null);
  const [userCoords, setUserCoords] = useState<[number, number] | null>(null);
  const [geoStatus, setGeoStatus] = useState<string | null>(null);

  // Debounce search input (200ms) for smooth large-dataset filtering
  useEffect(() => {
    const timer = setTimeout(() => setSearchQuery(rawSearch.trim().toLowerCase()), 200);
    return () => clearTimeout(timer);
  }, [rawSearch]);

  // Fetch admin-managed map configuration (default style, CARTO status, layers, GeoJSON overlays)
  useEffect(() => {
    let active = true;
    fetchCachedJson<PublicMapConfig>('/api/map/config', 600_000)
      .then((cfg) => {
        if (!active || !cfg) return;
        setMapConfig(cfg);
        if (cfg.defaultStyle && MAP_STYLES[cfg.defaultStyle]) {
          setMapStyle(cfg.defaultStyle);
        }
        if (cfg.enabledLayers && showControls) {
          setShowDistricts(cfg.enabledLayers.districts ?? true);
          setShowPlaces(cfg.enabledLayers.places ?? true);
          setShowLocalUnits(cfg.enabledLayers.localUnits ?? true);
          setShowDivisionBoundaries(cfg.enabledLayers.divisionBoundaries ?? false);
          setShowHistoricalRegions(cfg.enabledLayers.historicalRegions ?? false);
          setShowHeritageRoutes(cfg.enabledLayers.heritageRoutes ?? false);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [showControls]);

  const districtById = useMemo(() => new Map(districts.map((d) => [d.id, d])), [districts]);

  const districtsInDivision = useMemo(() => {
    if (selectedDivisionId === 'all') return districts;
    return districts.filter((d) => d.divisionId === selectedDivisionId);
  }, [districts, selectedDivisionId]);

  const localUnitsInDistrict = useMemo(() => {
    if (selectedDistrictId !== 'all') {
      return localUnits.filter((u) => u.districtId === selectedDistrictId);
    }
    if (selectedDivisionId !== 'all') {
      const distIds = new Set(districtsInDivision.map((d) => d.id));
      return localUnits.filter((u) => distIds.has(u.districtId));
    }
    return localUnits;
  }, [localUnits, selectedDistrictId, selectedDivisionId, districtsInDivision]);

  // Compute filtered records cleanly
  const filteredDistricts = useMemo(() => {
    return districts.filter((d) => {
      if (selectedDivisionId !== 'all' && d.divisionId !== selectedDivisionId) return false;
      if (selectedDistrictId !== 'all' && d.id !== selectedDistrictId) return false;
      if (searchQuery) {
        const hay = `${d.nameBn} ${d.nameEn} ${d.formerNames || ''}`.toLowerCase();
        if (!hay.includes(searchQuery)) return false;
      }
      return true;
    });
  }, [districts, selectedDivisionId, selectedDistrictId, searchQuery]);

  const allowedDistrictIds = useMemo(() => new Set(filteredDistricts.map((d) => d.id)), [filteredDistricts]);

  const filteredPlaces = useMemo(() => {
    return places.filter((p) => {
      if (selectedDistrictId !== 'all' && p.districtId !== selectedDistrictId) return false;
      if (selectedDivisionId !== 'all' && !allowedDistrictIds.has(p.districtId)) return false;
      if (selectedCategory !== 'all' && p.category !== selectedCategory && p.travelCategory !== selectedCategory) return false;
      if (selectedPeriodId !== 'all' && p.periodId !== selectedPeriodId) return false;
      if (searchQuery) {
        const dist = districtById.get(p.districtId);
        const hay = `${p.nameBn} ${p.nameEn} ${p.exactLocationBn || ''} ${p.summaryBn || ''} ${dist?.nameBn || ''} ${dist?.nameEn || ''}`.toLowerCase();
        if (!hay.includes(searchQuery)) return false;
      }
      return true;
    });
  }, [places, selectedDistrictId, selectedDivisionId, allowedDistrictIds, selectedCategory, selectedPeriodId, searchQuery, districtById]);

  const filteredLocalUnits = useMemo(() => {
    return localUnits.filter((u) => {
      if (typeof u.latitude !== 'number' || typeof u.longitude !== 'number') return false;
      if (selectedLocalUnitId !== 'all' && u.id !== selectedLocalUnitId) return false;
      if (selectedDistrictId !== 'all' && u.districtId !== selectedDistrictId) return false;
      if (selectedDivisionId !== 'all' && !allowedDistrictIds.has(u.districtId)) return false;
      if (searchQuery) {
        const hay = `${u.nameBn} ${u.nameEn} ${u.unitType}`.toLowerCase();
        if (!hay.includes(searchQuery)) return false;
      }
      return true;
    });
  }, [localUnits, selectedLocalUnitId, selectedDistrictId, selectedDivisionId, allowedDistrictIds, searchQuery]);

  // Nearest heritage places when user activates Current Location
  const nearbyUserPlaces = useMemo(() => {
    if (!userCoords) return [];
    return places
      .map((p) => ({
        place: p,
        distanceKm: haversineKm(userCoords[0], userCoords[1], p.latitude, p.longitude),
      }))
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, 3);
  }, [userCoords, places]);

  // Initialize Leaflet Map once with clean teardown
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center,
      zoom,
      minZoom: 6,
      maxZoom: 18,
      zoomControl: true,
      scrollWheelZoom: false,
    });

    boundaryLayerRef.current = L.layerGroup().addTo(map);
    historicalLayerRef.current = L.layerGroup().addTo(map);
    routeLayerRef.current = L.layerGroup().addTo(map);
    markerLayerRef.current = L.layerGroup().addTo(map);
    userLocationLayerRef.current = L.layerGroup().addTo(map);

    let moveDebounce: ReturnType<typeof setTimeout> | null = null;
    const onViewportChange = () => {
      if (moveDebounce) clearTimeout(moveDebounce);
      moveDebounce = setTimeout(() => {
        setCurrentZoom(map.getZoom());
        setViewportTick((t) => t + 1);
      }, 90);
    };

    map.on('zoomend moveend', onViewportChange);
    mapRef.current = map;

    return () => {
      if (moveDebounce) clearTimeout(moveDebounce);
      map.off('zoomend moveend', onViewportChange);
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
    };
  }, []);

  // Live Basemap Tile Style Switching (No page reload, zero API KEY REQUIRED watermarks)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
      tileLayerRef.current = null;
    }

    setTileError(false);
    const cartoReady = Boolean(mapConfig?.cartoConfigured);
    const newTileLayer = createManagedTileLayer(mapStyle, cartoReady, () => {
      setTileError(true);
    });
    newTileLayer.addTo(map);
    tileLayerRef.current = newTileLayer;
  }, [mapStyle, mapConfig?.cartoConfigured]);

  // Keep map size synchronized on fullscreen toggle or resize
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const t = setTimeout(() => map.invalidateSize(), 160);
    return () => clearTimeout(t);
  }, [isFullscreen]);

  // Smooth flyTo when user picks a Division, District, or Local Unit from filter dropdowns
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !showControls) return;

    if (selectedLocalUnitId !== 'all') {
      const unit = localUnits.find((u) => u.id === selectedLocalUnitId);
      if (unit && typeof unit.latitude === 'number' && typeof unit.longitude === 'number') {
        map.flyTo([unit.latitude, unit.longitude], 12, { duration: 0.7 });
      }
      return;
    }

    if (selectedDistrictId !== 'all') {
      const dist = districts.find((d) => d.id === selectedDistrictId);
      if (dist) {
        map.flyTo([dist.latitude, dist.longitude], 10, { duration: 0.7 });
      }
      return;
    }

    if (selectedDivisionId !== 'all') {
      const div = divisions.find((d) => d.id === selectedDivisionId);
      if (div) {
        map.flyTo([div.latitude, div.longitude], 8, { duration: 0.7 });
      }
    }
  }, [selectedDivisionId, selectedDistrictId, selectedLocalUnitId, divisions, districts, localUnits, showControls]);

  // Render Administrative Division Boundaries & Admin-uploaded GeoJSON Overlay
  useEffect(() => {
    const layer = boundaryLayerRef.current;
    if (!layer) return;
    layer.clearLayers();
    if (!showDivisionBoundaries || !mapConfig) return;

    const addGeoJson = (geo: any, isCustom: boolean) => {
      if (!geo || geo.type !== 'FeatureCollection' || !Array.isArray(geo.features)) return;
      try {
        L.geoJSON(geo, {
          style: (feature: any) => ({
            color: feature?.properties?.color || (isCustom ? '#7C2D12' : '#14532D'),
            weight: isCustom ? 2.5 : 1.75,
            dashArray: isCustom ? undefined : '4 4',
            fillColor: feature?.properties?.color || '#14532D',
            fillOpacity: isCustom ? 0.14 : 0.08,
          }),
          onEachFeature: (feature: any, featLayer) => {
            const p = feature?.properties || {};
            const label = lang === 'bn' ? p.nameBn || p.name || 'প্রশাসনিক সীমানা' : p.nameEn || p.name || 'Administrative Boundary';
            featLayer.bindTooltip(String(label), { sticky: true });
          },
        }).addTo(layer);
      } catch {
        // Ignore malformed custom GeoJSON gracefully
      }
    };

    if (mapConfig.divisionBoundaries) addGeoJson(mapConfig.divisionBoundaries, false);
    if (mapConfig.customBoundaries) addGeoJson(mapConfig.customBoundaries, true);
  }, [showDivisionBoundaries, mapConfig, lang]);

  // Render Ancient Historical Regions (Janapadas) — Explicitly Separate From Modern Admin Divisions
  useEffect(() => {
    const layer = historicalLayerRef.current;
    if (!layer) return;
    layer.clearLayers();
    if (!showHistoricalRegions || !mapConfig?.historicalRegions?.length) return;

    mapConfig.historicalRegions.forEach((region) => {
      const poly = L.polygon(region.coordinates, {
        color: region.color,
        weight: 2,
        dashArray: '8 5',
        fillColor: region.color,
        fillOpacity: 0.14,
      });

      const popupNode = document.createElement('div');
      popupNode.className = 'p-3 max-w-[240px] space-y-1 bg-white text-stone-900';
      const badge = document.createElement('div');
      badge.className = 'text-[10px] font-bold uppercase tracking-wider';
      badge.style.color = region.color;
      badge.textContent = lang === 'bn' ? `প্রাচীন ঐতিহাসিক জনপদ · ${region.eraBn}` : `Ancient Historical Region · ${region.eraEn}`;
      const h = document.createElement('div');
      h.className = 'text-sm font-bold';
      h.textContent = lang === 'bn' ? region.nameBn : region.nameEn;
      const cap = document.createElement('div');
      cap.className = 'text-[11px] font-medium text-stone-600';
      cap.textContent = `${lang === 'bn' ? 'প্রধান কেন্দ্র:' : 'Center:'} ${lang === 'bn' ? region.capitalBn : region.capitalEn}`;
      const p = document.createElement('p');
      p.className = 'text-xs text-stone-600 leading-relaxed pt-0.5';
      p.textContent = lang === 'bn' ? region.summaryBn : region.summaryEn;
      popupNode.append(badge, h, cap, p);

      poly.bindPopup(popupNode);
      poly.bindTooltip(lang === 'bn' ? region.nameBn : region.nameEn, { sticky: true });
      poly.addTo(layer);
    });
  }, [showHistoricalRegions, mapConfig, lang]);

  // Render Verified Historical Heritage Routes
  useEffect(() => {
    const layer = routeLayerRef.current;
    if (!layer) return;
    layer.clearLayers();
    if (!showHeritageRoutes || !mapConfig?.historicalRoutes?.length) return;

    mapConfig.historicalRoutes.forEach((rt) => {
      const line = L.polyline(rt.waypoints, {
        color: rt.color,
        weight: 3.5,
        opacity: 0.85,
        dashArray: '10 6',
      });
      line.bindTooltip(lang === 'bn' ? rt.nameBn : rt.nameEn, { sticky: true });
      const popupNode = document.createElement('div');
      popupNode.className = 'p-3 max-w-[240px] bg-white text-stone-900 space-y-1';
      const tEl = document.createElement('div');
      tEl.className = 'text-xs font-bold';
      tEl.style.color = rt.color;
      tEl.textContent = lang === 'bn' ? rt.nameBn : rt.nameEn;
      const dEl = document.createElement('p');
      dEl.className = 'text-xs text-stone-600 leading-relaxed';
      dEl.textContent = lang === 'bn' ? rt.descriptionBn : rt.descriptionEn;
      popupNode.append(tEl, dEl);
      line.bindPopup(popupNode);
      line.addTo(layer);
    });
  }, [showHeritageRoutes, mapConfig, lang]);

  // Render Viewport-Filtered Markers with Spatial Clustering & Custom Category DivIcons
  useEffect(() => {
    const map = mapRef.current;
    const layer = markerLayerRef.current;
    if (!map || !layer) return;
    layer.clearLayers();

    const bounds = map.getBounds().pad(0.25);
    const records: MarkerRecord[] = [];

    if (showDistricts) {
      for (const d of filteredDistricts) {
        if (!bounds.contains([d.latitude, d.longitude])) continue;
        records.push({
          kind: 'district',
          id: d.id,
          slug: d.slug,
          lat: d.latitude,
          lng: d.longitude,
          title: lang === 'bn' ? `${d.nameBn} জেলা` : `${d.nameEn} District`,
          subtitle: d.establishedYear
            ? `${lang === 'bn' ? 'প্রতিষ্ঠা:' : 'Est.'} ${d.establishedYear}${d.formerNames ? ` · ${d.formerNames}` : ''}`
            : d.formerNames || '',
          category: 'district',
          categoryLabel: lang === 'bn' ? 'প্রশাসনিক জেলা' : 'District',
          description: (lang === 'bn' ? d.summaryBn : d.summaryEn || d.summaryBn) || '',
          coverImage: d.coverImage,
          color: '#14532D',
          symbol: '●',
        });
      }
    }

    if (showPlaces) {
      for (const p of filteredPlaces) {
        if (!bounds.contains([p.latitude, p.longitude])) continue;
        const vis = getPlacePinVisual(p.category);
        records.push({
          kind: 'place',
          id: p.id,
          slug: p.slug,
          lat: p.latitude,
          lng: p.longitude,
          title: lang === 'bn' ? p.nameBn : p.nameEn,
          subtitle: (lang === 'bn' ? p.exactLocationBn : p.exactLocationEn || p.exactLocationBn) || p.establishedPeriodBn || '',
          category: p.category,
          categoryLabel: getCategoryLabel(p.category, lang),
          description: (lang === 'bn' ? p.summaryBn : p.summaryEn || p.summaryBn) || '',
          coverImage: p.coverImage,
          color: vis.color,
          symbol: vis.symbol,
        });
      }
    }

    // Performance: render villages/local units only when zoomed in >= 9, or explicitly searched/filtered
    const shouldRenderLocalUnits =
      showLocalUnits && (currentZoom >= 9 || selectedDistrictId !== 'all' || selectedLocalUnitId !== 'all' || searchQuery.length > 0);

    if (shouldRenderLocalUnits) {
      for (const u of filteredLocalUnits) {
        if (typeof u.latitude !== 'number' || typeof u.longitude !== 'number') continue;
        if (!bounds.contains([u.latitude, u.longitude])) continue;
        records.push({
          kind: 'local_unit',
          id: u.id,
          slug: u.slug,
          lat: u.latitude,
          lng: u.longitude,
          title: lang === 'bn' ? u.nameBn : u.nameEn,
          subtitle: u.unitType.toUpperCase(),
          category: 'local_unit',
          categoryLabel: lang === 'bn' ? 'উপজেলা / স্থানীয় জনপদ' : 'Upazila / Locality',
          description: u.nameOriginBn || '',
          coverImage: null,
          color: '#A17A2F',
          symbol: '▲',
        });
      }
    }

    const triggerExplore = (rec: MarkerRecord) => {
      if (rec.kind === 'place' && onSelectPlace) onSelectPlace(rec.slug);
      else if (rec.kind === 'district' && onSelectDistrict) onSelectDistrict(rec.slug);
      else if (rec.kind === 'local_unit' && onSelectLocalUnit) onSelectLocalUnit(rec.slug);
    };

    const renderSingleMarker = (rec: MarkerRecord) => {
      const size = rec.kind === 'place' ? 28 : rec.kind === 'district' ? 22 : 20;
      const icon = L.divIcon({
        className: 'bd-map-pin',
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
        html: `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${rec.color};color:#fff;border:2px solid #ffffff;box-shadow:0 3px 10px rgba(0,0,0,0.28);display:flex;align-items:center;justify-content:center;font-size:${rec.kind === 'place' ? '12px' : '9px'};font-weight:700;line-height:1;">${rec.symbol}</div>`,
      });

      const marker = L.marker([rec.lat, rec.lng], { icon });
      const popupEl = buildSafePopupElement(rec, lang, () => triggerExplore(rec));
      marker.bindPopup(popupEl, { maxWidth: 260, minWidth: 220 });
      marker.on('click', () => {
        const distKm = userCoords ? haversineKm(userCoords[0], userCoords[1], rec.lat, rec.lng) : null;
        setSelectedFeature({
          kind: rec.kind,
          slug: rec.slug,
          title: rec.title,
          subtitle: rec.subtitle,
          categoryLabel: rec.categoryLabel,
          description: rec.description,
          coverImage: rec.coverImage,
          latitude: rec.lat,
          longitude: rec.lng,
          distanceKm: distKm,
        });
      });
      marker.addTo(layer);
    };

    // Fast Spatial Grid Clustering when enabled and zoomed out (zoom <= 9 and > 18 markers in viewport)
    if (enableClustering && currentZoom <= 9 && records.length > 18) {
      const cellPx = currentZoom <= 7 ? 56 : 44;
      const buckets = new Map<string, MarkerRecord[]>();

      for (const rec of records) {
        const pt = map.latLngToContainerPoint([rec.lat, rec.lng]);
        const key = `${Math.floor(pt.x / cellPx)}:${Math.floor(pt.y / cellPx)}`;
        const arr = buckets.get(key);
        if (arr) arr.push(rec);
        else buckets.set(key, [rec]);
      }

      buckets.forEach((group) => {
        if (group.length === 1) {
          renderSingleMarker(group[0]);
          return;
        }
        const avgLat = group.reduce((s, r) => s + r.lat, 0) / group.length;
        const avgLng = group.reduce((s, r) => s + r.lng, 0) / group.length;
        const hasPlace = group.some((g) => g.kind === 'place');
        const bg = hasPlace ? '#991B1B' : '#14532D';
        const size = group.length >= 10 ? 38 : 32;

        const clusterIcon = L.divIcon({
          className: 'bd-map-cluster',
          iconSize: [size, size],
          iconAnchor: [size / 2, size / 2],
          html: `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${bg};color:#fff;border:3px solid rgba(255,255,255,0.92);box-shadow:0 4px 14px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;">${group.length}</div>`,
        });

        const clusterMarker = L.marker([avgLat, avgLng], { icon: clusterIcon });
        clusterMarker.bindTooltip(
          lang === 'bn' ? `${group.length}টি স্থান — জুম করতে ক্লিক করুন` : `${group.length} locations — click to zoom in`,
          { direction: 'top' }
        );
        clusterMarker.on('click', () => {
          map.flyTo([avgLat, avgLng], Math.min(13, currentZoom + 2), { duration: 0.55 });
        });
        clusterMarker.addTo(layer);
      });
    } else {
      records.forEach(renderSingleMarker);
    }
  }, [
    filteredDistricts,
    filteredPlaces,
    filteredLocalUnits,
    showDistricts,
    showPlaces,
    showLocalUnits,
    enableClustering,
    currentZoom,
    viewportTick,
    selectedDistrictId,
    selectedLocalUnitId,
    searchQuery,
    lang,
    userCoords,
    onSelectDistrict,
    onSelectPlace,
    onSelectLocalUnit,
  ]);

  // Geolocation Handler
  const handleLocateUser = () => {
    if (!navigator.geolocation) {
      setGeoStatus(lang === 'bn' ? 'আপনার ব্রাউজারে লোকেশন সুবিধা সমর্থিত নয়।' : 'Geolocation is not supported in this browser.');
      return;
    }
    setGeoStatus(lang === 'bn' ? 'অবস্থান নির্ণয় করা হচ্ছে...' : 'Detecting your location...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setUserCoords([lat, lng]);
        setGeoStatus(null);
        const map = mapRef.current;
        const userLayer = userLocationLayerRef.current;
        if (map && userLayer) {
          userLayer.clearLayers();
          L.circleMarker([lat, lng], {
            radius: 9,
            color: '#ffffff',
            weight: 3,
            fillColor: '#2563EB',
            fillOpacity: 1,
          })
            .bindTooltip(lang === 'bn' ? 'আপনার বর্তমান অবস্থান' : 'Your Current Location')
            .addTo(userLayer);
          map.flyTo([lat, lng], 10, { duration: 0.7 });
        }
      },
      () => {
        setGeoStatus(
          lang === 'bn'
            ? 'অবস্থানের অনুমতি পাওয়া যায়নি। ব্রাউজার সেটিংস থেকে অনুমতি দিন।'
            : 'Location permission denied. Enable location access in your browser.'
        );
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleFitBangladesh = () => {
    setSelectedDivisionId('all');
    setSelectedDistrictId('all');
    setSelectedLocalUnitId('all');
    setSelectedCategory('all');
    setSelectedPeriodId('all');
    setRawSearch('');
    setSearchQuery('');
    setSelectedFeature(null);
    mapRef.current?.fitBounds(BD_BOUNDS, { padding: [16, 16] });
  };

  const handleExploreSelected = () => {
    if (!selectedFeature) return;
    if (selectedFeature.kind === 'place' && onSelectPlace) onSelectPlace(selectedFeature.slug);
    else if (selectedFeature.kind === 'district' && onSelectDistrict) onSelectDistrict(selectedFeature.slug);
    else if (selectedFeature.kind === 'local_unit' && onSelectLocalUnit) onSelectLocalUnit(selectedFeature.slug);
  };

  const styleList: MapStyleId[] = ['voyager', 'positron', 'dark_matter', 'osm'];

  return (
    <div
      ref={wrapperRef}
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 bg-[#FAF8F4] dark:bg-[#101614] p-3 sm:p-4 flex flex-col gap-3 overflow-y-auto'
          : 'space-y-3'
      }
    >
      {/* Top Interactive GIS Controls Bar */}
      {showControls && (
        <div className="p-3 sm:p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#161E1B] space-y-3">
          {/* Primary Row: Bilingual Search + Style Switcher + Action Controls */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Debounced Bilingual Search */}
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-stone-400 absolute start-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={rawSearch}
                onChange={(e) => setRawSearch(e.target.value)}
                placeholder={
                  lang === 'bn'
                    ? 'জেলা, ঐতিহাসিক স্থান বা উপজেলা খুঁজুন (বাংলা/English)...'
                    : 'Search district, heritage site, or upazila...'
                }
                className="w-full ps-9 pe-8 py-2 text-xs sm:text-sm bg-[#FAF8F4] dark:bg-[#1C2622] border border-stone-200 dark:border-stone-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14532D]"
              />
              {rawSearch && (
                <button
                  type="button"
                  onClick={() => {
                    setRawSearch('');
                    setSearchQuery('');
                  }}
                  aria-label="Clear search"
                  className="absolute end-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Map Style Switcher (4 Styles, Instant Live Switch) */}
            <div className="flex items-center rounded-lg border border-stone-200 dark:border-stone-700 overflow-hidden bg-[#FAF8F4] dark:bg-[#1C2622]">
              {styleList.map((sid) => {
                const st = MAP_STYLES[sid];
                const active = mapStyle === sid;
                return (
                  <button
                    key={sid}
                    type="button"
                    onClick={() => setMapStyle(sid)}
                    className={`px-2.5 py-2 text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[#14532D] text-white'
                        : 'text-stone-700 dark:text-stone-300 hover:bg-stone-200/60 dark:hover:bg-stone-800'
                    }`}
                  >
                    {lang === 'bn' ? st.labelBn : st.labelEn}
                  </button>
                );
              })}
            </div>

            {/* Mobile Filter Toggle Button */}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((v) => !v)}
              className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-stone-200 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#1C2622] cursor-pointer"
            >
              <Filter className="w-3.5 h-3.5 text-[#14532D] dark:text-[#D4AF6A]" />
              {lang === 'bn' ? 'ফিল্টার' : 'Filters'}
            </button>

            {/* Quick GIS Utility Buttons: Locate, Fit Bangladesh, Layers, Fullscreen */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleLocateUser}
                title={lang === 'bn' ? 'আপনার বর্তমান অবস্থান' : 'Current Location'}
                className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium rounded-lg border border-stone-200 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#1C2622] hover:border-[#14532D] cursor-pointer"
              >
                <Crosshair className="w-3.5 h-3.5 text-[#14532D] dark:text-[#D4AF6A]" />
                <span className="hidden sm:inline">{lang === 'bn' ? 'আমার অবস্থান' : 'Locate'}</span>
              </button>
              <button
                type="button"
                onClick={handleFitBangladesh}
                title={lang === 'bn' ? 'সম্পূর্ণ বাংলাদেশ দেখুন' : 'Fit to Bangladesh'}
                className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium rounded-lg border border-stone-200 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#1C2622] hover:border-[#14532D] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{lang === 'bn' ? 'রিসেট' : 'Fit BD'}</span>
              </button>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setLayersMenuOpen((o) => !o)}
                  className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium rounded-lg border border-stone-200 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#1C2622] hover:border-[#14532D] cursor-pointer"
                >
                  <Layers className="w-3.5 h-3.5 text-[#A17A2F]" />
                  <span>{lang === 'bn' ? 'লেয়ার' : 'Layers'}</span>
                </button>
                {layersMenuOpen && (
                  <div className="absolute end-0 mt-2 w-64 p-3 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-[#171F1C] shadow-xl z-[1000] space-y-2 text-xs">
                    <div className="font-bold text-stone-500 uppercase tracking-wider text-[10px]">
                      {lang === 'bn' ? 'বর্তমান ভৌগোলিক স্তর' : 'Current Map Layers'}
                    </div>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={showDistricts} onChange={(e) => setShowDistricts(e.target.checked)} className="accent-[#14532D]" />
                      <span>{lang === 'bn' ? `৬৪ জেলা (${filteredDistricts.length})` : `64 Districts (${filteredDistricts.length})`}</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={showPlaces} onChange={(e) => setShowPlaces(e.target.checked)} className="accent-[#991B1B]" />
                      <span>{lang === 'bn' ? `ঐতিহাসিক স্থান (${filteredPlaces.length})` : `Heritage Places (${filteredPlaces.length})`}</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={showLocalUnits} onChange={(e) => setShowLocalUnits(e.target.checked)} className="accent-[#A17A2F]" />
                      <span>{lang === 'bn' ? 'উপজেলা ও গ্রাম (জুম ইন করলে)' : 'Upazilas & Villages (on zoom)'}</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={showDivisionBoundaries} onChange={(e) => setShowDivisionBoundaries(e.target.checked)} className="accent-[#14532D]" />
                      <span>{lang === 'bn' ? '৮ বিভাগের প্রশাসনিক সীমানা' : '8 Division Admin Boundaries'}</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={enableClustering} onChange={(e) => setEnableClustering(e.target.checked)} className="accent-[#14532D]" />
                      <span>{lang === 'bn' ? 'মার্কার ক্লাস্টারিং চালু' : 'Marker Clustering'}</span>
                    </label>

                    <div className="pt-2 mt-2 border-t border-stone-200 dark:border-stone-800 font-bold text-[#991B1B] dark:text-[#E2C27D] uppercase tracking-wider text-[10px]">
                      {lang === 'bn' ? 'ঐতিহাসিক স্তর (পৃথক)' : 'Historical Overlays (Separate)'}
                    </div>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={showHistoricalRegions} onChange={(e) => setShowHistoricalRegions(e.target.checked)} className="accent-[#B45309]" />
                      <span>{lang === 'bn' ? 'প্রাচীন জনপদ (পুণ্ড্র, বঙ্গ, সমতট, গৌড়)' : 'Ancient Janapadas (Pundra, Vanga...)'}</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={showHeritageRoutes} onChange={(e) => setShowHeritageRoutes(e.target.checked)} className="accent-[#991B1B]" />
                      <span className="inline-flex items-center gap-1">
                        <Route className="w-3 h-3" />
                        {lang === 'bn' ? 'ঐতিহাসিক বাণিজ্য ও প্রত্নপথ' : 'Historical Heritage Routes'}
                      </span>
                    </label>
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => setIsFullscreen((f) => !f)}
                title={lang === 'bn' ? 'পূর্ণ-স্ক্রিন টগল' : 'Toggle Fullscreen'}
                className="p-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-[#FAF8F4] dark:bg-[#1C2622] hover:border-[#14532D] cursor-pointer"
              >
                {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Secondary Row: Hierarchical Geographic + Category + Period Filters (Collapsible on Mobile) */}
          <div className={`${mobileFiltersOpen ? 'grid' : 'hidden lg:grid'} grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2`}>
            <select
              value={selectedDivisionId}
              onChange={(e) => {
                const v = e.target.value === 'all' ? 'all' : Number(e.target.value);
                setSelectedDivisionId(v);
                setSelectedDistrictId('all');
                setSelectedLocalUnitId('all');
              }}
              aria-label="Filter by division"
              className="px-2.5 py-2 text-xs bg-[#FAF8F4] dark:bg-[#1C2622] border border-stone-200 dark:border-stone-700 rounded-lg"
            >
              <option value="all">{lang === 'bn' ? 'সকল বিভাগ (৮টি)' : 'All Divisions (8)'}</option>
              {divisions.map((div) => (
                <option key={div.id} value={div.id}>
                  {lang === 'bn' ? div.nameBn : div.nameEn}
                </option>
              ))}
            </select>

            <select
              value={selectedDistrictId}
              onChange={(e) => {
                const v = e.target.value === 'all' ? 'all' : Number(e.target.value);
                setSelectedDistrictId(v);
                setSelectedLocalUnitId('all');
              }}
              aria-label="Filter by district"
              className="px-2.5 py-2 text-xs bg-[#FAF8F4] dark:bg-[#1C2622] border border-stone-200 dark:border-stone-700 rounded-lg"
            >
              <option value="all">{lang === 'bn' ? `সকল জেলা (${districtsInDivision.length})` : `All Districts (${districtsInDivision.length})`}</option>
              {districtsInDivision.map((d) => (
                <option key={d.id} value={d.id}>
                  {lang === 'bn' ? `${d.nameBn} জেলা` : d.nameEn}
                </option>
              ))}
            </select>

            <select
              value={selectedLocalUnitId}
              onChange={(e) => setSelectedLocalUnitId(e.target.value === 'all' ? 'all' : Number(e.target.value))}
              aria-label="Filter by upazila or village"
              className="px-2.5 py-2 text-xs bg-[#FAF8F4] dark:bg-[#1C2622] border border-stone-200 dark:border-stone-700 rounded-lg"
            >
              <option value="all">
                {lang === 'bn' ? `উপজেলা / জনপদ (${localUnitsInDistrict.length})` : `Upazila / Locality (${localUnitsInDistrict.length})`}
              </option>
              {localUnitsInDistrict.map((u) => (
                <option key={u.id} value={u.id}>
                  {lang === 'bn' ? u.nameBn : u.nameEn}
                </option>
              ))}
            </select>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              aria-label="Filter by place category"
              className="px-2.5 py-2 text-xs bg-[#FAF8F4] dark:bg-[#1C2622] border border-stone-200 dark:border-stone-700 rounded-lg"
            >
              {PLACE_CATEGORIES.slice(0, 14).map((c) => (
                <option key={c.id} value={c.id}>
                  {lang === 'bn' ? c.bn : c.en}
                </option>
              ))}
            </select>

            <select
              value={selectedPeriodId}
              onChange={(e) => setSelectedPeriodId(e.target.value === 'all' ? 'all' : Number(e.target.value))}
              aria-label="Filter by historical period"
              className="px-2.5 py-2 text-xs bg-[#FAF8F4] dark:bg-[#1C2622] border border-stone-200 dark:border-stone-700 rounded-lg"
            >
              <option value="all">{lang === 'bn' ? 'সকল ঐতিহাসিক যুগ' : 'All Historical Periods'}</option>
              {periods.map((p) => (
                <option key={p.id} value={p.id}>
                  {lang === 'bn' ? p.nameBn : p.nameEn}
                </option>
              ))}
            </select>
          </div>

          {/* Geolocation Status or Nearby Places Quick Strip */}
          {geoStatus && (
            <div className="text-xs text-stone-600 dark:text-stone-300 flex items-center gap-2">
              <Compass className="w-3.5 h-3.5 text-[#14532D] dark:text-[#D4AF6A]" />
              <span>{geoStatus}</span>
            </div>
          )}

          {nearbyUserPlaces.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-stone-100 dark:border-stone-800 text-xs">
              <span className="font-semibold text-[#14532D] dark:text-[#D4AF6A]">
                {lang === 'bn' ? 'আপনার নিকটবর্তী ঐতিহাসিক স্থান:' : 'Nearest Heritage Sites:'}
              </span>
              {nearbyUserPlaces.map(({ place, distanceKm }) => (
                <button
                  key={place.id}
                  type="button"
                  onClick={() => {
                    mapRef.current?.flyTo([place.latitude, place.longitude], 12, { duration: 0.6 });
                    onSelectPlace?.(place.slug);
                  }}
                  className="px-2.5 py-1 rounded-md bg-stone-100 dark:bg-stone-800 hover:bg-[#14532D] hover:text-white transition-colors cursor-pointer"
                >
                  {lang === 'bn' ? place.nameBn : place.nameEn} · ~{distanceKm} km
                </button>
              ))}
            </div>
          )}

          {/* Tile Error Fallback Notice */}
          {tileError && (
            <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-200 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                {lang === 'bn'
                  ? 'মানচিত্রের টাইল লোড করতে সমস্যা হয়েছে। বিকল্প ওপেনস্ট্রিটম্যাপ স্টাইল ব্যবহার করুন।'
                  : 'Some map tiles failed to load. Switch to OpenStreetMap fallback for uninterrupted viewing.'}
              </span>
              <button
                type="button"
                onClick={() => setMapStyle('osm')}
                className="px-2.5 py-1 rounded bg-amber-700 text-white font-semibold shrink-0 cursor-pointer"
              >
                {lang === 'bn' ? 'OSM চালু করুন' : 'Use OSM'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Main Leaflet Canvas + Mobile Bottom-Sheet Drawer */}
      <div
        className={`relative rounded-xl overflow-hidden border border-stone-200 dark:border-stone-800 shadow-sm ${
          isFullscreen ? 'flex-1 min-h-[60vh]' : ''
        }`}
      >
        <div
          ref={containerRef}
          className={`w-full ${isFullscreen ? 'h-full min-h-[60vh]' : heightClass} z-10`}
        />

        {/* Responsive Selected Feature Bottom-Sheet (Especially helpful on Mobile & Touch devices) */}
        {selectedFeature && showControls && (
          <div className="absolute inset-x-2 bottom-2 sm:inset-x-auto sm:start-3 sm:bottom-3 sm:w-80 z-[500] rounded-xl border border-stone-200 dark:border-stone-700 bg-white/95 dark:bg-[#171F1C]/95 backdrop-blur shadow-2xl overflow-hidden">
            <div className="flex gap-3 p-3 items-start">
              {selectedFeature.coverImage && (
                <img
                  src={selectedFeature.coverImage}
                  alt={selectedFeature.title}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-lg object-cover shrink-0 bg-stone-200"
                />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="text-[10px] uppercase tracking-wider font-bold text-[#991B1B] dark:text-[#E2C27D]">
                    {selectedFeature.categoryLabel}
                    {typeof selectedFeature.distanceKm === 'number' ? ` · ~${selectedFeature.distanceKm} km` : ''}
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedFeature(null)}
                    aria-label="Close detail card"
                    className="text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <h4 className="font-bold text-sm text-stone-900 dark:text-stone-100 truncate mt-0.5">
                  {selectedFeature.title}
                </h4>
                {selectedFeature.subtitle && (
                  <p className="text-[11px] text-stone-500 truncate">{selectedFeature.subtitle}</p>
                )}
                {selectedFeature.description && (
                  <p className="text-xs text-stone-600 dark:text-stone-300 line-clamp-2 mt-1">
                    {selectedFeature.description}
                  </p>
                )}
                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <span className="font-mono-num text-[10px] text-stone-400">
                    {selectedFeature.latitude.toFixed(3)}, {selectedFeature.longitude.toFixed(3)}
                  </span>
                  <button
                    type="button"
                    onClick={handleExploreSelected}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#14532D] hover:bg-[#0F3F22] text-white text-xs font-semibold cursor-pointer"
                  >
                    {lang === 'bn' ? 'পূর্ণ ইতিহাস' : 'Explore'}
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Compact Color-Coded Legend */}
      {showControls && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-500 dark:text-stone-400 px-1">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#14532D]" />
              {lang === 'bn' ? 'জেলা' : 'District'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#991B1B]" />
              {lang === 'bn' ? 'ঐতিহাসিক দুর্গ ও প্রাসাদ' : 'Historical Place'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#B45309]" />
              {lang === 'bn' ? 'প্রত্নস্থল ও বিহার' : 'Archaeological'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#0F766E]" />
              {lang === 'bn' ? 'মসজিদ, মন্দির ও দরগাহ' : 'Religious Heritage'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#15803D]" />
              {lang === 'bn' ? 'প্রাকৃতিক ও পর্যটন' : 'Natural / Tourist'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#A17A2F]" />
              {lang === 'bn' ? 'উপজেলা ও গ্রাম' : 'Upazila / Village'}
            </span>
          </div>
          <span className="inline-flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            {lang === 'bn'
              ? `প্রদর্শিত: ${filteredPlaces.length} স্থাপনা · ${filteredDistricts.length} জেলা`
              : `Showing ${filteredPlaces.length} sites · ${filteredDistricts.length} districts`}
          </span>
        </div>
      )}
    </div>
  );
};
