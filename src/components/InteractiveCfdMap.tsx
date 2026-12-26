import React, { useMemo, useState } from 'react';
import {
  Search,
  Navigation,
  MapPin,
  ParkingCircle,
  Utensils,
  Music,
  Bath,
  Cross,
  LocateFixed,
  AlertTriangle,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  ArrowRight,
  Clock,
  Footprints,
  X,
  CheckCircle2,
} from 'lucide-react';
import {
  MAP_NODES,
  MAP_PINS,
  ROAD_EDGES,
  VISITOR_ORIGINS,
  MapPin as CfdMapPin,
  PinCategory,
  RoadClosure,
} from '../data/cfdData';

interface InteractiveCfdMapProps {
  roadClosures: RoadClosure[];
  isCfdActive: boolean;
  selectedPinId: string | null;
  onSelectPin: (pinId: string | null) => void;
  onOpenTenant: (tenantId: string) => void;
  onOpenEvent: (eventId: string) => void;
  onOpenClosuresModal: () => void;
}

interface RouteResult {
  targetPin: CfdMapPin;
  pathNodes: string[];
  streetSteps: string[];
  distanceMeters: number;
  etaMinutes: number;
}

const CATEGORY_META: Record<
  PinCategory,
  { label: string; color: string; bg: string; border: string }
> = {
  'pintu-masuk': {
    label: 'Pintu Masuk',
    color: '#16A34A',
    bg: 'bg-emerald-600',
    border: 'border-emerald-700',
  },
  parkir: {
    label: 'Parkir',
    color: '#1D4ED8',
    bg: 'bg-blue-700',
    border: 'border-blue-800',
  },
  umkm: {
    label: 'Kuliner / UMKM',
    color: '#EA580C',
    bg: 'bg-orange-600',
    border: 'border-orange-700',
  },
  panggung: {
    label: 'Panggung Kegiatan',
    color: '#E11D48',
    bg: 'bg-rose-600',
    border: 'border-rose-700',
  },
  toilet: {
    label: 'Toilet Umum',
    color: '#0369A1',
    bg: 'bg-sky-700',
    border: 'border-sky-800',
  },
  kesehatan: {
    label: 'Pos Kesehatan',
    color: '#DC2626',
    bg: 'bg-red-600',
    border: 'border-red-700',
  },
};

function computeShortestOpenRoute(
  startNodeId: string,
  targetNodeId: string,
  avoidClosedRoads: boolean
): { path: string[]; streets: string[]; pixelDist: number } | null {
  const distances: Record<string, number> = {};
  const prev: Record<string, { node: string; street: string } | null> = {};
  const unvisited = new Set<string>(Object.keys(MAP_NODES));

  for (const id of unvisited) {
    distances[id] = Infinity;
    prev[id] = null;
  }
  distances[startNodeId] = 0;

  while (unvisited.size > 0) {
    let current: string | null = null;
    let bestDist = Infinity;
    for (const id of unvisited) {
      if (distances[id] < bestDist) {
        bestDist = distances[id];
        current = id;
      }
    }

    if (!current || bestDist === Infinity) break;
    if (current === targetNodeId) break;
    unvisited.delete(current);

    for (const edge of ROAD_EDGES) {
      if (avoidClosedRoads && edge.closedDuringCFD) continue;
      let neighbor: string | null = null;
      if (edge.from === current) neighbor = edge.to;
      else if (edge.to === current) neighbor = edge.from;

      if (!neighbor || !unvisited.has(neighbor)) continue;

      const a = MAP_NODES[current];
      const b = MAP_NODES[neighbor];
      const weight = Math.hypot(b.x - a.x, b.y - a.y);
      const alt = distances[current] + weight;
      if (alt < distances[neighbor]) {
        distances[neighbor] = alt;
        prev[neighbor] = { node: current, street: edge.streetName };
      }
    }
  }

  if (distances[targetNodeId] === Infinity) return null;

  const path: string[] = [];
  const streets: string[] = [];
  let curr: string | null = targetNodeId;
  while (curr) {
    path.unshift(curr);
    const p: { node: string; street: string } | null = prev[curr];
    if (p) {
      if (streets[0] !== p.street) {
        streets.unshift(p.street);
      }
      curr = p.node;
    } else {
      curr = null;
    }
  }

  return { path, streets, pixelDist: distances[targetNodeId] };
}

