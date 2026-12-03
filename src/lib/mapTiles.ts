import L from 'leaflet';

export type MapStyleId = 'voyager' | 'positron' | 'dark_matter' | 'osm';

export interface MapStyleOption {
  id: MapStyleId;
  labelBn: string;
  labelEn: string;
  url: string;
  attribution: string;
  maxZoom: number;
  fallbackCssClass?: string;
}

export const MAP_STYLES: Record<MapStyleId, MapStyleOption> = {
  voyager: {
    id: 'voyager',
    labelBn: 'ভয়েজার (ডিফল্ট)',
    labelEn: 'CARTO Voyager',
    url: '/api/map/tiles/voyager/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors, &copy; CARTO',
    maxZoom: 19,
  },
  positron: {
    id: 'positron',
    labelBn: 'পজিট্রন (হালকা)',
    labelEn: 'CARTO Positron',
    url: '/api/map/tiles/positron/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors, &copy; CARTO',
    maxZoom: 19,
    fallbackCssClass: 'map-tile-light-fallback',
  },
  dark_matter: {
    id: 'dark_matter',
    labelBn: 'ডার্ক ম্যাটার',
    labelEn: 'CARTO Dark Matter',
    url: '/api/map/tiles/dark_matter/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors, &copy; CARTO',
    maxZoom: 19,
    fallbackCssClass: 'map-tile-dark-fallback',
  },
  osm: {
    id: 'osm',
    labelBn: 'ওপেনস্ট্রিটম্যাপ',
    labelEn: 'OpenStreetMap',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19,
  },
};

export interface PublicMapConfig {
  defaultStyle: MapStyleId;
  cartoConfigured: boolean;
  enabledLayers: {
    districts: boolean;
    places: boolean;
    localUnits: boolean;
    divisionBoundaries: boolean;
    historicalRegions: boolean;
    heritageRoutes: boolean;
  };
  divisionBoundaries?: any;
  customBoundaries?: any;
  historicalRegions?: Array<{
    id: string;
    nameBn: string;
    nameEn: string;
    eraBn: string;
    eraEn: string;
    capitalBn: string;
    capitalEn: string;
    summaryBn: string;
    summaryEn: string;
    color: string;
    coordinates: Array<[number, number]>;
  }>;
  historicalRoutes?: Array<{
    id: string;
    nameBn: string;
    nameEn: string;
    descriptionBn: string;
    descriptionEn: string;
    color: string;
    waypoints: Array<[number, number]>;
  }>;
}

export function createManagedTileLayer(
  style: MapStyleId,
  cartoConfigured: boolean,
  onTileError?: () => void
): L.TileLayer {
  const opt = MAP_STYLES[style] || MAP_STYLES.voyager;
  // When CARTO_API_KEY is not yet configured, serve crisp watermark-free OSM tiles directly
  // with optional light/dark visual filter classes so users never see "API KEY REQUIRED" tiles.
  const useDirectOsm = style === 'osm' || !cartoConfigured;
  const tileUrl = useDirectOsm ? MAP_STYLES.osm.url : opt.url;
  const attribution = useDirectOsm
    ? '&copy; OpenStreetMap contributors, &copy; CARTO'
    : opt.attribution;

  const className = !cartoConfigured && opt.fallbackCssClass ? opt.fallbackCssClass : '';

  const layer = L.tileLayer(tileUrl, {
    attribution,
    maxZoom: opt.maxZoom,
    className,
    crossOrigin: true,
  });

  if (onTileError) {
    let errorCount = 0;
    layer.on('tileerror', () => {
      errorCount += 1;
      if (errorCount === 4) {
        onTileError();
      }
    });
  }

  return layer;
}
