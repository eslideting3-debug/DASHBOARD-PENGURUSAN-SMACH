import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  APILoadingStatus,
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMapView,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  Building2,
  Car,
  Check,
  Clock,
  Compass,
  ExternalLink,
  Layers,
  Loader2,
  MapPin,
  Navigation,
  Pencil,
  Phone,
  RotateCcw,
  Route as RouteIcon,
  X,
} from 'lucide-react';
import {
  DEFAULT_SCHOOL_IDENTITY,
  SCHOOL_INFO,
  SchoolIdentityData,
} from '../data/schoolInfo';
import { useEditableSlice } from '../utils/editableDataStore';

const MAPS_API_KEY =
  import.meta.env.VITE_GOOGLE_MAPS_API_KEY ||
  (typeof __GOOGLE_MAPS_FALLBACK_KEY__ !== 'undefined' ? __GOOGLE_MAPS_FALLBACK_KEY__ : '') ||
  '';

const SCHOOL_SEARCH_QUERY = 'Sekolah Menengah Sains Machang, Kelantan';

const PRESET_ORIGINS = [
  'Bandar Machang, Kelantan',
  'Kota Bharu, Kelantan',
  'Lapangan Terbang Sultan Ismail Petra, Kota Bharu',
  'Pasir Puteh, Kelantan',
  'Tanah Merah, Kelantan',
];

interface SchoolLocationMeta {
  daerah: string;
  negeri: string;
  kategori: string;
  waktuPejabat: string;
  telefonTambahan: string;
  emelRasmi: string;
  notaPanduan: string;
}

const DEFAULT_LOCATION_META: SchoolLocationMeta = {
  daerah: 'Machang (PPD Machang)',
  negeri: 'Kelantan Darul Naim',
  kategori: 'Sekolah Berasrama Penuh (SBP) · KPM',
  waktuPejabat: 'Ahad – Rabu: 8:00 pagi – 5:00 petang · Khamis: 8:00 pagi – 3:30 petang',
  telefonTambahan: '',
  emelRasmi: '',
  notaPanduan:
    'Rujuk peta interaktif Google Maps untuk lokasi tepat kampus SM Sains Machang, paparan satelit serta anggaran jarak dan masa pemanduan dari lokasi anda.',
};

interface ResolvedSchoolPlace {
  id?: string;
  displayName: string;
  formattedAddress: string;
  location: google.maps.LatLngLiteral;
  viewport?: google.maps.LatLngBounds | null;
  googleMapsURI?: string;
  nationalPhoneNumber?: string;
  plusCode?: string;
}

interface RouteSummary {
  origin: string;
  distanceMeters: number;
  durationMillis: number;
}

interface ComputedRouteLike {
  distanceMeters?: number;
  durationMillis?: number;
  viewport?: google.maps.LatLngBounds;
  createPolylines: () => google.maps.Polyline[];
}

function isQuotaError(err: unknown): boolean {
  if (!err) return false;
  const text =
    typeof err === 'string'
      ? err
      : `${(err as { status?: string }).status ?? ''} ${(err as { code?: string | number }).code ?? ''} ${(err as { message?: string }).message ?? ''} ${String(err)}`;
  return (
    text.includes('RESOURCE_EXHAUSTED') ||
    text.includes('OVER_QUERY_LIMIT') ||
    text.includes('OverQuotaMapError') ||
    text.includes('QuotaExceededError') ||
    /\b429\b/.test(text)
  );
}

function formatDurationMs(ms: number): string {
  const totalMinutes = Math.max(1, Math.round(ms / 60000));
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hours === 0) return `${mins} minit`;
  if (mins === 0) return `${hours} jam`;
  return `${hours} jam ${mins} minit`;
}

interface InteractiveMapCanvasProps {
  mapType: 'roadmap' | 'hybrid';
  schoolPlace: ResolvedSchoolPlace | null;
  onPlaceResolved: (place: ResolvedSchoolPlace) => void;
  onPlaceStatusChange: (loading: boolean, error: string | null) => void;
  routeOrigin: string | null;
  onRouteResult: (summary: RouteSummary | null, loading: boolean, error: string | null) => void;
  recenterSignal: number;
}

