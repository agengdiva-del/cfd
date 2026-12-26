export type PinCategory =
  | 'pintu-masuk'
  | 'parkir'
  | 'umkm'
  | 'panggung'
  | 'toilet'
  | 'kesehatan';

export interface MapNode {
  id: string;
  x: number;
  y: number;
  label: string;
}

export interface RoadEdge {
  from: string;
  to: string;
  closedDuringCFD?: boolean;
  streetName: string;
}

export interface MapPin {
  id: string;
  category: PinCategory;
  name: string;
  subtitle: string;
  x: number;
  y: number;
  nearestNodeId: string;
  hours: string;
  details: string;
  // Parking specific
  capacityTotal?: number;
  capacityAvailable?: number;
  vehicleTypes?: string;
  tariff?: string;
  walkToGateMeters?: number;
  // UMKM or Stage link
  linkedTenantId?: string;
  linkedEventId?: string;
}

export interface RoadClosure {
  id: string;
  roadName: string;
  segment: string;
  status: 'Ditutup Total' | 'Akses Terbatas' | 'Jalur Alternatif Lancar';
  startTime: string; // "05:30"
  endTime: string;   // "10:30"
  reason: string;
  detour: string;
  coordinates: { x1: number; y1: number; x2: number; y2: number };
  affectedByClosure: boolean;
  updatedMinutesAgo: number;
}

export interface AgendaEvent {
  id: string;
  title: string;
  category: 'Olahraga' | 'Seni & Budaya' | 'Komunitas';
  startTime: string; // "06:00"
  endTime: string;   // "07:00"
  location: string;
  organizer: string;
  description: string;
  participantsCount: number;
  mapPinId: string;
  illustrationKey: 'senam' | 'funwalk' | 'seni' | 'talkshow' | 'doorprize' | 'komunitas';
}

export interface UmkmTenant {
  id: string;
  name: string;
  category: 'Makanan' | 'Minuman' | 'Fashion' | 'Kerajinan';
  subtitle: string;
  block: string;
  hours: string;
  priceRange: string;
  description: string;
  highlights: string[];
  mapPinId: string;
  illustrationKey: 'jamblang' | 'dawet' | 'bambu' | 'fashion' | 'jajanan' | 'empal';
  rating: number;
}

export interface HealthyTip {
  id: string;
  title: string;
  subtitle: string;
  iconName: 'activity' | 'apple' | 'leaf' | 'trash' | 'users';
}

export interface SocialMoment {
  id: string;
  author: string;
  handle: string;
  location: string;
  caption: string;
  timestamp: string;
  likes: number;
  likedByMe?: boolean;
  frameTheme: 'emerald' | 'sunrise' | 'sky';
  illustrationKey: 'senam' | 'funwalk' | 'jamblang' | 'seni' | 'komunitas';
  customImageDataUrl?: string;
}

export interface VisitorOrigin {
  id: string;
  label: string;
  subtitle: string;
  nodeId: string;
  x: number;
  y: number;
}

export const CFD_EVENT_INFO = {
  title: 'Car Free Day Arjawinangun',
  dateLabel: 'Minggu, 6 Desember 2026',
  timeWindow: '06.00 - 10.00 WIB',
  roadClosureWindow: '05.30 - 10.30 WIB',
  corridor: 'Jl. Raya Arjawinangun (Kawasan CFD)',
  corridorLengthKm: 2.4,
  activeVisitorsEstimate: '4.250+',
  airQualityIndex: 28, // Baik / Segar
};

