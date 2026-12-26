import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Calendar,
  MapPin,
  Megaphone,
  Store,
  Users,
  Image as ImageIcon,
  Home,
  QrCode,
  User,
  Navigation,
  AlertTriangle,
  Clock,
  ArrowLeft,
  ChevronRight,
  ParkingCircle,
  Sparkles,
  X,
  Share2,
} from 'lucide-react';
import {
  AGENDA_EVENTS,
  CFD_EVENT_INFO,
  INITIAL_ROAD_CLOSURES,
  INITIAL_SOCIAL_MOMENTS,
  MAP_PINS,
  SocialMoment,
} from './data/cfdData';
import { CfdHealthyBannerIllustration, CfdHeroBannerSvg } from './components/Illustrations';
import InteractiveCfdMap from './components/InteractiveCfdMap';
import AgendaSchedule from './components/AgendaSchedule';
import RoadClosurePanel from './components/RoadClosurePanel';
import UmkmDirectory from './components/UmkmDirectory';
import SocialGallery from './components/SocialGallery';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { HealthyTipsView, ProfileView, QrScanView } from './components/CommunityAndProfile';
import { OfflineIndicator } from './components/MobileHelpers';

type TabView =
  | 'beranda'
  | 'peta'
  | 'agenda'
  | 'scan'
  | 'umkm'
  | 'galeri'
  | 'tips'
  | 'profil';

interface ToastMessage {
  id: number;
  title: string;
  message: string;
  type: 'alert' | 'info';
}