const InteractiveMapCanvas: React.FC<InteractiveMapCanvasProps> = ({
  mapType,
  schoolPlace,
  onPlaceResolved,
  onPlaceStatusChange,
  routeOrigin,
  onRouteResult,
  recenterSignal,
}) => {
  const map = useMap();
  const loadingStatus = useApiLoadingStatus();
  const placesLib = useMapsLibrary('places');
  const routesLib = useMapsLibrary('routes');
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(true);
  const polylinesRef = useRef<google.maps.Polyline[]>([]);

  useEffect(() => {
    if (loadingStatus === APILoadingStatus.AUTH_FAILURE) {
      window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    }
  }, [loadingStatus]);

  // Fetch SM Sains Machang live Place details via Places API (New)
  useEffect(() => {
    if (!placesLib) return;
    let cancelled = false;

    const loadSchoolPlace = async () => {
      onPlaceStatusChange(true, null);
      try {
        const { places } = await placesLib.Place.searchByText({
          textQuery: SCHOOL_SEARCH_QUERY,
          region: 'my',
          fields: [
            'id',
            'displayName',
            'formattedAddress',
            'location',
            'viewport',
            'googleMapsURI',
            'nationalPhoneNumber',
            'plusCode',
          ],
        });

        if (cancelled) return;

        const match = places?.[0];
        if (!match || !match.location) {
          onPlaceStatusChange(
            false,
            'Rekod lokasi Google Maps tidak ditemui buat masa ini. Sila gunakan pautan terus ke Google Maps.'
          );
          return;
        }

        const resolved: ResolvedSchoolPlace = {
          id: match.id,
          displayName: match.displayName || SCHOOL_INFO.name,
          formattedAddress: match.formattedAddress || SCHOOL_INFO.location,
          location: {
            lat: match.location.lat(),
            lng: match.location.lng(),
          },
          viewport: match.viewport ?? null,
          googleMapsURI: match.googleMapsURI ?? undefined,
          nationalPhoneNumber: match.nationalPhoneNumber ?? undefined,
          plusCode:
            match.plusCode?.compoundCode || match.plusCode?.globalCode || undefined,
        };

        onPlaceResolved(resolved);
        onPlaceStatusChange(false, null);
      } catch (err) {
        if (cancelled) return;
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        onPlaceStatusChange(
          false,
          'Peta Google Maps tidak dapat memuatkan butiran tempat buat masa ini.'
        );
      }
    };

    loadSchoolPlace();
    return () => {
      cancelled = true;
    };
  }, [placesLib, onPlaceResolved, onPlaceStatusChange]);

  // Focus camera onto SM Sains Machang whenever place resolves or user clicks Fokus Kampus
  useEffect(() => {
    if (!map || !schoolPlace) return;
    if (routeOrigin) return;
    if (schoolPlace.viewport) {
      map.fitBounds(schoolPlace.viewport);
    } else {
      map.setCenter(schoolPlace.location);
      map.setZoom(16);
    }
  }, [map, schoolPlace, recenterSignal, routeOrigin]);

  // Calculate driving route via modern Routes API (Route.computeRoutes)
  useEffect(() => {
    polylinesRef.current.forEach((p) => p.setMap(null));
    polylinesRef.current = [];

    if (!routesLib || !map || !schoolPlace || !routeOrigin) {
      if (!routeOrigin) {
        onRouteResult(null, false, null);
      }
      return;
    }

    let cancelled = false;
    onRouteResult(null, true, null);

    const request = {
      origin: routeOrigin,
      destination: schoolPlace.location,
      travelMode: 'DRIVING',
      fields: ['path', 'distanceMeters', 'durationMillis', 'viewport'],
    };

    const routeClass = routesLib.Route as unknown as {
      computeRoutes: (req: unknown) => Promise<{ routes?: ComputedRouteLike[] }>;
    };

    routeClass
      .computeRoutes(request)
      .then(({ routes }) => {
        if (cancelled) return;
        const primaryRoute = routes?.[0];
        if (!primaryRoute) {
          onRouteResult(null, false, 'Laluan pemanduan tidak ditemui untuk lokasi asal tersebut.');
          return;
        }

        const newPolylines = primaryRoute.createPolylines();
        newPolylines.forEach((polyline) => {
          polyline.setOptions({
            strokeColor: '#0F2547',
            strokeWeight: 5,
            strokeOpacity: 0.9,
          });
          polyline.setMap(map);
        });
        polylinesRef.current = newPolylines;

        if (primaryRoute.viewport) {
          map.fitBounds(primaryRoute.viewport);
        }

        onRouteResult(
          {
            origin: routeOrigin,
            distanceMeters: primaryRoute.distanceMeters ?? 0,
            durationMillis: primaryRoute.durationMillis ?? 0,
          },
          false,
          null
        );
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        onRouteResult(
          null,
          false,
          'Gagal mengira laluan buat masa ini. Sila semak nama lokasi atau cuba lagi.'
        );
      });

    return () => {
      cancelled = true;
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, [routesLib, map, schoolPlace, routeOrigin, onRouteResult]);

  return (
    <GoogleMapView
      mapId="DEMO_MAP_ID"
      internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
      defaultCenter={{ lat: 5.3, lng: 102.1 }}
      defaultZoom={8}
      mapTypeId={mapType}
      gestureHandling="greedy"
      mapTypeControl={false}
      streetViewControl={true}
      fullscreenControl={true}
      className="h-[460px] w-full"
    >
      {schoolPlace && (
        <>
          <AdvancedMarker
            ref={markerRef}
            position={schoolPlace.location}
            onClick={() => setInfoOpen((prev) => !prev)}
            title={schoolPlace.displayName}
          >
            <Pin
              background="#0F2547"
              borderColor="#C89B2B"
              glyphColor="#E5C158"
              scale={1.2}
            />
          </AdvancedMarker>

          {infoOpen && marker && (
            <InfoWindow
              anchor={marker}
              maxWidth={290}
              onCloseClick={() => setInfoOpen(false)}
            >
              <div className="space-y-1.5 p-0.5 text-slate-900">
                <div className="text-[11px] font-bold tracking-wide text-[#C89B2B] uppercase">
                  Kampus Rasmi SMACH
                </div>
                <div className="text-sm font-bold text-[#0F2547]">
                  {schoolPlace.displayName}
                </div>
                <p className="text-xs leading-relaxed text-slate-600">
                  {schoolPlace.formattedAddress}
                </p>
                {schoolPlace.googleMapsURI && (
                  <a
                    href={schoolPlace.googleMapsURI}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 pt-1 text-xs font-semibold text-[#0F2547] underline hover:text-[#163464]"
                  >
                    <span>Buka Arah di Google Maps</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </InfoWindow>
          )}
        </>
      )}
    </GoogleMapView>
  );
};

export const SchoolLocationView: React.FC = () => {
  const [identity] = useEditableSlice<SchoolIdentityData>(
    'school_identity',
    DEFAULT_SCHOOL_IDENTITY
  );
  const [locationMeta, setLocationMeta, resetLocationMeta, isMetaCustom] =
    useEditableSlice<SchoolLocationMeta>('school_location_meta', DEFAULT_LOCATION_META);

  const [editingMeta, setEditingMeta] = useState(false);
  const [metaDraft, setMetaDraft] = useState<SchoolLocationMeta>(locationMeta);

  const [mapType, setMapType] = useState<'roadmap' | 'hybrid'>('roadmap');
  const [schoolPlace, setSchoolPlace] = useState<ResolvedSchoolPlace | null>(null);
  const [placeLoading, setPlaceLoading] = useState(false);
  const [placeError, setPlaceError] = useState<string | null>(null);
  const [recenterSignal, setRecenterSignal] = useState(0);

  const [customOrigin, setCustomOrigin] = useState('');
  const [activeOrigin, setActiveOrigin] = useState<string | null>(null);
  const [routeSummary, setRouteSummary] = useState<RouteSummary | null>(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);

  const handlePlaceResolved = useCallback((place: ResolvedSchoolPlace) => {
    setSchoolPlace(place);
  }, []);

  const handlePlaceStatusChange = useCallback((loading: boolean, error: string | null) => {
    setPlaceLoading(loading);
    setPlaceError(error);
  }, []);

  const handleRouteResult = useCallback(
    (summary: RouteSummary | null, loading: boolean, error: string | null) => {
      setRouteSummary(summary);
      setRouteLoading(loading);
      setRouteError(error);
    },
    []
  );

  const fallbackMapsUrl =
    schoolPlace?.googleMapsURI ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SCHOOL_SEARCH_QUERY)}`;

  const handleCalculateRoute = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customOrigin.trim();
    if (!trimmed) return;
    setActiveOrigin(trimmed);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="rounded-xl border border-slate-200 bg-[#0F2547] p-6 text-white sm:p-7">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#E5C158] uppercase">
              <MapPin className="h-3.5 w-3.5" />
              <span>Maklumat Lokasi Kampus &amp; Peta Google Maps</span>
            </div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-white">
              {identity.name} ({identity.shortName})
            </h2>
            <p className="text-sm text-slate-300">
              {schoolPlace?.formattedAddress || identity.location}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {schoolPlace && (
              <button
                type="button"
                onClick={() => {
                  setActiveOrigin(null);
                  setRecenterSignal((s) => s + 1);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/20"
              >
                <Compass className="h-4 w-4 text-[#E5C158]" />
                <span>Fokus Kampus SMACH</span>
              </button>
            )}
            <a
              href={fallbackMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#C89B2B] px-4 py-2 text-xs font-bold text-[#0B1930] transition-colors hover:bg-[#E5C158]"
            >
              <Navigation className="h-4 w-4" />
              <span>Buka di Google Maps</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* Main Grid: Interactive Map + School Location Info Card */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Interactive Google Map Panel */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white xl:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F2547] text-[#E5C158]">
                <MapPin className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Peta Interaktif Google Maps
                </h3>
                <p className="text-xs text-slate-500">
                  {placeLoading
                    ? 'Mengenal pasti koordinat rasmi SM Sains Machang...'
                    : schoolPlace?.plusCode
                      ? `Kod Plus: ${schoolPlace.plusCode}`
                      : 'Paparan peta kawasan Machang, Kelantan'}
                </p>
              </div>
            </div>

            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1">
              <button
                type="button"
                onClick={() => setMapType('roadmap')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                  mapType === 'roadmap'
                    ? 'bg-[#0F2547] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                <span>Peta Jalan</span>
              </button>
              <button
                type="button"
                onClick={() => setMapType('hybrid')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                  mapType === 'hybrid'
                    ? 'bg-[#0F2547] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                <span>Satelit</span>
              </button>
            </div>
          </div>

          {placeError && (
            <div className="border-b border-amber-200 bg-amber-50 px-5 py-2.5 text-xs text-amber-900">
              {placeError}
            </div>
          )}

          {MAPS_API_KEY ? (
            <APIProvider
              apiKey={MAPS_API_KEY}
              libraries={['places', 'marker', 'routes']}
              language="ms"
              region="MY"
            >
              <div className="relative h-[460px] w-full bg-slate-100">
                <InteractiveMapCanvas
                  mapType={mapType}
                  schoolPlace={schoolPlace}
                  onPlaceResolved={handlePlaceResolved}
                  onPlaceStatusChange={handlePlaceStatusChange}
                  routeOrigin={activeOrigin}
                  onRouteResult={handleRouteResult}
                  recenterSignal={recenterSignal}
                />
              </div>
            </APIProvider>
          ) : (
            <div className="flex h-[460px] flex-col items-center justify-center gap-3 bg-slate-50 px-6 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#0F2547]/10 text-[#0F2547]">
                <MapPin className="h-6 w-6" />
              </div>
              <h4 className="font-display text-base font-bold text-slate-900">
                Kunci API Google Maps Belum Dikonfigurasi
              </h4>
              <p className="max-w-md text-xs leading-relaxed text-slate-600">
                Sila pastikan pemboleh ubah persekitaran Google Maps disediakan untuk memaparkan
                peta interaktif di sini, atau buka lokasi sekolah terus melalui Google Maps.
              </p>
              <a
                href={fallbackMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2547] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163464]"
              >
                <span>Buka Lokasi di Google Maps</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          )}

          {/* Route Calculator Bar */}
          {MAPS_API_KEY && (
            <div className="border-t border-slate-200 bg-slate-50/70 px-5 py-4">
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#0F2547]">
                    <RouteIcon className="h-4 w-4 text-[#C89B2B]" />
                    <span>Semak Jarak &amp; Laluan Pemanduan ke SM Sains Machang</span>
                  </div>
                  {activeOrigin && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveOrigin(null);
                        setCustomOrigin('');
                        setRecenterSignal((s) => s + 1);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-900"
                    >
                      <X className="h-3.5 w-3.5" />
                      <span>Padam Laluan</span>
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {PRESET_ORIGINS.map((preset) => {
                    const selected = activeOrigin === preset;
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => {
                          setCustomOrigin(preset);
                          setActiveOrigin(preset);
                        }}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                          selected
                            ? 'border-[#0F2547] bg-[#0F2547] text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-[#0F2547]'
                        }`}
                      >
                        {preset.replace(', Kelantan', '')}
                      </button>
                    );
                  })}
                </div>

                <form onSubmit={handleCalculateRoute} className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    value={customOrigin}
                    onChange={(e) => setCustomOrigin(e.target.value)}
                    placeholder="Masukkan lokasi bertolak (cth: Gua Musang, Kelantan)"
                    className="h-9 flex-1 rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0F2547] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!customOrigin.trim() || !schoolPlace || routeLoading}
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-[#0F2547] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#163464] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {routeLoading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Car className="h-3.5 w-3.5 text-[#E5C158]" />
                    )}
                    <span>Kira Laluan</span>
                  </button>
                </form>

                {routeError && (
                  <p className="text-xs font-medium text-red-600">{routeError}</p>
                )}

                {routeSummary && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#0F2547]/15 bg-white px-4 py-2.5 text-xs">
                    <div>
                      <span className="text-slate-500">Dari: </span>
                      <span className="font-semibold text-slate-900">{routeSummary.origin}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <div>
                        <span className="text-slate-500">Jarak: </span>
                        <span className="font-mono font-bold text-[#0F2547] tabular-nums">
                          {(routeSummary.distanceMeters / 1000).toFixed(1)} km
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500">Anggaran Masa: </span>
                        <span className="font-bold text-[#0F2547]">
                          {formatDurationMs(routeSummary.durationMillis)}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* School Location & Contact Metadata Card (Editable) */}
        <div className="space-y-4 xl:col-span-4">
          <div className="rounded-xl border border-slate-200 bg-white">
            <div className="flex items-start justify-between gap-2 border-b border-slate-200 px-5 py-4">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  Profil Lokasi Sekolah
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Maklumat rasmi kampus &amp; rujukan pelawat
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMetaDraft(locationMeta);
                  setEditingMeta((p) => !p);
                }}
                className="no-print inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-[#0F2547] hover:text-[#0F2547]"
              >
                <Pencil className="h-3 w-3 text-[#C89B2B]" />
                <span>{editingMeta ? 'Batal' : 'Edit'}</span>
              </button>
            </div>

            {editingMeta ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setLocationMeta({
                    daerah: metaDraft.daerah.trim() || DEFAULT_LOCATION_META.daerah,
                    negeri: metaDraft.negeri.trim() || DEFAULT_LOCATION_META.negeri,
                    kategori: metaDraft.kategori.trim() || DEFAULT_LOCATION_META.kategori,
                    waktuPejabat:
                      metaDraft.waktuPejabat.trim() || DEFAULT_LOCATION_META.waktuPejabat,
                    telefonTambahan: metaDraft.telefonTambahan.trim(),
                    emelRasmi: metaDraft.emelRasmi.trim(),
                    notaPanduan:
                      metaDraft.notaPanduan.trim() || DEFAULT_LOCATION_META.notaPanduan,
                  });
                  setEditingMeta(false);
                }}
                className="space-y-3 p-5"
              >
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                    Daerah / PPD
                  </label>
                  <input
                    type="text"
                    value={metaDraft.daerah}
                    onChange={(e) => setMetaDraft({ ...metaDraft, daerah: e.target.value })}
                    className="mt-1 h-8 w-full rounded-lg border border-slate-300 px-2.5 text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                    Negeri
                  </label>
                  <input
                    type="text"
                    value={metaDraft.negeri}
                    onChange={(e) => setMetaDraft({ ...metaDraft, negeri: e.target.value })}
                    className="mt-1 h-8 w-full rounded-lg border border-slate-300 px-2.5 text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                    Kategori Sekolah
                  </label>
                  <input
                    type="text"
                    value={metaDraft.kategori}
                    onChange={(e) => setMetaDraft({ ...metaDraft, kategori: e.target.value })}
                    className="mt-1 h-8 w-full rounded-lg border border-slate-300 px-2.5 text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                    Waktu Operasi Pejabat
                  </label>
                  <input
                    type="text"
                    value={metaDraft.waktuPejabat}
                    onChange={(e) =>
                      setMetaDraft({ ...metaDraft, waktuPejabat: e.target.value })
                    }
                    className="mt-1 h-8 w-full rounded-lg border border-slate-300 px-2.5 text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                    No. Telefon Pejabat (Tambahan)
                  </label>
                  <input
                    type="text"
                    value={metaDraft.telefonTambahan}
                    onChange={(e) =>
                      setMetaDraft({ ...metaDraft, telefonTambahan: e.target.value })
                    }
                    placeholder="cth: 09-XXXXXXX"
                    className="mt-1 h-8 w-full rounded-lg border border-slate-300 px-2.5 text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                    E-mel Rasmi Sekolah
                  </label>
                  <input
                    type="text"
                    value={metaDraft.emelRasmi}
                    onChange={(e) => setMetaDraft({ ...metaDraft, emelRasmi: e.target.value })}
                    placeholder="cth: info@smach.edu.my"
                    className="mt-1 h-8 w-full rounded-lg border border-slate-300 px-2.5 text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                    Nota Panduan Lokasi
                  </label>
                  <textarea
                    rows={3}
                    value={metaDraft.notaPanduan}
                    onChange={(e) =>
                      setMetaDraft({ ...metaDraft, notaPanduan: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  {isMetaCustom ? (
                    <button
                      type="button"
                      onClick={() => {
                        resetLocationMeta();
                        setEditingMeta(false);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Set Semula Asal</span>
                    </button>
                  ) : (
                    <span />
                  )}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingMeta(false)}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1 rounded-lg bg-[#0F2547] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#163464]"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Simpan</span>
                    </button>
                  </div>
                </div>
              </form>
            ) : (
              <dl className="divide-y divide-slate-100 px-5 py-2 text-sm">
                <div className="py-3">
                  <dt className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                    <Building2 className="h-3.5 w-3.5 text-[#C89B2B]" />
                    <span>Nama Institusi</span>
                  </dt>
                  <dd className="mt-1 font-semibold text-slate-900">
                    {schoolPlace?.displayName || identity.name}
                  </dd>
                </div>

                <div className="py-3">
                  <dt className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                    <MapPin className="h-3.5 w-3.5 text-[#C89B2B]" />
                    <span>Alamat Lokasi (Google Maps)</span>
                  </dt>
                  <dd className="mt-1 text-xs leading-relaxed text-slate-700">
                    {schoolPlace?.formattedAddress || identity.location}
                  </dd>
                </div>

                {schoolPlace && (
                  <div className="py-3">
                    <dt className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                      <Compass className="h-3.5 w-3.5 text-[#C89B2B]" />
                      <span>Koordinat GPS</span>
                    </dt>
                    <dd className="mt-1 font-mono text-xs font-semibold text-[#0F2547] tabular-nums">
                      {schoolPlace.location.lat.toFixed(6)}, {schoolPlace.location.lng.toFixed(6)}
                    </dd>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3 py-3">
                  <div>
                    <dt className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                      Daerah / PPD
                    </dt>
                    <dd className="mt-1 text-xs font-medium text-slate-800">
                      {locationMeta.daerah}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                      Negeri
                    </dt>
                    <dd className="mt-1 text-xs font-medium text-slate-800">
                      {locationMeta.negeri}
                    </dd>
                  </div>
                </div>

                <div className="py-3">
                  <dt className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                    Kategori Sekolah
                  </dt>
                  <dd className="mt-1 text-xs font-medium text-slate-800">
                    {locationMeta.kategori}
                  </dd>
                </div>

                {(schoolPlace?.nationalPhoneNumber || locationMeta.telefonTambahan) && (
                  <div className="py-3">
                    <dt className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                      <Phone className="h-3.5 w-3.5 text-[#C89B2B]" />
                      <span>Telefon Pejabat</span>
                    </dt>
                    <dd className="mt-1 font-mono text-xs font-semibold text-slate-800 tabular-nums">
                      {locationMeta.telefonTambahan || schoolPlace?.nationalPhoneNumber}
                    </dd>
                  </div>
                )}

                {locationMeta.emelRasmi && (
                  <div className="py-3">
                    <dt className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                      E-mel Rasmi
                    </dt>
                    <dd className="mt-1 text-xs font-medium text-slate-800">
                      {locationMeta.emelRasmi}
                    </dd>
                  </div>
                )}

                <div className="py-3">
                  <dt className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                    <Clock className="h-3.5 w-3.5 text-[#C89B2B]" />
                    <span>Waktu Operasi Pejabat</span>
                  </dt>
                  <dd className="mt-1 text-xs leading-relaxed text-slate-700">
                    {locationMeta.waktuPejabat}
                  </dd>
                </div>

                <div className="py-3">
                  <dt className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                    Panduan Ringkas
                  </dt>
                  <dd className="mt-1 text-xs leading-relaxed text-slate-600">
                    {locationMeta.notaPanduan}
                  </dd>
                </div>
              </dl>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
