import React, { useState } from 'react';
import {
  Activity,
  Apple,
  Leaf,
  Trash2,
  Users,
  User,
  ChevronRight,
  Bell,
  Ticket,
  History,
  Settings,
  Info,
  LogOut,
  Edit3,
  QrCode,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { HEALTHY_TIPS } from '../data/cfdData';
import { PWAInstallButton } from './MobileHelpers';

export function HealthyTipsView() {
  const renderIcon = (name: string) => {
    switch (name) {
      case 'activity':
        return <Activity className="w-6 h-6 text-[#0E5A36]" />;
      case 'apple':
        return <Apple className="w-6 h-6 text-[#0E5A36]" />;
      case 'leaf':
        return <Leaf className="w-6 h-6 text-[#0E5A36]" />;
      case 'trash':
        return <Trash2 className="w-6 h-6 text-[#0E5A36]" />;
      default:
        return <Users className="w-6 h-6 text-[#0E5A36]" />;
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-3">
      <div className="bg-white rounded-2xl border border-emerald-950/10 p-4 shadow-xs">
        <h2 className="text-lg font-bold text-emerald-950">Tips Hidup Sehat</h2>
        <p className="text-xs text-slate-600 mt-0.5">
          Panduan praktis menjaga kebugaran dan kelestarian lingkungan selama Car Free Day.
        </p>
      </div>

      <div className="space-y-2.5">
        {HEALTHY_TIPS.map((tip) => (
          <div
            key={tip.id}
            className="bg-white rounded-2xl border border-emerald-950/10 p-4 shadow-xs flex items-center gap-4"
          >
            <div className="w-12 h-12 rounded-xl bg-[#E6F4EC] flex items-center justify-center shrink-0">
              {renderIcon(tip.iconName)}
            </div>
            <div>
              <h3 className="text-sm font-bold text-emerald-950">{tip.title}</h3>
              <p className="text-xs text-slate-600 mt-0.5">{tip.subtitle}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-[#E6F4EC] rounded-2xl p-5 text-center border border-emerald-900/10">
        <p className="text-sm font-semibold italic text-[#0E5A36]">
          “Langkah kecil hari ini, untuk Arjawinangun yang lebih baik.”
        </p>
      </div>
    </div>
  );
}

interface QrScanViewProps {
  checkIns: string[];
  onCheckIn: (checkpoint: string) => void;
}

const CHECKPOINTS = [
  { id: 'cp-utara', label: 'Gerbang Utara CFD', desc: 'Scan kedatangan pagi & kupon senam' },
  { id: 'cp-panggung', label: 'Panggung Utama Pasar', desc: 'Verifikasi kupon undian Doorprize' },
  { id: 'cp-alun', label: 'Alun-Alun Arjawinangun', desc: 'Check-in Fun Walk & Fun Bike 2,4 km' },
];

export function QrScanView({ checkIns, onCheckIn }: QrScanViewProps) {
  return (
    <div className="max-w-xl mx-auto space-y-4">
      <div className="bg-white rounded-2xl border border-emerald-950/10 p-5 shadow-xs text-center">
        <div className="w-16 h-16 rounded-2xl bg-[#E6F4EC] text-[#0E5A36] flex items-center justify-center mx-auto">
          <QrCode className="w-8 h-8" />
        </div>
        <h2 className="text-lg font-bold text-emerald-950 mt-3">
          Check-In QR & Kupon Doorprize
        </h2>
        <p className="text-xs text-slate-600 mt-1 max-w-sm mx-auto">
          Tunjukkan kode QR peserta ini kepada petugas di titik kegiatan atau lakukan check-in mandiri untuk mengikuti undian Doorprize pukul 09.30 WIB.
        </p>

        {/* Crisp deterministic SVG QR Card */}
        <div className="mt-4 inline-block p-4 bg-white rounded-2xl border border-emerald-950/15 shadow-xs">
          <svg viewBox="0 0 120 120" className="w-36 h-36 mx-auto" aria-label="Kode QR Peserta CFD">
            <rect width="120" height="120" fill="#FFFFFF" />
            <rect x="8" y="8" width="32" height="32" rx="4" stroke="#0E5A36" strokeWidth="6" fill="none" />
            <rect x="18" y="18" width="12" height="12" fill="#0E5A36" />
            <rect x="80" y="8" width="32" height="32" rx="4" stroke="#0E5A36" strokeWidth="6" fill="none" />
            <rect x="90" y="18" width="12" height="12" fill="#0E5A36" />
            <rect x="8" y="80" width="32" height="32" rx="4" stroke="#0E5A36" strokeWidth="6" fill="none" />
            <rect x="18" y="90" width="12" height="12" fill="#0E5A36" />
            <g fill="#0E5A36">
              <rect x="48" y="12" width="8" height="8" />
              <rect x="64" y="12" width="8" height="8" />
              <rect x="56" y="24" width="12" height="8" />
              <rect x="12" y="48" width="8" height="12" />
              <rect x="28" y="52" width="16" height="8" />
              <rect x="52" y="48" width="16" height="16" rx="2" />
              <rect x="76" y="52" width="12" height="8" />
              <rect x="96" y="48" width="12" height="12" />
              <rect x="52" y="76" width="12" height="8" />
              <rect x="72" y="76" width="16" height="8" />
              <rect x="96" y="76" width="12" height="16" />
              <rect x="48" y="96" width="16" height="12" />
              <rect x="76" y="96" width="12" height="12" />
              <rect x="96" y="100" width="12" height="8" />
            </g>
          </svg>
          <div className="mt-2 font-mono text-xs font-bold text-[#0E5A36]">
            CFD-ARJ-2026-0842
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-emerald-950/10 p-4 shadow-xs space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-emerald-950">Pos Check-In Lokasi</h3>
          <span className="text-xs font-mono font-semibold text-[#0E5A36]">
            {checkIns.length} / {CHECKPOINTS.length} tercapai
          </span>
        </div>

        {CHECKPOINTS.map((cp) => {
          const done = checkIns.includes(cp.id);
          return (
            <div
              key={cp.id}
              className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#F4F8F5] border border-emerald-950/8"
            >
              <div>
                <div className="text-sm font-bold text-emerald-950">{cp.label}</div>
                <div className="text-xs text-slate-600">{cp.desc}</div>
              </div>
              <button
                type="button"
                onClick={() => onCheckIn(cp.id)}
                disabled={done}
                className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                  done
                    ? 'bg-emerald-100 text-emerald-800 cursor-default'
                    : 'bg-[#0E5A36] hover:bg-[#0B472B] text-white'
                }`}
              >
                {done ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Tercatat
                  </>
                ) : (
                  'Check-In'
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface ProfileViewProps {
  profile: { name: string; city: string; role: string };
  onUpdateProfile: (profile: { name: string; city: string; role: string }) => void;
  bookmarkedCount: number;
  checkInCount: number;
  onOpenNotifications: () => void;
  onOpenScan: () => void;
  onOpenAgenda: () => void;
  onOpenTips: () => void;
  onOpenWelcome: () => void;
}

export function ProfileView({
  profile,
  onUpdateProfile,
  bookmarkedCount,
  checkInCount,
  onOpenNotifications,
  onOpenScan,
  onOpenAgenda,
  onOpenTips,
  onOpenWelcome,
}: ProfileViewProps) {
  const [editing, setEditing] = useState(false);
  const [nameInput, setNameInput] = useState(profile.name);
  const [cityInput, setCityInput] = useState(profile.city);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    onUpdateProfile({
      ...profile,
      name: nameInput.trim(),
      city: cityInput.trim() || 'Warga Arjawinangun',
    });
    setEditing(false);
  };

  return (
    <div className="max-w-xl mx-auto space-y-4">
      {/* User Identity Card */}
      <div className="bg-white rounded-2xl border border-emerald-950/10 p-6 shadow-xs text-center">
        <div className="w-20 h-20 rounded-full bg-slate-100 border-4 border-[#E6F4EC] mx-auto flex items-center justify-center text-slate-400">
          <User className="w-10 h-10" />
        </div>

        {editing ? (
          <form onSubmit={handleSave} className="mt-4 space-y-2.5 max-w-xs mx-auto text-left">
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Nama lengkap"
              className="w-full h-10 px-3 rounded-xl bg-[#F4F8F5] border border-emerald-950/15 text-sm font-medium"
            />
            <input
              type="text"
              value={cityInput}
              onChange={(e) => setCityInput(e.target.value)}
              placeholder="Domisili / Komunitas"
              className="w-full h-10 px-3 rounded-xl bg-[#F4F8F5] border border-emerald-950/15 text-sm font-medium"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 h-9 rounded-xl bg-[#0E5A36] text-white text-xs font-semibold cursor-pointer"
              >
                Simpan
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="flex-1 h-9 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer"
              >
                Batal
              </button>
            </div>
          </form>
        ) : (
          <>
            <h2 className="text-lg font-bold text-emerald-950 mt-3">{profile.name}</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {profile.city} · <span className="text-[#0E5A36] font-semibold">{profile.role}</span>
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3 max-w-xs mx-auto">
              <div className="bg-[#F4F8F5] rounded-xl py-2 px-3">
                <div className="text-base font-bold font-mono tabular-nums text-[#0E5A36]">
                  {bookmarkedCount}
                </div>
                <div className="text-[11px] text-slate-600">Agenda Diingatkan</div>
              </div>
              <div className="bg-[#F4F8F5] rounded-xl py-2 px-3">
                <div className="text-base font-bold font-mono tabular-nums text-[#0E5A36]">
                  {checkInCount}
                </div>
                <div className="text-[11px] text-slate-600">Check-In Lokasi</div>
              </div>
            </div>
          </>
        )}
        <div className="mt-4 max-w-xs mx-auto empty:hidden">
          <PWAInstallButton />
        </div>
      </div>

      {/* Menu List matching reference Profil Saya */}
      <div className="bg-white rounded-2xl border border-emerald-950/10 overflow-hidden shadow-xs divide-y divide-emerald-950/8">
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-[#FAFDFB] cursor-pointer"
        >
          <span className="flex items-center gap-3 text-sm font-semibold text-emerald-950">
            <Edit3 className="w-4 h-4 text-[#0E5A36]" />
            Edit Profil
          </span>
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </button>

        <button
          type="button"
          onClick={onOpenAgenda}
          className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-[#FAFDFB] cursor-pointer"
        >
          <span className="flex items-center gap-3 text-sm font-semibold text-emerald-950">
            <History className="w-4 h-4 text-[#0E5A36]" />
            Riwayat & Pengingat Kegiatan
          </span>
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </button>

        <button
          type="button"
          onClick={onOpenScan}
          className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-[#FAFDFB] cursor-pointer"
        >
          <span className="flex items-center gap-3 text-sm font-semibold text-emerald-950">
            <Ticket className="w-4 h-4 text-[#0E5A36]" />
            Tiket & QR Doorprize Acara
          </span>
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </button>

        <button
          type="button"
          onClick={onOpenNotifications}
          className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-[#FAFDFB] cursor-pointer"
        >
          <span className="flex items-center gap-3 text-sm font-semibold text-emerald-950">
            <Bell className="w-4 h-4 text-[#0E5A36]" />
            Notifikasi Penutupan Jalan
          </span>
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </button>

        <button
          type="button"
          onClick={onOpenTips}
          className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-[#FAFDFB] cursor-pointer"
        >
          <span className="flex items-center gap-3 text-sm font-semibold text-emerald-950">
            <Sparkles className="w-4 h-4 text-[#0E5A36]" />
            Tips Hidup Sehat
          </span>
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </button>

        <button
          type="button"
          onClick={onOpenNotifications}
          className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-[#FAFDFB] cursor-pointer"
        >
          <span className="flex items-center gap-3 text-sm font-semibold text-emerald-950">
            <Settings className="w-4 h-4 text-[#0E5A36]" />
            Pengaturan Peringatan
          </span>
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </button>

        <button
          type="button"
          onClick={onOpenWelcome}
          className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-[#FAFDFB] cursor-pointer"
        >
          <span className="flex items-center gap-3 text-sm font-semibold text-emerald-950">
            <Info className="w-4 h-4 text-[#0E5A36]" />
            Tentang Aplikasi & Sampul CFD
          </span>
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </button>

        <button
          type="button"
          onClick={onOpenWelcome}
          className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-rose-50/50 cursor-pointer"
        >
          <span className="flex items-center gap-3 text-sm font-semibold text-rose-700">
            <LogOut className="w-4 h-4" />
            Keluar / Ganti Akun
          </span>
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </button>
      </div>
    </div>
  );
}