// Graph nodes for clean real-time shortest path routing to nearest open parking
export const MAP_NODES: Record<string, MapNode> = {
  // Entry directions around Arjawinangun
  'origin-cirebon': { id: 'origin-cirebon', x: 140, y: 720, label: 'Arah Cirebon (Selatan)' },
  'origin-palimanan': { id: 'origin-palimanan', x: 760, y: 80, label: 'Arah Palimanan (Timur)' },
  'origin-indramayu': { id: 'origin-indramayu', x: 120, y: 140, label: 'Arah Indramayu (Barat)' },
  'origin-stasiun': { id: 'origin-stasiun', x: 820, y: 640, label: 'Kawasan Stasiun' },

  // Outer feeder intersections (OPEN during CFD)
  'junc-nw': { id: 'junc-nw', x: 250, y: 165, label: 'Simpang Kebonturi Utara' },
  'junc-w1': { id: 'junc-w1', x: 240, y: 360, label: 'Simpang Jl. Pahlawan' },
  'junc-w2': { id: 'junc-w2', x: 245, y: 550, label: 'Simpang Pasar Barat' },
  'junc-sw': { id: 'junc-sw', x: 260, y: 690, label: 'Simpang Alun-Alun Selatan' },

  'junc-ne': { id: 'junc-ne', x: 710, y: 175, label: 'Simpang Masjid Agung' },
  'junc-e1': { id: 'junc-e1', x: 725, y: 375, label: 'Simpang Jl. Sultan Agung' },
  'junc-e2': { id: 'junc-e2', x: 735, y: 555, label: 'Simpang Timur Pasar' },
  'junc-se': { id: 'junc-se', x: 685, y: 695, label: 'Simpang Terminal Lama' },

  // CFD Main Corridor nodes (CLOSED to motor vehicles)
  'cfd-north': { id: 'cfd-north', x: 545, y: 160, label: 'Gerbang Utara CFD' },
  'cfd-mid-n': { id: 'cfd-mid-n', x: 505, y: 315, label: 'Zona Kuliner Blok A' },
  'cfd-center': { id: 'cfd-center', x: 465, y: 455, label: 'Panggung Utama Pasar' },
  'cfd-mid-s': { id: 'cfd-mid-s', x: 425, y: 585, label: 'Lapangan & Alun-Alun' },
  'cfd-south': { id: 'cfd-south', x: 385, y: 705, label: 'Gerbang Selatan CFD' },

  // Parking nodes connected to outer feeder roads
  'node-parkir-utara': { id: 'node-parkir-utara', x: 635, y: 205, label: 'Parkir Masjid Agung' },
  'node-parkir-pasar': { id: 'node-parkir-pasar', x: 645, y: 475, label: 'Parkir Timur Pasar' },
  'node-parkir-barat': { id: 'node-parkir-barat', x: 310, y: 420, label: 'Parkir Jl. Pahlawan' },
  'node-parkir-selatan': { id: 'node-parkir-selatan', x: 335, y: 635, label: 'Parkir Alun-Alun' },
};

export const ROAD_EDGES: RoadEdge[] = [
  // Origins to outer ring
  { from: 'origin-cirebon', to: 'junc-sw', streetName: 'Jl. Bypass Arjawinangun' },
  { from: 'origin-cirebon', to: 'junc-se', streetName: 'Jl. Lingkar Selatan' },
  { from: 'origin-palimanan', to: 'junc-ne', streetName: 'Jl. Raya Palimanan - Arjawinangun' },
  { from: 'origin-indramayu', to: 'junc-nw', streetName: 'Jl. Raya Gegesik - Arjawinangun' },
  { from: 'origin-stasiun', to: 'junc-e2', streetName: 'Jl. Stasiun Arjawinangun' },
  { from: 'origin-stasiun', to: 'junc-se', streetName: 'Jl. Akses Stasiun Selatan' },

  // Outer West Ring (Open)
  { from: 'junc-nw', to: 'junc-w1', streetName: 'Jl. Ki Hajar Dewantara' },
  { from: 'junc-w1', to: 'junc-w2', streetName: 'Jl. Pahlawan Barat' },
  { from: 'junc-w2', to: 'junc-sw', streetName: 'Jl. Siliwangi Barat' },

  // Outer East Ring (Open)
  { from: 'junc-ne', to: 'junc-e1', streetName: 'Jl. KH. Agus Salim' },
  { from: 'junc-e1', to: 'junc-e2', streetName: 'Jl. Sultan Agung' },
  { from: 'junc-e2', to: 'junc-se', streetName: 'Jl. Terminal Lama' },

  // North & South connectors (Open)
  { from: 'junc-nw', to: 'junc-ne', streetName: 'Jl. Lingkar Utara' },
  { from: 'junc-sw', to: 'junc-se', streetName: 'Jl. Lingkar Selatan' },

  // Parking connections (Open)
  { from: 'junc-ne', to: 'node-parkir-utara', streetName: 'Jl. Halaman Masjid Agung' },
  { from: 'junc-e1', to: 'node-parkir-pasar', streetName: 'Jl. Akses Timur Pasar' },
  { from: 'junc-e2', to: 'node-parkir-pasar', streetName: 'Jl. Samping Pasar Timur' },
  { from: 'junc-w1', to: 'node-parkir-barat', streetName: 'Jl. Pahlawan Dalam' },
  { from: 'junc-w2', to: 'node-parkir-selatan', streetName: 'Jl. Alun-Alun Barat' },
  { from: 'junc-sw', to: 'node-parkir-selatan', streetName: 'Jl. Alun-Alun Selatan' },

  // Main CFD Corridor (CLOSED for vehicles)
  { from: 'cfd-north', to: 'cfd-mid-n', streetName: 'Jl. Raya Arjawinangun Utara', closedDuringCFD: true },
  { from: 'cfd-mid-n', to: 'cfd-center', streetName: 'Jl. Raya Arjawinangun Tengah', closedDuringCFD: true },
  { from: 'cfd-center', to: 'cfd-mid-s', streetName: 'Jl. Raya Arjawinangun Pasar', closedDuringCFD: true },
  { from: 'cfd-mid-s', to: 'cfd-south', streetName: 'Jl. Raya Arjawinangun Selatan', closedDuringCFD: true },
  { from: 'junc-nw', to: 'cfd-north', streetName: 'Akses Gerbang Utara', closedDuringCFD: true },
  { from: 'junc-w2', to: 'cfd-center', streetName: 'Simpang Pasar Tengah', closedDuringCFD: true },
];