export default function InteractiveCfdMap({
  roadClosures,
  isCfdActive,
  selectedPinId,
  onSelectPin,
  onOpenTenant,
  onOpenEvent,
  onOpenClosuresModal,
}: InteractiveCfdMapProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategories, setActiveCategories] = useState<PinCategory[]>([
    'pintu-masuk',
    'parkir',
    'umkm',
    'panggung',
    'toilet',
    'kesehatan',
  ]);
  const [showClosuresLayer, setShowClosuresLayer] = useState(true);
  const [selectedOriginId, setSelectedOriginId] = useState<string>(VISITOR_ORIGINS[0].id);
  const [navigationActive, setNavigationActive] = useState(true);
  const [customParkingTargetId, setCustomParkingTargetId] = useState<string | null>(null);
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'locating' | 'ready'>('idle');
  const [zoom, setZoom] = useState(1);

  const selectedOrigin = useMemo(
    () => VISITOR_ORIGINS.find((o) => o.id === selectedOriginId) || VISITOR_ORIGINS[0],
    [selectedOriginId]
  );

  // Compute nearest parking route (or selected parking route) avoiding closed CFD roads
  const parkingRoutes = useMemo(() => {
    const parkingPins = MAP_PINS.filter(
      (p) => p.category === 'parkir' && (p.capacityAvailable ?? 0) > 0
    );
    const computed: RouteResult[] = [];

    for (const pin of parkingPins) {
      const res = computeShortestOpenRoute(selectedOrigin.nodeId, pin.nearestNodeId, isCfdActive);
      if (res) {
        // Scale SVG pixels (~2.4m per pixel in Arjawinangun town grid)
        const distanceMeters = Math.round(res.pixelDist * 2.4);
        const etaMinutes = Math.max(2, Math.round(distanceMeters / 360));
        computed.push({
          targetPin: pin,
          pathNodes: res.path,
          streetSteps: res.streets,
          distanceMeters,
          etaMinutes,
        });
      }
    }

    return computed.sort((a, b) => a.distanceMeters - b.distanceMeters);
  }, [selectedOrigin.nodeId, isCfdActive]);

  const activeRoute = useMemo(() => {
    if (!navigationActive || parkingRoutes.length === 0) return null;
    if (customParkingTargetId) {
      return (
        parkingRoutes.find((r) => r.targetPin.id === customParkingTargetId) || parkingRoutes[0]
      );
    }
    return parkingRoutes[0];
  }, [navigationActive, parkingRoutes, customParkingTargetId]);

  const filteredPins = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MAP_PINS.filter((pin) => {
      const matchesCat = activeCategories.includes(pin.category);
      const matchesQuery =
        !q ||
        pin.name.toLowerCase().includes(q) ||
        pin.subtitle.toLowerCase().includes(q) ||
        CATEGORY_META[pin.category].label.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [activeCategories, searchQuery]);

  const selectedPin = useMemo(
    () => MAP_PINS.find((p) => p.id === selectedPinId) || null,
    [selectedPinId]
  );

  const toggleCategory = (cat: PinCategory) => {
    setActiveCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const handleUseGps = () => {
    setGpsStatus('locating');
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          // Map real lat/lng near Arjawinangun (-6.647, 108.409) to nearest approach corridor
          const { latitude, longitude } = pos.coords;
          if (latitude < -6.65) setSelectedOriginId('origin-cirebon');
          else if (longitude > 108.415) setSelectedOriginId('origin-palimanan');
          else if (longitude < 108.402) setSelectedOriginId('origin-indramayu');
          else setSelectedOriginId('origin-stasiun');
          setGpsStatus('ready');
          setNavigationActive(true);
          setCustomParkingTargetId(null);
        },
        () => {
          // Graceful fallback to simulated visitor approach from Stasiun / Cirebon
          setSelectedOriginId('origin-cirebon');
          setGpsStatus('ready');
          setNavigationActive(true);
          setCustomParkingTargetId(null);
        },
        { timeout: 3500 }
      );
    } else {
      setSelectedOriginId('origin-cirebon');
      setGpsStatus('ready');
      setNavigationActive(true);
    }
  };

  const renderPinIcon = (cat: PinCategory) => {
    switch (cat) {
      case 'pintu-masuk':
        return <MapPin className="w-4 h-4 text-white" />;
      case 'parkir':
        return <span className="text-xs font-extrabold text-white leading-none">P</span>;
      case 'umkm':
        return <Utensils className="w-3.5 h-3.5 text-white" />;
      case 'panggung':
        return <Music className="w-3.5 h-3.5 text-white" />;
      case 'toilet':
        return <Bath className="w-3.5 h-3.5 text-white" />;
      case 'kesehatan':
        return <Cross className="w-3.5 h-3.5 text-white" />;
    }
  };

  const routeSvgPoints = useMemo(() => {
    if (!activeRoute) return '';
    return activeRoute.pathNodes
      .map((nodeId) => {
        const n = MAP_NODES[nodeId];
        return `${n.x},${n.y}`;
      })
      .join(' ');
  }, [activeRoute]);

  const activeClosureCount = roadClosures.filter((r) => r.affectedByClosure).length;

  return (
    <div className="flex flex-col gap-4">
      {/* Top Search & Quick Parking Trigger */}
      <div className="bg-white rounded-2xl border border-emerald-950/10 p-3 shadow-xs">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-emerald-700/60 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari lokasi, tenant UMKM, parkir, atau fasilitas..."
              className="w-full h-11 pl-10 pr-9 rounded-xl bg-[#F4F8F5] border border-emerald-950/10 text-sm text-emerald-950 placeholder:text-emerald-900/45 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Hapus pencarian"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded-lg text-emerald-800/60 hover:bg-emerald-100"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleUseGps}
              className="h-11 px-3.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs font-semibold flex items-center gap-2 border border-emerald-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LocateFixed className="w-4 h-4 text-emerald-700" />
              {gpsStatus === 'locating' ? 'Mencari GPS...' : 'Lokasi Saya'}
            </button>
            <button
              type="button"
              onClick={() => {
                setNavigationActive(true);
                setCustomParkingTargetId(null);
              }}
              className="h-11 px-4 rounded-xl bg-[#0E5A36] hover:bg-[#0B472B] text-white text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ParkingCircle className="w-4 h-4" />
              Parkir Terdekat
            </button>
          </div>
        </div>

        {/* Origin Selector & Closure Toggle */}
        <div className="mt-3 pt-3 border-t border-emerald-950/8 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
            <span className="text-xs font-medium text-emerald-900/70 whitespace-nowrap shrink-0">
              Arah kedatangan:
            </span>
            {VISITOR_ORIGINS.map((origin) => {
              const active = origin.id === selectedOriginId;
              return (
                <button
                  key={origin.id}
                  type="button"
                  onClick={() => {
                    setSelectedOriginId(origin.id);
                    setNavigationActive(true);
                    setCustomParkingTargetId(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#0E5A36] text-white'
                      : 'bg-[#F4F8F5] text-emerald-900/80 hover:bg-emerald-100/70'
                  }`}
                >
                  {origin.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowClosuresLayer((v) => !v)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showClosuresLayer
                  ? 'bg-red-50 text-red-800 border-red-200'
                  : 'bg-white text-slate-600 border-slate-200'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              Penutupan Jalan ({activeClosureCount})
            </button>
            <button
              type="button"
              onClick={onOpenClosuresModal}
              className="text-xs font-semibold text-[#0E5A36] hover:underline whitespace-nowrap shrink-0 cursor-pointer px-1"
            >
              Detail Rekayasa Lalin
            </button>
          </div>
        </div>
      </div>

      {/* Main Map + Side Navigation Card Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Interactive Vector Map Canvas */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-emerald-950/10 overflow-hidden shadow-xs flex flex-col">
          <div className="relative w-full h-[420px] sm:h-[470px] bg-[#EFECE4] overflow-hidden select-none">
            {/* Zoom Controls */}
            <div className="absolute right-3 top-3 z-20 flex flex-col gap-1.5 bg-white/95 backdrop-blur-sm p-1 rounded-xl border border-emerald-950/10 shadow-sm">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.45, +(z + 0.15).toFixed(2)))}
                aria-label="Perbesar peta"
                className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-emerald-50 text-emerald-950 cursor-pointer"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.85, +(z - 0.15).toFixed(2)))}
                aria-label="Perkecil peta"
                className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-emerald-50 text-emerald-950 cursor-pointer"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoom(1)}
                aria-label="Reset zoom peta"
                className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-emerald-50 text-emerald-950 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            {/* Real-Time Status Floating Label */}
            <div className="absolute left-3 top-3 z-20 bg-white/95 backdrop-blur-sm px-3 py-2 rounded-xl border border-emerald-950/10 shadow-sm max-w-[260px]">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-950">
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-600" />
                <span>{isCfdActive ? 'Koridor CFD Aktif' : 'Pra/Pasca CFD'}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-emerald-700">2,4 km</span>
              </div>
              <p className="text-[11px] text-emerald-900/70 mt-0.5">
                Jl. Raya Arjawinangun bebas kendaraan bermotor
              </p>
            </div>

            {/* Interactive SVG Map */}
            <div
              className="w-full h-full transition-transform duration-200 origin-center"
              style={{ transform: `scale(${zoom})` }}
            >
              <svg
                viewBox="0 0 940 780"
                className="w-full h-full object-cover"
                role="img"
                aria-label="Peta interaktif rute Car Free Day Arjawinangun dan navigasi parkir"
              >
                {/* Town Block Grounds */}
                <rect width="940" height="780" fill="#F2EFE8" />
                {/* City Blocks */}
                <g fill="#E6E2D8">
                  <rect x="275" y="195" width="160" height="140" rx="12" />
                  <rect x="275" y="385" width="120" height="135" rx="12" />
                  <rect x="530" y="215" width="155" height="145" rx="12" />
                  <rect x="515" y="395" width="175" height="145" rx="12" />
                  <rect x="475" y="575" width="175" height="100" rx="12" />
                  <rect x="95" y="210" width="120" height="270" rx="12" />
                  <rect x="755" y="205" width="120" height="280" rx="12" />
                </g>

                {/* Parks & Landmarks */}
                {/* Alun-Alun Arjawinangun */}
                <rect x="295" y="575" width="95" height="90" rx="16" fill="#CBEAD6" stroke="#84CC9E" strokeWidth="2" />
                <text x="342" y="616" textAnchor="middle" fill="#14532D" fontSize="13" fontWeight="700">
                  Alun-Alun
                </text>
                <text x="342" y="633" textAnchor="middle" fill="#166534" fontSize="11" fontWeight="500">
                  Arjawinangun
                </text>

                {/* Pasar Arjawinangun */}
                <rect x="278" y="472" width="135" height="70" rx="10" fill="#E2DED4" stroke="#C6C0B2" strokeWidth="1.5" />
                <text x="345" y="505" textAnchor="middle" fill="#334155" fontSize="13" fontWeight="700">
                  Pasar
                </text>
                <text x="345" y="522" textAnchor="middle" fill="#475569" fontSize="12" fontWeight="600">
                  Arjawinangun
                </text>

                {/* Masjid Agung */}
                <rect x="592" y="182" width="95" height="58" rx="10" fill="#D8EFE0" />
                <text x="640" y="207" textAnchor="middle" fill="#14532D" fontSize="11" fontWeight="700">
                  Masjid Agung
                </text>

                {/* Open Feeder Roads */}
                {ROAD_EDGES.filter((e) => !e.closedDuringCFD).map((edge, idx) => {
                  const a = MAP_NODES[edge.from];
                  const b = MAP_NODES[edge.to];
                  return (
                    <line
                      key={`open-${idx}`}
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      stroke="#FFFFFF"
                      strokeWidth="16"
                      strokeLinecap="round"
                    />
                  );
                })}

                {/* Feeder Road Center Guidelines */}
                {ROAD_EDGES.filter((e) => !e.closedDuringCFD).map((edge, idx) => {
                  const a = MAP_NODES[edge.from];
                  const b = MAP_NODES[edge.to];
                  return (
                    <line
                      key={`open-line-${idx}`}
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      stroke="#CBD5E1"
                      strokeWidth="2"
                      strokeDasharray="6 6"
                    />
                  );
                })}

                {/* Street Labels */}
                <text x="200" y="340" transform="rotate(-90 200 340)" fill="#64748B" fontSize="12" fontWeight="600">
                  Jl. Ki Hajar Dewantara (Alternatif Barat)
                </text>
                <text x="748" y="450" transform="rotate(-90 748 450)" fill="#64748B" fontSize="12" fontWeight="600">
                  Jl. Sultan Agung (Alternatif Timur)
                </text>
                <text x="480" y="150" fill="#64748B" fontSize="12" fontWeight="600">
                  Jl. Lingkar Utara
                </text>
                <text x="450" y="725" fill="#64748B" fontSize="12" fontWeight="600">
                  Jl. Lingkar Selatan / Bypass
                </text>

                {/* Closed Secondary Connectors */}
                {showClosuresLayer &&
                  roadClosures
                    .filter((c) => c.affectedByClosure && c.id !== 'closure-utama')
                    .map((closure) => (
                      <g key={closure.id}>
                        <line
                          x1={closure.coordinates.x1}
                          y1={closure.coordinates.y1}
                          x2={closure.coordinates.x2}
                          y2={closure.coordinates.y2}
                          stroke={closure.status === 'Ditutup Total' ? '#EF4444' : '#F59E0B'}
                          strokeWidth="10"
                          strokeDasharray="10 8"
                          strokeLinecap="round"
                          opacity="0.75"
                        />
                        {/* Barricade marker midpoint */}
                        <g
                          transform={`translate(${
                            (closure.coordinates.x1 + closure.coordinates.x2) / 2
                          }, ${(closure.coordinates.y1 + closure.coordinates.y2) / 2})`}
                        >
                          <circle r="11" fill="#DC2626" stroke="#FFFFFF" strokeWidth="2.5" />
                          <rect x="-5" y="-2" width="10" height="4" rx="1" fill="#FFFFFF" />
                        </g>
                      </g>
                    ))}

                {/* Main CFD Green Route Corridor (Jl. Raya Arjawinangun) */}
                <line
                  x1="545"
                  y1="160"
                  x2="385"
                  y2="705"
                  stroke="#FFFFFF"
                  strokeWidth="28"
                  strokeLinecap="round"
                />
                <line
                  x1="545"
                  y1="160"
                  x2="385"
                  y2="705"
                  stroke="#16A34A"
                  strokeWidth="14"
                  strokeLinecap="round"
                />
                {/* Live Flow Dashes along CFD Route */}
                {isCfdActive && (
                  <line
                    x1="545"
                    y1="160"
                    x2="385"
                    y2="705"
                    stroke="#A7F3D0"
                    strokeWidth="4"
                    strokeDasharray="10 14"
                    strokeLinecap="round"
                    className="animate-route-flow"
                  />
                )}

                {/* Green Corridor Floating Tag */}
                <g transform="translate(532, 336)">
                  <rect x="0" y="0" width="176" height="46" rx="10" fill="#0E5A36" />
                  <text x="12" y="19" fill="#FFFFFF" fontSize="12" fontWeight="700">
                    Area Car Free Day
                  </text>
                  <text x="12" y="35" fill="#A7F3D0" fontSize="10.5" fontWeight="500">
                    Jl. Raya Arjawinangun
                  </text>
                </g>

                {/* Active Turn-by-Turn Parking Navigation Path */}
                {activeRoute && routeSvgPoints && (
                  <g>
                    <polyline
                      points={routeSvgPoints}
                      fill="none"
                      stroke="#1D4ED8"
                      strokeWidth="9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity="0.25"
                    />
                    <polyline
                      points={routeSvgPoints}
                      fill="none"
                      stroke="#2563EB"
                      strokeWidth="5"
                      strokeDasharray="12 10"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="animate-route-flow"
                    />
                  </g>
                )}

                {/* Visitor Origin Marker */}
                <g transform={`translate(${selectedOrigin.x}, ${selectedOrigin.y})`}>
                  <circle r="15" fill="#2563EB" opacity="0.2" />
                  <circle r="9" fill="#2563EB" stroke="#FFFFFF" strokeWidth="3" />
                  <rect x="-66" y="16" width="132" height="22" rx="6" fill="#1E3A8A" />
                  <text x="0" y="31" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="600">
                    Posisi: {selectedOrigin.label.replace('Dari ', '')}
                  </text>
                </g>

                {/* Interactive Map Pins */}
                {filteredPins.map((pin) => {
                  const isSelected = selectedPinId === pin.id;
                  const isRouteTarget = activeRoute?.targetPin.id === pin.id;
                  const meta = CATEGORY_META[pin.category];
                  return (
                    <g
                      key={pin.id}
                      transform={`translate(${pin.x}, ${pin.y})`}
                      onClick={() => {
                        onSelectPin(pin.id);
                        if (pin.category === 'parkir') {
                          setCustomParkingTargetId(pin.id);
                          setNavigationActive(true);
                        }
                      }}
                      className="cursor-pointer"
                    >
                      {(isSelected || isRouteTarget) && (
                        <circle
                          r="23"
                          fill={meta.color}
                          opacity="0.24"
                        />
                      )}
                      <circle
                        r={isSelected ? 18 : 15}
                        fill={meta.color}
                        stroke="#FFFFFF"
                        strokeWidth="3"
                      />
                      {pin.category === 'parkir' ? (
                        <text
                          x="0"
                          y="5"
                          textAnchor="middle"
                          fill="#FFFFFF"
                          fontSize="14"
                          fontWeight="800"
                        >
                          P
                        </text>
                      ) : pin.category === 'kesehatan' ? (
                        <path
                          d="M-5 0 H5 M0 -5 V5"
                          stroke="#FFFFFF"
                          strokeWidth="3.2"
                          strokeLinecap="round"
                        />
                      ) : pin.category === 'pintu-masuk' ? (
                        <circle r="4.5" fill="#FFFFFF" />
                      ) : pin.category === 'umkm' ? (
                        <circle r="5" fill="#FFFFFF" opacity="0.9" />
                      ) : pin.category === 'panggung' ? (
                        <path d="M-3 -4 L5 0 L-3 4 Z" fill="#FFFFFF" />
                      ) : (
                        <rect x="-4" y="-4" width="8" height="8" rx="2" fill="#FFFFFF" />
                      )}

                      {/* Live parking slot tag */}
                      {pin.category === 'parkir' && typeof pin.capacityAvailable === 'number' && (
                        <g transform="translate(0, -24)">
                          <rect
                            x="-26"
                            y="-10"
                            width="52"
                            height="18"
                            rx="5"
                            fill={isRouteTarget ? '#1D4ED8' : '#0F172A'}
                          />
                          <text
                            x="0"
                            y="3"
                            textAnchor="middle"
                            fill="#FFFFFF"
                            fontSize="9.5"
                            fontWeight="700"
                          >
                            {pin.capacityAvailable} slot
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Interactive Legend Bar (matches reference legend items) */}
          <div className="p-3.5 bg-white border-t border-emerald-950/10">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-emerald-950 mr-1">Filter Peta:</span>
              {(Object.keys(CATEGORY_META) as PinCategory[]).map((cat) => {
                const active = activeCategories.includes(cat);
                const meta = CATEGORY_META[cat];
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => toggleCategory(cat)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#F4F8F5] text-emerald-950 border-emerald-950/15'
                        : 'bg-white text-slate-400 border-slate-200 opacity-60'
                    }`}
                  >
                    <span className={`w-4 h-4 rounded-full flex items-center justify-center ${meta.bg}`}>
                      {renderPinIcon(cat)}
                    </span>
                    {meta.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Panel: Nearest Parking Navigator & Selected Pin Details */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          {/* Nearest Parking Navigation Card */}
          <div className="bg-white rounded-2xl border border-emerald-950/10 p-4 shadow-xs">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-[#0E5A36]">
                  Navigasi Parkir Terdekat
                </p>
                <h3 className="text-base font-bold text-emerald-950 mt-0.5">
                  {activeRoute ? activeRoute.targetPin.name : 'Pilih Lokasi Parkir'}
                </h3>
              </div>
              {activeRoute && (
                <div className="text-right shrink-0">
                  <div className="text-sm font-bold font-mono tabular-nums text-blue-700">
                    {(activeRoute.distanceMeters / 1000).toFixed(1)} km
                  </div>
                  <div className="text-[11px] font-medium text-slate-500 font-mono tabular-nums">
                    ~{activeRoute.etaMinutes} mnt
                  </div>
                </div>
              )}
            </div>

            {activeRoute && (
              <>
                <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-[#F4F8F5] rounded-xl p-2.5">
                    <div className="text-emerald-900/65">Kapasitas Tersedia</div>
                    <div className="font-bold text-emerald-950 font-mono tabular-nums mt-0.5">
                      {activeRoute.targetPin.capacityAvailable} / {activeRoute.targetPin.capacityTotal} slot
                    </div>
                  </div>
                  <div className="bg-[#F4F8F5] rounded-xl p-2.5">
                    <div className="text-emerald-900/65">Jalan Kaki ke CFD</div>
                    <div className="font-bold text-emerald-950 font-mono tabular-nums mt-0.5 flex items-center gap-1">
                      <Footprints className="w-3.5 h-3.5 text-[#0E5A36]" />
                      {activeRoute.targetPin.walkToGateMeters} m
                    </div>
                  </div>
                </div>

                {/* Turn-by-turn steps avoiding closed roads */}
                <div className="mt-3 pt-3 border-t border-emerald-950/8">
                  <div className="flex items-center justify-between text-xs font-semibold text-emerald-950 mb-2">
                    <span className="flex items-center gap-1.5">
                      <Navigation className="w-3.5 h-3.5 text-blue-600" />
                      Rute Bebas Penutupan Jalan
                    </span>
                    <span className="text-[11px] font-medium text-emerald-700 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Aman
                    </span>
                  </div>
                  <ol className="space-y-1.5 text-xs text-slate-700">
                    {activeRoute.streetSteps.map((street, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="w-5 h-5 rounded-md bg-blue-50 text-blue-700 font-mono font-bold text-[11px] flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <span className="pt-0.5 leading-snug">
                          {idx === 0 ? `Masuk melalui ${street}` : `Lanjut ke ${street}`}
                        </span>
                      </li>
                    ))}
                    <li className="flex items-start gap-2">
                      <span className="w-5 h-5 rounded-md bg-emerald-100 text-emerald-800 font-bold text-[11px] flex items-center justify-center shrink-0">
                        P
                      </span>
                      <span className="pt-0.5 font-semibold text-emerald-950 leading-snug">
                        Tiba di {activeRoute.targetPin.name} ({activeRoute.targetPin.tariff})
                      </span>
                    </li>
                  </ol>
                </div>

                {/* Alternative Parking List */}
                <div className="mt-3 pt-3 border-t border-emerald-950/8">
                  <div className="text-xs font-semibold text-emerald-900/75 mb-2">
                    Kantong Parkir Lainnya:
                  </div>
                  <div className="space-y-1.5">
                    {parkingRoutes.map((route) => {
                      const isCurrent = route.targetPin.id === activeRoute.targetPin.id;
                      return (
                        <button
                          key={route.targetPin.id}
                          type="button"
                          onClick={() => {
                            setCustomParkingTargetId(route.targetPin.id);
                            onSelectPin(route.targetPin.id);
                            setNavigationActive(true);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-xl border text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                            isCurrent
                              ? 'bg-blue-50/70 border-blue-200 text-blue-950'
                              : 'bg-white border-emerald-950/10 hover:bg-[#F4F8F5] text-emerald-950'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="font-semibold truncate">{route.targetPin.name}</div>
                            <div className="text-[11px] text-slate-500">
                              {route.targetPin.capacityAvailable} slot · {route.targetPin.walkToGateMeters} m ke gerbang
                            </div>
                          </div>
                          <span className="font-mono tabular-nums font-bold text-[11px] text-blue-700 shrink-0">
                            {(route.distanceMeters / 1000).toFixed(1)} km
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Selected Map Pin Details */}
          {selectedPin && (
            <div className="bg-white rounded-2xl border border-emerald-950/10 p-4 shadow-xs">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-semibold text-[#0E5A36]">
                    {CATEGORY_META[selectedPin.category].label} · {selectedPin.hours}
                  </span>
                  <h4 className="text-base font-bold text-emerald-950 mt-0.5">
                    {selectedPin.name}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectPin(null)}
                  aria-label="Tutup detail lokasi"
                  className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                {selectedPin.details}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {selectedPin.linkedTenantId && (
                  <button
                    type="button"
                    onClick={() => onOpenTenant(selectedPin.linkedTenantId!)}
                    className="px-3.5 py-2 rounded-xl bg-[#0E5A36] hover:bg-[#0B472B] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    Lihat Tenant UMKM
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
                {selectedPin.linkedEventId && (
                  <button
                    type="button"
                    onClick={() => onOpenEvent(selectedPin.linkedEventId!)}
                    className="px-3.5 py-2 rounded-xl bg-[#0E5A36] hover:bg-[#0B472B] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Clock className="w-3.5 h-3.5" />
                    Lihat Jadwal Kegiatan
                  </button>
                )}
                {selectedPin.category === 'parkir' && (
                  <button
                    type="button"
                    onClick={() => {
                      setCustomParkingTargetId(selectedPin.id);
                      setNavigationActive(true);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    Arahkan ke Parkir Ini
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