function getMinutesForMode(
  mode: 'live' | 'sim-0630' | 'sim-0725' | 'sim-0820' | 'sim-0940',
  now: Date
): number {
  switch (mode) {
    case 'sim-0630':
      return 6 * 60 + 30;
    case 'sim-0725':
      return 7 * 60 + 25;
    case 'sim-0820':
      return 8 * 60 + 20;
    case 'sim-0940':
      return 9 * 60 + 40;
    case 'live':
    default:
      return now.getHours() * 60 + now.getMinutes();
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabView>('beranda');
  const [showClosuresModal, setShowClosuresModal] = useState(false);
  const [showWelcomeModal, setShowWelcomeModal] = useState(false);
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null);
  const [selectedTenantId, setSelectedTenantId] = useState<string | null>(null);
  const [highlightedEventId, setHighlightedEventId] = useState<string | null>(null);

  // Real-time clock & simulation state
  const [now, setNow] = useState(() => new Date());
  const [timeMode, setTimeMode] = useState<
    'live' | 'sim-0630' | 'sim-0725' | 'sim-0820' | 'sim-0940'
  >('sim-0725');

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  // Reset scroll to top on tab changes for native mobile navigation feel
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeTab]);

  // Handle Android hardware / gesture back button cleanly inside Capacitor APK
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    let listenerHandle: { remove: () => Promise<void> } | null = null;
    CapApp.addListener('backButton', () => {
      if (showClosuresModal) {
        setShowClosuresModal(false);
        return;
      }
      if (showWelcomeModal) {
        setShowWelcomeModal(false);
        return;
      }
      if (activeTab === 'umkm' && selectedTenantId) {
        setSelectedTenantId(null);
        return;
      }
      if (activeTab !== 'beranda') {
        setActiveTab('beranda');
        return;
      }
      CapApp.exitApp();
    }).then((handle) => {
      listenerHandle = handle;
    });
    return () => {
      listenerHandle?.remove();
    };
  }, [activeTab, selectedTenantId, showClosuresModal, showWelcomeModal]);

  const currentMinutes = useMemo(() => getMinutesForMode(timeMode, now), [timeMode, now]);
  const isCfdActive = currentMinutes >= 5 * 60 + 30 && currentMinutes <= 10 * 60 + 30;

  // Persistent user state
  const [bookmarkedEventIds, setBookmarkedEventIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('cfd_bookmarks');
      return saved ? JSON.parse(saved) : ['fun-walk'];
    } catch {
      return ['fun-walk'];
    }
  });

  const [checkIns, setCheckIns] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('cfd_checkins');
      return saved ? JSON.parse(saved) : ['cp-utara'];
    } catch {
      return ['cp-utara'];
    }
  });

  const [moments, setMoments] = useState<SocialMoment[]>(() => {
    try {
      const saved = localStorage.getItem('cfd_moments');
      return saved ? JSON.parse(saved) : INITIAL_SOCIAL_MOMENTS;
    } catch {
      return INITIAL_SOCIAL_MOMENTS;
    }
  });

  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('cfd_profile');
      return saved
        ? JSON.parse(saved)
        : { name: 'Ahmad Santoso', city: 'Warga Arjawinangun', role: 'Pecinta CFD' };
    } catch {
      return { name: 'Ahmad Santoso', city: 'Warga Arjawinangun', role: 'Pecinta CFD' };
    }
  });

  const [notifSettings, setNotifSettings] = useState({
    notifyEnabled: true,
    remind30Min: true,
    detourAlert: true,
  });

  const [unreadAlerts, setUnreadAlerts] = useState(2);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem('cfd_bookmarks', JSON.stringify(bookmarkedEventIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [bookmarkedEventIds]);

  useEffect(() => {
    try {
      localStorage.setItem('cfd_checkins', JSON.stringify(checkIns));
    } catch {
      // Ignore storage quota errors
    }
  }, [checkIns]);

  useEffect(() => {
    try {
      localStorage.setItem('cfd_moments', JSON.stringify(moments));
    } catch {
      // Ignore storage quota errors
    }
  }, [moments]);

  useEffect(() => {
    try {
      localStorage.setItem('cfd_profile', JSON.stringify(profile));
    } catch {
      // Ignore storage quota errors
    }
  }, [profile]);

  const pushToast = (title: string, message: string, type: 'alert' | 'info' = 'info') => {
    const id = Date.now();
    setToasts((prev) => [...prev.slice(-2), { id, title, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5500);
  };

  const handleTriggerRoadClosureNotification = () => {
    const title = 'Peringatan Penutupan Jalan CFD';
    const message =
      'Jl. Raya Arjawinangun & Simpang Pasar ditutup hingga 10.30 WIB. Gunakan Jl. Sultan Agung menuju Parkir Timur Pasar.';
    pushToast(title, message, 'alert');
    setUnreadAlerts((c) => c + 1);

    if ('Notification' in window) {
      if (Notification.permission === 'granted') {
        new Notification(title, { body: message });
      } else if (Notification.permission !== 'denied') {
        Notification.requestPermission().then((perm) => {
          if (perm === 'granted') {
            new Notification(title, { body: message });
          }
        });
      }
    }
  };

  const handleToggleBookmark = (eventId: string) => {
    setBookmarkedEventIds((prev) => {
      const exists = prev.includes(eventId);
      const next = exists ? prev.filter((id) => id !== eventId) : [...prev, eventId];
      const ev = AGENDA_EVENTS.find((e) => e.id === eventId);
      if (ev) {
        pushToast(
          exists ? 'Pengingat Dihapus' : 'Pengingat Kegiatan Aktif',
          exists
            ? `Pengingat untuk ${ev.title} dimatikan.`
            : `Kami akan mengingatkan sebelum ${ev.title} (${ev.startTime.replace(':', '.')} WIB).`
        );
      }
      return next;
    });
  };

  const handleLocateOnMap = (mapPinId: string) => {
    setSelectedPinId(mapPinId);
    setActiveTab('peta');
  };

  const handleOpenTenant = (tenantId: string) => {
    setSelectedTenantId(tenantId);
    setActiveTab('umkm');
  };

  const handleOpenEvent = (eventId: string) => {
    setHighlightedEventId(eventId);
    setActiveTab('agenda');
  };

  const handleCheckIn = (checkpoint: string) => {
    setCheckIns((prev) => (prev.includes(checkpoint) ? prev : [...prev, checkpoint]));
    pushToast('Check-In Berhasil!', 'Kupon Doorprize & catatan kehadiranmu telah diperbarui.');
  };

  const handleToggleLike = (id: string) => {
    setMoments((prev) =>
      prev.map((m) =>
        m.id === id
          ? {
              ...m,
              likedByMe: !m.likedByMe,
              likes: m.likedByMe ? Math.max(0, m.likes - 1) : m.likes + 1,
            }
          : m
      )
    );
  };

  const currentLiveEvent = useMemo(() => {
    return (
      AGENDA_EVENTS.find((ev) => {
        const [sh, sm] = ev.startTime.split(':').map(Number);
        const [eh, em] = ev.endTime.split(':').map(Number);
        return currentMinutes >= sh * 60 + sm && currentMinutes < eh * 60 + em;
      }) || AGENDA_EVENTS[0]
    );
  }, [currentMinutes]);

  const totalParkingAvailable = useMemo(
    () =>
      MAP_PINS.filter((p) => p.category === 'parkir').reduce(
        (acc, p) => acc + (p.capacityAvailable || 0),
        0
      ),
    []
  );

  const formattedClock = useMemo(() => {
    const h = Math.floor(currentMinutes / 60)
      .toString()
      .padStart(2, '0');
    const m = (currentMinutes % 60).toString().padStart(2, '0');
    return `${h}.${m} WIB`;
  }, [currentMinutes]);

  const pageTitleMap: Record<TabView, string> = {
    beranda: 'Car Free Day Arjawinangun',
    peta: 'Peta Lokasi & Parkir Terdekat',
    agenda: 'Agenda Kegiatan',
    scan: 'Scan & Check-In QR',
    umkm: 'UMKM CFD',
    galeri: 'Galeri & Bagikan Momen',
    tips: 'Tips Hidup Sehat',
    profil: 'Profil Saya',
  };

  return (
    <div className="min-h-screen bg-[#F4F8F5] text-[#11241B] pb-nav-safe lg:pb-10">
      {/* Live Toast Alerts */}
      {toasts.length > 0 && (
        <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100%-2rem)]">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              role="status"
              className={`rounded-2xl p-3.5 shadow-lg border flex items-start gap-3 ${
                toast.type === 'alert'
                  ? 'bg-red-950 text-white border-red-800'
                  : 'bg-[#0E5A36] text-white border-emerald-700'
              }`}
            >
              {toast.type === 'alert' ? (
                <AlertTriangle className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
              ) : (
                <Bell className="w-5 h-5 text-emerald-200 shrink-0 mt-0.5" />
              )}
              <div className="flex-1 min-w-0">
                <div className="text-xs font-bold">{toast.title}</div>
                <p className="text-xs text-white/90 mt-0.5 leading-snug">{toast.message}</p>
              </div>
              <button
                type="button"
                onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
                aria-label="Tutup notifikasi"
                className="text-white/70 hover:text-white shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Desktop Top Navigation Bar (Strict 3-zone contract) */}
      <header className="hidden lg:block sticky top-0 z-40 bg-[#0E5A36] text-white border-b border-emerald-900">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand */}
          <button
            type="button"
            onClick={() => setActiveTab('beranda')}
            className="text-lg font-bold tracking-tight whitespace-nowrap shrink-0 cursor-pointer text-left"
          >
            Car Free Day Arjawinangun
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav className="flex items-center gap-6 text-sm font-medium">
            {(
              [
                { id: 'beranda', label: 'Beranda' },
                { id: 'peta', label: 'Peta & Parkir' },
                { id: 'agenda', label: 'Agenda' },
                { id: 'umkm', label: 'UMKM' },
                { id: 'galeri', label: 'Galeri' },
              ] as const
            ).map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => {
                  setActiveTab(link.id);
                  if (link.id !== 'umkm') setSelectedTenantId(null);
                }}
                className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                  activeTab === link.id
                    ? 'border-amber-300 text-white font-semibold'
                    : 'border-transparent text-emerald-100/85 hover:text-white'
                }`}
              >
                {link.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Primary Action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                setShowClosuresModal(true);
                setUnreadAlerts(0);
              }}
              className="px-4 py-2 rounded-xl bg-white text-[#0E5A36] hover:bg-emerald-50 text-xs font-bold flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              <Bell className="w-4 h-4" />
              Info Jalan ({unreadAlerts > 0 ? `${unreadAlerts} Baru` : 'Aktif'})
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Top App Bar (compact 54px + safe-area top for Android notches) */}
      <header className="lg:hidden sticky top-0 z-30 bg-[#0E5A36] text-white pt-safe">
        <div className="px-4 h-14 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          {activeTab !== 'beranda' && (
            <button
              type="button"
              onClick={() => {
                setActiveTab('beranda');
                setSelectedTenantId(null);
              }}
              aria-label="Kembali ke beranda"
              className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <h1 className="text-base font-bold truncate">{pageTitleMap[activeTab]}</h1>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowClosuresModal(true);
            setUnreadAlerts(0);
          }}
          aria-label="Buka notifikasi penutupan jalan"
          className="relative w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0 cursor-pointer"
        >
          <Bell className="w-5 h-5" />
          {unreadAlerts > 0 && (
            <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-amber-400 text-[#0E5A36] text-[10px] font-extrabold flex items-center justify-center">
              {unreadAlerts}
            </span>
          )}
        </button>
        </div>
      </header>

      {/* Main Responsive Content Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6">
        {activeTab === 'beranda' && (
          <div className="space-y-5">
            {/* Hero + Live Status Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              {/* Hero Card matching reference Emerald Top Card + Banner Illustration */}
              <div className="lg:col-span-7 bg-[#0E5A36] text-white rounded-3xl overflow-hidden shadow-sm flex flex-col justify-between">
                <div className="p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-medium text-emerald-200 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{CFD_EVENT_INFO.dateLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums font-semibold text-amber-300">
                          {formattedClock}
                        </span>
                      </p>
                      <h2 className="text-2xl sm:text-3xl font-extrabold mt-1 tracking-tight text-balance">
                        Car Free Day Arjawinangun
                      </h2>
                      <p className="text-xs sm:text-sm text-emerald-100 mt-1.5 flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-amber-300 shrink-0" />
                        <span>{CFD_EVENT_INFO.corridor}</span>
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveTab('galeri')}
                      className="hidden sm:flex px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      Bagikan Momen
                    </button>
                  </div>

                  {/* Quick Live Stats Strip */}
                  <div className="mt-4 pt-4 border-t border-white/15 grid grid-cols-3 gap-3 text-xs">
                    <div>
                      <div className="text-emerald-200">Jadwal CFD</div>
                      <div className="font-mono tabular-nums font-bold text-sm mt-0.5">
                        {CFD_EVENT_INFO.timeWindow}
                      </div>
                    </div>
                    <div>
                      <div className="text-emerald-200">Parkir Tersedia</div>
                      <div className="font-mono tabular-nums font-bold text-sm mt-0.5 text-amber-300">
                        {totalParkingAvailable} slot
                      </div>
                    </div>
                    <div>
                      <div className="text-emerald-200">Kualitas Udara</div>
                      <div className="font-mono tabular-nums font-bold text-sm mt-0.5">
                        AQI {CFD_EVENT_INFO.airQualityIndex} (Segar)
                      </div>
                    </div>
                  </div>
                </div>

                {/* Illustrated Jl. Raya Arjawinangun Scene */}
                <div className="h-44 sm:h-52 w-full bg-[#DCEEE2]">
                  <CfdHeroBannerSvg className="w-full h-full object-cover" />
                </div>
              </div>

              {/* Right Column on Desktop: Road Closure Alert + 6-Tile Menu */}
              <div className="lg:col-span-5 flex flex-col gap-4 justify-between">
                {/* Road Closure Notification Card */}
                <div className="bg-white rounded-2xl border border-emerald-950/10 p-4 shadow-xs">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                        <AlertTriangle className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-red-700">
                          Penutupan Jalan Aktif · 05.30 - 10.30 WIB
                        </div>
                        <p className="text-xs text-slate-600 mt-0.5 leading-snug">
                          Jl. Raya Arjawinangun & Simpang Pasar bebas kendaraan bermotor. Gunakan Jl. Sultan Agung untuk akses parkir.
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab('peta')}
                      className="flex-1 min-w-[140px] h-10 px-3 rounded-xl bg-[#0E5A36] hover:bg-[#0B472B] text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <ParkingCircle className="w-4 h-4" />
                      Cari Parkir Terdekat
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowClosuresModal(true);
                        setUnreadAlerts(0);
                      }}
                      className="h-10 px-3.5 rounded-xl bg-[#F4F8F5] hover:bg-emerald-100 text-emerald-950 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      Detail Penutupan
                    </button>
                  </div>
                </div>

                {/* 6-Tile Quick Feature Grid matching reference image */}
                <div className="bg-white rounded-2xl border border-emerald-950/10 p-4 shadow-xs">
                  <div className="grid grid-cols-3 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setShowClosuresModal(true);
                        setUnreadAlerts(0);
                      }}
                      className="flex flex-col items-center justify-center gap-2 p-3 rounded-2xl bg-[#FAFDFB] hover:bg-emerald-50 border border-emerald-950/8 transition-colors cursor-pointer"
                    >
                      <div className="w-11 h-11 rounded-xl bg-emerald-100 text-[#0E5A36] flex items-center justify-center">
                        <Megaphone className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-semibold text-emerald-950 text-center leading-tight">
                        Info CFD
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab('peta')}
                      className="flex flex-col items-center justify-center gap-2 p-3 rounded-2xl bg-[#FAFDFB] hover:bg-emerald-50 border border-emerald-950/8 transition-colors cursor-pointer"
                    >
                      <div className="w-11 h-11 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center">
                        <MapPin className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-semibold text-emerald-950 text-center leading-tight">
                        Peta Lokasi
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab('agenda')}
                      className="flex flex-col items-center justify-center gap-2 p-3 rounded-2xl bg-[#FAFDFB] hover:bg-emerald-50 border border-emerald-950/8 transition-colors cursor-pointer"
                    >
                      <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                        <Calendar className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-semibold text-emerald-950 text-center leading-tight">
                        Agenda Kegiatan
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedTenantId(null);
                        setActiveTab('umkm');
                      }}
                      className="flex flex-col items-center justify-center gap-2 p-3 rounded-2xl bg-[#FAFDFB] hover:bg-emerald-50 border border-emerald-950/8 transition-colors cursor-pointer"
                    >
                      <div className="w-11 h-11 rounded-xl bg-orange-100 text-orange-700 flex items-center justify-center">
                        <Store className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-semibold text-emerald-950 text-center leading-tight">
                        UMKM CFD
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab('tips')}
                      className="flex flex-col items-center justify-center gap-2 p-3 rounded-2xl bg-[#FAFDFB] hover:bg-emerald-50 border border-emerald-950/8 transition-colors cursor-pointer"
                    >
                      <div className="w-11 h-11 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center">
                        <Users className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-semibold text-emerald-950 text-center leading-tight">
                        Komunitas
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab('galeri')}
                      className="flex flex-col items-center justify-center gap-2 p-3 rounded-2xl bg-[#FAFDFB] hover:bg-emerald-50 border border-emerald-950/8 transition-colors cursor-pointer"
                    >
                      <div className="w-11 h-11 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
                        <ImageIcon className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-semibold text-emerald-950 text-center leading-tight">
                        Galeri
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Row: Promo Banner ("Ayo Hidup Sehat di Car Free Day!") + Live Agenda Preview */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-7 relative rounded-3xl overflow-hidden border border-emerald-950/10 bg-[#CBEAD6] shadow-xs min-h-[190px] flex flex-col justify-between">
                <CfdHealthyBannerIllustration className="w-full h-full object-cover absolute inset-0" />
                <div className="relative z-10 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="max-w-xs">
                    <h3 className="text-xl sm:text-2xl font-extrabold text-[#0E5A36] leading-tight">
                      Ayo Hidup Sehat di Car Free Day!
                    </h3>
                    <p className="text-xs text-emerald-950/80 mt-1.5">
                      Ikuti senam pagi, cek kesehatan gratis Puskesmas Arjawinangun, dan bagikan momenmu.
                    </p>
                  </div>
                  <div className="flex sm:flex-col gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setActiveTab('tips')}
                      className="px-3.5 py-2 rounded-xl bg-white/90 hover:bg-white text-[#0E5A36] text-xs font-bold shadow-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Tips Sehat
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('galeri')}
                      className="px-3.5 py-2 rounded-xl bg-[#0E5A36] hover:bg-[#0B472B] text-white text-xs font-bold shadow-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      Bagikan Momen
                    </button>
                  </div>
                </div>
              </div>

              {/* Real-Time Agenda Snapshot */}
              <div className="lg:col-span-5 bg-white rounded-3xl border border-emerald-950/10 p-5 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#0E5A36]">
                      Sedang Berlangsung · {formattedClock}
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveTab('agenda')}
                      className="text-xs font-semibold text-[#0E5A36] hover:underline flex items-center gap-0.5 cursor-pointer"
                    >
                      Semua Agenda
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <h3 className="text-lg font-bold text-emerald-950 mt-2">
                    {currentLiveEvent.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#0E5A36]" />
                    <span>{currentLiveEvent.location}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {currentLiveEvent.startTime.replace(':', '.')} -{' '}
                      {currentLiveEvent.endTime.replace(':', '.')} WIB
                    </span>
                  </p>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                    {currentLiveEvent.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-emerald-950/8 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleLocateOnMap(currentLiveEvent.mapPinId)}
                    className="px-3.5 py-2 rounded-xl bg-[#F4F8F5] hover:bg-emerald-100 text-[#0E5A36] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    Lokasi Acara di Peta
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('scan')}
                    className="px-3.5 py-2 rounded-xl bg-[#0E5A36] hover:bg-[#0B472B] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    Check-In QR
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'peta' && (
          <InteractiveCfdMap
            roadClosures={INITIAL_ROAD_CLOSURES}
            isCfdActive={isCfdActive}
            selectedPinId={selectedPinId}
            onSelectPin={setSelectedPinId}
            onOpenTenant={handleOpenTenant}
            onOpenEvent={handleOpenEvent}
            onOpenClosuresModal={() => {
              setShowClosuresModal(true);
              setUnreadAlerts(0);
            }}
          />
        )}

        {activeTab === 'agenda' && (
          <AgendaSchedule
            currentMinutes={currentMinutes}
            timeMode={timeMode}
            onChangeTimeMode={setTimeMode}
            bookmarkedIds={bookmarkedEventIds}
            onToggleBookmark={handleToggleBookmark}
            onLocateOnMap={handleLocateOnMap}
            highlightedEventId={highlightedEventId}
          />
        )}

        {activeTab === 'umkm' && (
          <UmkmDirectory
            selectedTenantId={selectedTenantId}
            onSelectTenant={setSelectedTenantId}
            onLocateOnMap={handleLocateOnMap}
          />
        )}

        {activeTab === 'galeri' && (
          <SocialGallery
            moments={moments}
            authorName={profile.name}
            onAddMoment={(m) => setMoments((prev) => [m, ...prev])}
            onToggleLike={handleToggleLike}
            onNotifyToast={(t, msg) => pushToast(t, msg, 'info')}
          />
        )}

        {activeTab === 'tips' && <HealthyTipsView />}

        {activeTab === 'scan' && (
          <QrScanView checkIns={checkIns} onCheckIn={handleCheckIn} />
        )}

        {activeTab === 'profil' && (
          <ProfileView
            profile={profile}
            onUpdateProfile={setProfile}
            bookmarkedCount={bookmarkedEventIds.length}
            checkInCount={checkIns.length}
            onOpenNotifications={() => {
              setShowClosuresModal(true);
              setUnreadAlerts(0);
            }}
            onOpenScan={() => setActiveTab('scan')}
            onOpenAgenda={() => setActiveTab('agenda')}
            onOpenTips={() => setActiveTab('tips')}
            onOpenWelcome={() => setShowWelcomeModal(true)}
          />
        )}
      </main>

      {/* Mobile Fixed 5-Tab Bottom Navigation Bar with safe-area bottom inset */}
      <nav
        aria-label="Navigasi utama"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-emerald-950/10 pb-safe"
      >
        <div className="h-16 px-2 grid grid-cols-5 items-center">
        {(
          [
            { id: 'beranda', label: 'Beranda', icon: Home },
            { id: 'agenda', label: 'Agenda', icon: Calendar },
            { id: 'scan', label: 'Scan', icon: QrCode },
            { id: 'umkm', label: 'UMKM', icon: Store },
            { id: 'profil', label: 'Profil', icon: User },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                if (item.id !== 'umkm') setSelectedTenantId(null);
              }}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer ${
                active ? 'text-[#0E5A36] font-bold' : 'text-slate-500 font-medium'
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={active ? 2.4 : 1.9} />
              <span className="text-[10px] tracking-tight">{item.label}</span>
            </button>
          );
        })}
        </div>
      </nav>

      <OfflineIndicator />

      {/* Road Closure Notification Modal */}
      {showClosuresModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowClosuresModal(false)}
        >
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-2xl">
            <RoadClosurePanel
              closures={INITIAL_ROAD_CLOSURES}
              notifyEnabled={notifSettings.notifyEnabled}
              remind30Min={notifSettings.remind30Min}
              detourAlert={notifSettings.detourAlert}
              onToggleSetting={(key) =>
                setNotifSettings((prev) => ({ ...prev, [key]: !prev[key] }))
              }
              onTriggerTestNotification={handleTriggerRoadClosureNotification}
              onViewOnMap={() => {
                setShowClosuresModal(false);
                setActiveTab('peta');
              }}
              onClose={() => setShowClosuresModal(false)}
              isModal
            />
          </div>
        </div>
      )}

      {/* Welcome / Sampul Screen Modal (matches Screen 1 in reference) */}
      {showWelcomeModal && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowWelcomeModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#F4F8F5] rounded-3xl max-w-sm w-full overflow-hidden shadow-2xl border border-emerald-950/15"
          >
            <div className="h-48 w-full relative">
              <CfdHeroBannerSvg className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => setShowWelcomeModal(false)}
                aria-label="Tutup sampul"
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 text-emerald-950 flex items-center justify-center shadow-xs cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 text-center">
              <div className="text-2xl font-extrabold text-[#0E5A36] tracking-tight">
                CAR FREE DAY
              </div>
              <div className="text-xs font-bold tracking-widest text-emerald-950 mt-0.5">
                ARJAWINANGUN
              </div>
              <p className="text-sm font-semibold text-emerald-900 mt-3">
                Sehat Bersama Kota Lebih Berseri
              </p>

              <div className="mt-5 space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setShowWelcomeModal(false);
                    setActiveTab('beranda');
                  }}
                  className="w-full h-11 rounded-xl bg-[#0E5A36] hover:bg-[#0B472B] text-white text-sm font-semibold cursor-pointer"
                >
                  Mulai
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowWelcomeModal(false);
                    setActiveTab('profil');
                  }}
                  className="w-full h-11 rounded-xl bg-white hover:bg-emerald-50 text-[#0E5A36] border border-[#0E5A36]/25 text-sm font-semibold cursor-pointer"
                >
                  Masuk sebagai {profile.name}
                </button>
              </div>

              <p className="text-[11px] text-slate-500 mt-4 leading-relaxed">
                Bersama Wujudkan Arjawinangun yang Sehat, Hijau dan Ramah Lingkungan
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