export const VISITOR_ORIGINS: VisitorOrigin[] = [
  {
    id: 'origin-cirebon',
    label: 'Dari Arah Cirebon',
    subtitle: 'Via Jl. Bypass Selatan',
    nodeId: 'origin-cirebon',
    x: 140,
    y: 720,
  },
  {
    id: 'origin-palimanan',
    label: 'Dari Arah Palimanan',
    subtitle: 'Via Gerbang Timur',
    nodeId: 'origin-palimanan',
    x: 760,
    y: 80,
  },
  {
    id: 'origin-indramayu',
    label: 'Dari Arah Indramayu',
    subtitle: 'Via Simpang Gegesik',
    nodeId: 'origin-indramayu',
    x: 120,
    y: 140,
  },
  {
    id: 'origin-stasiun',
    label: 'Dari Stasiun Arjawinangun',
    subtitle: 'Via Jl. Stasiun Timur',
    nodeId: 'origin-stasiun',
    x: 820,
    y: 640,
  },
];

export const MAP_PINS: MapPin[] = [
  // Parking spots
  {
    id: 'parkir-utara',
    category: 'parkir',
    name: 'Parkir Masjid Agung Utara',
    subtitle: 'Akses Gerbang Utara CFD · 80 m jalan kaki',
    x: 635,
    y: 205,
    nearestNodeId: 'node-parkir-utara',
    hours: '05.00 - 11.00 WIB',
    details: 'Area parkir teduh & luas di halaman Masjid Agung Arjawinangun, cocok untuk mobil dan motor.',
    capacityTotal: 120,
    capacityAvailable: 42,
    vehicleTypes: 'Mobil & Motor',
    tariff: 'Motor Rp3.000 · Mobil Rp5.000',
    walkToGateMeters: 80,
  },
  {
    id: 'parkir-pasar',
    category: 'parkir',
    name: 'Parkir Timur Pasar Arjawinangun',
    subtitle: 'Dekat Zona Kuliner & Panggung · 65 m jalan kaki',
    x: 645,
    y: 475,
    nearestNodeId: 'node-parkir-pasar',
    hours: '05.00 - 11.00 WIB',
    details: 'Titik parkir tercepat menuju sentra kuliner Blok A & Panggung Utama melalui akses Jl. Sultan Agung.',
    capacityTotal: 180,
    capacityAvailable: 29,
    vehicleTypes: 'Motor & Mobil Ringan',
    tariff: 'Motor Rp2.000 · Mobil Rp5.000',
    walkToGateMeters: 65,
  },
  {
    id: 'parkir-barat',
    category: 'parkir',
    name: 'Parkir Jl. Pahlawan Barat',
    subtitle: 'Jalur Sepeda & Pelari · 95 m jalan kaki',
    x: 310,
    y: 420,
    nearestNodeId: 'node-parkir-barat',
    hours: '05.00 - 11.00 WIB',
    details: 'Kantong parkir barat yang nyaman untuk pesepeda lipat dan pelari dari arah Indramayu/Gegesik.',
    capacityTotal: 90,
    capacityAvailable: 54,
    vehicleTypes: 'Sepeda, Motor & Mobil',
    tariff: 'Motor Rp2.000 · Mobil Rp4.000',
    walkToGateMeters: 95,
  },
  {
    id: 'parkir-selatan',
    category: 'parkir',
    name: 'Parkir Alun-Alun Selatan',
    subtitle: 'Start Fun Walk & Senam · 50 m jalan kaki',
    x: 335,
    y: 635,
    nearestNodeId: 'node-parkir-selatan',
    hours: '05.00 - 11.00 WIB',
    details: 'Paling dekat dengan titik kumpul Senam Bersama & Start Fun Walk. Tersedia penjagaan Dishub.',
    capacityTotal: 150,
    capacityAvailable: 14,
    vehicleTypes: 'Mobil & Motor',
    tariff: 'Motor Rp3.000 · Mobil Rp5.000',
    walkToGateMeters: 50,
  },

  // Entrances
  {
    id: 'gate-utara',
    category: 'pintu-masuk',
    name: 'Gerbang Utara CFD',
    subtitle: 'Pintu Masuk Jl. Raya Utara',
    x: 545,
    y: 160,
    nearestNodeId: 'cfd-north',
    hours: '06.00 - 10.00 WIB',
    details: 'Titik masuk utara kawasan bebas kendaraan bermotor. Tersedia pos pemeriksaan & titik sewa sepeda.',
  },
  {
    id: 'gate-selatan',
    category: 'pintu-masuk',
    name: 'Gerbang Selatan Alun-Alun',
    subtitle: 'Pintu Masuk Utama Selatan',
    x: 385,
    y: 705,
    nearestNodeId: 'cfd-south',
    hours: '06.00 - 10.00 WIB',
    details: 'Pintu masuk selatan tepat di depan Alun-Alun Arjawinangun dan gapura kota.',
  },

  // UMKM Clusters
  {
    id: 'umkm-blok-a',
    category: 'umkm',
    name: 'Zona Kuliner Blok A (Nasi Jamblang & Dawet)',
    subtitle: 'Blok A-01 s/d A-12 · Kuliner Khas Cirebon',
    x: 505,
    y: 315,
    nearestNodeId: 'cfd-mid-n',
    hours: '06.00 - 10.00 WIB',
    details: 'Sentra kuliner favorit CFD: Nasi Jamblang Arjawinangun, Es Dawet Ayu, dan Empal Gentong.',
    linkedTenantId: 'nasi-jamblang',
  },
  {
    id: 'umkm-blok-b',
    category: 'umkm',
    name: 'Zona Kreatif & Fashion Blok B-C',
    subtitle: 'Blok B-03 s/d C-08 · Kerajinan & Jajanan',
    x: 445,
    y: 520,
    nearestNodeId: 'cfd-center',
    hours: '06.00 - 10.00 WIB',
    details: 'Bazar UMKM lokal: Kerajinan Bambu, Fashion Lokal Arjawinangun, dan Jajanan Pasar.',
    linkedTenantId: 'kerajinan-bambu',
  },

  // Stages
  {
    id: 'panggung-utama',
    category: 'panggung',
    name: 'Panggung Utama Pasar Arjawinangun',
    subtitle: 'Seni Tradisional, Talkshow & Doorprize',
    x: 472,
    y: 445,
    nearestNodeId: 'cfd-center',
    hours: '07.30 - 10.00 WIB',
    details: 'Pusat hiburan panggung utama CFD Arjawinangun dengan sistem audio terbuka & area duduk keluarga.',
    linkedEventId: 'seni-tradisional',
  },
  {
    id: 'lapangan-senam',
    category: 'panggung',
    name: 'Lapangan Senam & Start Fun Walk',
    subtitle: 'Senam Bersama & Pelepasan Fun Bike',
    x: 422,
    y: 590,
    nearestNodeId: 'cfd-mid-s',
    hours: '06.00 - 08.00 WIB',
    details: 'Area terbuka untuk senam pagi massal dan garis start Fun Walk & Fun Bike 2,4 km.',
    linkedEventId: 'senam-bersama',
  },

  // Public Facilities
  {
    id: 'toilet-utara',
    category: 'toilet',
    name: 'Toilet Umum & Mushola Utara',
    subtitle: 'Fasilitas Kebersihan & Air Minum Gratis',
    x: 560,
    y: 255,
    nearestNodeId: 'cfd-north',
    hours: '05.30 - 10.30 WIB',
    details: 'Toilet portabel ramah disabilitas dan titik isi ulang botol minum (tumbler station).',
  },
  {
    id: 'pos-kesehatan',
    category: 'kesehatan',
    name: 'Pos Kesehatan Puskesmas Arjawinangun',
    subtitle: 'Cek Tensi Gratis, P3K & Ambulans Siaga',
    x: 492,
    y: 385,
    nearestNodeId: 'cfd-mid-n',
    hours: '06.00 - 10.30 WIB',
    details: 'Tim medis Puskesmas Arjawinangun menyediakan pemeriksaan tekanan darah, gula darah, dan P3K.',
    linkedEventId: 'talkshow-sehat',
  },
];

export const INITIAL_ROAD_CLOSURES: RoadClosure[] = [
  {
    id: 'closure-utama',
    roadName: 'Jl. Raya Arjawinangun (Utara - Selatan)',
    segment: 'Simpang Kebonturi s/d Bundaran Alun-Alun',
    status: 'Ditutup Total',
    startTime: '05:30',
    endTime: '10:30',
    reason: 'Zona inti Car Free Day (bebas kendaraan bermotor)',
    detour: 'Gunakan Jl. Sultan Agung (Timur) atau Jl. Ki Hajar Dewantara (Barat).',
    coordinates: { x1: 545, y1: 160, x2: 385, y2: 705 },
    affectedByClosure: true,
    updatedMinutesAgo: 2,
  },
  {
    id: 'closure-pasar',
    roadName: 'Simpang Pasar Arjawinangun Tengah',
    segment: 'Pertigaan Pasar s/d Jl. Pahlawan Tengah',
    status: 'Ditutup Total',
    startTime: '05:30',
    endTime: '10:30',
    reason: 'Area Panggung Utama & Zona Kuliner UMKM Blok A-B',
    detour: 'Kendaraan dari arah Stasiun diarahkan ke Parkir Timur Pasar via Jl. Sultan Agung.',
    coordinates: { x1: 245, y1: 550, x2: 465, y2: 455 },
    affectedByClosure: true,
    updatedMinutesAgo: 5,
  },
  {
    id: 'closure-utara',
    roadName: 'Simpang Kebonturi - Gerbang Utara',
    segment: 'Akses masuk barat daya menuju Jl. Raya Utara',
    status: 'Akses Terbatas',
    startTime: '05:30',
    endTime: '10:30',
    reason: 'Hanya untuk drop-off lansia, ambulans & kendaraan petugas',
    detour: 'Pengunjung umum disarankan parkir di Masjid Agung atau Jl. Pahlawan.',
    coordinates: { x1: 250, y1: 165, x2: 545, y2: 160 },
    affectedByClosure: true,
    updatedMinutesAgo: 9,
  },
  {
    id: 'open-sultan-agung',
    roadName: 'Jl. Sultan Agung & Jl. Lingkar Timur',
    segment: 'Simpang Palimanan s/d Terminal Lama',
    status: 'Jalur Alternatif Lancar',
    startTime: '00:00',
    endTime: '23:59',
    reason: 'Koridor pengalihan arus utama & akses kantong parkir timur',
    detour: 'Akses terbuka dua arah menuju Parkir Timur Pasar dan Parkir Masjid Agung.',
    coordinates: { x1: 710, y1: 175, x2: 685, y2: 695 },
    affectedByClosure: false,
    updatedMinutesAgo: 1,
  },
];

export const AGENDA_EVENTS: AgendaEvent[] = [
  {
    id: 'senam-bersama',
    title: 'Senam Bersama',
    category: 'Olahraga',
    startTime: '06:00',
    endTime: '07:00',
    location: 'Lapangan Arjawinangun',
    organizer: 'Sanggar Sehat Arjawinangun',
    description: 'Senam kebugaran pagi dipandu instruktur profesional dengan iringan musik energik untuk segala usia.',
    participantsCount: 680,
    mapPinId: 'lapangan-senam',
    illustrationKey: 'senam',
  },
  {
    id: 'fun-walk',
    title: 'Fun Walk & Fun Bike',
    category: 'Olahraga',
    startTime: '07:00',
    endTime: '08:00',
    location: 'Start: Alun-alun Arjawinangun',
    organizer: 'Komunitas Gowes & Lari Cirebon Barat',
    description: 'Jalan santai dan bersepeda gembira menyusuri koridor Jl. Raya Arjawinangun sejauh 2,4 km bebas polusi.',
    participantsCount: 1120,
    mapPinId: 'lapangan-senam',
    illustrationKey: 'funwalk',
  },
  {
    id: 'seni-tradisional',
    title: 'Pertunjukan Seni Tradisional',
    category: 'Seni & Budaya',
    startTime: '08:00',
    endTime: '09:00',
    location: 'Panggung Utama',
    organizer: 'Sanggar Tari Topeng Cirebon',
    description: 'Pentas tari topeng khas Cirebon dan musik gamelan kontemporer oleh seniman muda Arjawinangun.',
    participantsCount: 540,
    mapPinId: 'panggung-utama',
    illustrationKey: 'seni',
  },
  {
    id: 'talkshow-sehat',
    title: 'Talkshow Hidup Sehat',
    category: 'Komunitas',
    startTime: '09:00',
    endTime: '09:30',
    location: 'Panggung Utama · Bersama Puskesmas Arjawinangun',
    organizer: 'Puskesmas Arjawinangun',
    description: 'Bincang santai tips menjaga kebugaran jantung, gizi keluarga seimbang, dan layanan cek kesehatan gratis.',
    participantsCount: 310,
    mapPinId: 'pos-kesehatan',
    illustrationKey: 'talkshow',
  },
  {
    id: 'doorprize',
    title: 'Pembagian Doorprize',
    category: 'Komunitas',
    startTime: '09:30',
    endTime: '10:00',
    location: 'Panggung Utama',
    organizer: 'Panitia CFD Arjawinangun',
    description: 'Pengundian kupon QR Check-in berhadiah sepeda lipat, perlengkapan olahraga, dan voucher UMKM lokal.',
    participantsCount: 950,
    mapPinId: 'panggung-utama',
    illustrationKey: 'doorprize',
  },
];

export const UMKM_TENANTS: UmkmTenant[] = [
  {
    id: 'nasi-jamblang',
    name: 'Nasi Jamblang Arjawinangun',
    category: 'Makanan',
    subtitle: 'Kuliner Lokal Khas Cirebon',
    block: 'Blok A-01',
    hours: '06.00 - 10.00 WIB',
    priceRange: 'Rp12.000 - Rp25.000',
    description:
      'Nikmati kelezatan Nasi Jamblang hangat beralas daun jati dengan pilihan lauk khas seperti sambal goreng ati, tahu sayur, cumi hitam, dan perkedel kentang.',
    highlights: ['Sambal Jamblang Autentik', 'Daun Jati Segar', 'Paket Sarapan Sehat'],
    mapPinId: 'umkm-blok-a',
    illustrationKey: 'jamblang',
    rating: 4.9,
  },
  {
    id: 'es-dawet',
    name: 'Es Dawet Ayu',
    category: 'Minuman',
    subtitle: 'Minuman Tradisional Segar',
    block: 'Blok A-05',
    hours: '06.00 - 10.00 WIB',
    priceRange: 'Rp7.000 - Rp12.000',
    description:
      'Dawet pandan alami dengan kuah santan gurih dan gula aren murni, menyegarkan dahaga setelah senam pagi atau Fun Bike.',
    highlights: ['Gula Aren Asli', 'Tanpa Pemanis Buatan', 'Opsi Es Sedikit'],
    mapPinId: 'umkm-blok-a',
    illustrationKey: 'dawet',
    rating: 4.8,
  },
  {
    id: 'kerajinan-bambu',
    name: 'Kerajinan Bambu',
    category: 'Kerajinan',
    subtitle: 'UMKM Kreatif Ramah Lingkungan',
    block: 'Blok B-03',
    hours: '06.00 - 10.00 WIB',
    priceRange: 'Rp15.000 - Rp85.000',
    description:
      'Anyaman bambu buatan pengrajin lokal Arjawinangun mulai dari keranjang piknik, tempat tisu estetik, hingga tumbler berlapis bambu.',
    highlights: ['Anyaman Tangan', 'Ramah Lingkungan', 'Bisa Custom Nama'],
    mapPinId: 'umkm-blok-b',
    illustrationKey: 'bambu',
    rating: 4.9,
  },
  {
    id: 'fashion-lokal',
    name: 'Fashion Lokal Arjawinangun',
    category: 'Fashion',
    subtitle: 'Pakaian & Aksesori Sporty',
    block: 'Blok B-08',
    hours: '06.00 - 10.00 WIB',
    priceRange: 'Rp45.000 - Rp150.000',
    description:
      'Kaos katun bambu bertema Arjawinangun, batik kasual ringan untuk olahraga santai, dan topi lari produksi konveksi lokal.',
    highlights: ['Katun Adem', 'Motif Mega Mendung Kasual', 'Ukuran Lengkap'],
    mapPinId: 'umkm-blok-b',
    illustrationKey: 'fashion',
    rating: 4.7,
  },
  {
    id: 'jajanan-pasar',
    name: 'Jajanan Pasar',
    category: 'Makanan',
    subtitle: 'Kue Tradisional Pagi Hari',
    block: 'Blok C-02',
    hours: '06.00 - 09.30 WIB',
    priceRange: 'Rp3.000 - Rp15.000',
    description:
      'Aneka kue basah buatan ibu-ibu PKK Arjawinangun: klepon gula merah, kue lumpur, serabi kuah kinca, dan lemper ayam.',
    highlights: ['Baru Matang Subuh', 'Kemasan Daun Pisang', 'Paket Isi 5 Hemat'],
    mapPinId: 'umkm-blok-b',
    illustrationKey: 'jajanan',
    rating: 4.8,
  },
];

export const HEALTHY_TIPS: HealthyTip[] = [
  {
    id: 'tip-1',
    title: 'Rutin Berolahraga',
    subtitle: 'Minimal 30 menit setiap hari.',
    iconName: 'activity',
  },
  {
    id: 'tip-2',
    title: 'Konsumsi Makanan Sehat',
    subtitle: 'Perbanyak buah dan sayur.',
    iconName: 'apple',
  },
  {
    id: 'tip-3',
    title: 'Kurangi Penggunaan Kendaraan Bermotor',
    subtitle: 'Dukung lingkungan lebih bersih.',
    iconName: 'leaf',
  },
  {
    id: 'tip-4',
    title: 'Jaga Kebersihan',
    subtitle: 'Buang sampah pada tempatnya.',
    iconName: 'trash',
  },
  {
    id: 'tip-5',
    title: 'Ajak Keluarga & Teman',
    subtitle: 'CFD lebih seru bersama orang tercinta.',
    iconName: 'users',
  },
];

export const INITIAL_SOCIAL_MOMENTS: SocialMoment[] = [
  {
    id: 'moment-1',
    author: 'Rina Wulandari',
    handle: '@rinawul_crb',
    location: 'Alun-Alun Arjawinangun',
    caption: 'Pagi cerah ikut Fun Bike bareng keluarga di Jl. Raya Arjawinangun! Udaranya seger banget tanpa asap kendaraan.',
    timestamp: '12 menit lalu',
    likes: 48,
    frameTheme: 'emerald',
    illustrationKey: 'funwalk',
  },
  {
    id: 'moment-2',
    author: 'Budi Pratama',
    handle: '@budipratama',
    location: 'Zona Kuliner Blok A-01',
    caption: 'Abis senam langsung sarapan Nasi Jamblang daun jati & Es Dawet Ayu. Wajib mampir kalau ke CFD Arjawinangun!',
    timestamp: '28 menit lalu',
    likes: 64,
    frameTheme: 'sunrise',
    illustrationKey: 'jamblang',
  },
  {
    id: 'moment-3',
    author: 'Komunitas Lari Arjawinangun',
    handle: '@arjawinangun.runners',
    location: 'Panggung Utama Pasar',
    caption: 'Selesai lari 5K langsung disambut Tari Topeng Cirebon di Panggung Utama. Sehat badannya, lestari budayanya!',
    timestamp: '45 menit lalu',
    likes: 92,
    frameTheme: 'sky',
    illustrationKey: 'seni',
  },
];
