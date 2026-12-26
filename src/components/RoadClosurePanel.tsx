import React from 'react';
import {
  AlertTriangle,
  BellRing,
  CheckCircle2,
  Clock,
  MapPin,
  ShieldAlert,
  X,
  Navigation,
} from 'lucide-react';
import { RoadClosure } from '../data/cfdData';

interface RoadClosurePanelProps {
  closures: RoadClosure[];
  notifyEnabled: boolean;
  remind30Min: boolean;
  detourAlert: boolean;
  onToggleSetting: (key: 'notifyEnabled' | 'remind30Min' | 'detourAlert') => void;
  onTriggerTestNotification: () => void;
  onViewOnMap: () => void;
  onClose?: () => void;
  isModal?: boolean;
}

export default function RoadClosurePanel({
  closures,
  notifyEnabled,
  remind30Min,
  detourAlert,
  onToggleSetting,
  onTriggerTestNotification,
  onViewOnMap,
  onClose,
  isModal = false,
}: RoadClosurePanelProps) {
  return (
    <div
      className={
        isModal
          ? 'bg-white rounded-3xl max-w-2xl w-full max-h-[88vh] overflow-y-auto shadow-2xl border border-emerald-950/10'
          : 'space-y-4'
      }
    >
      {/* Header */}
      <div className="bg-[#0E5A36] text-white p-4 sm:p-5 flex items-start justify-between gap-3 rounded-t-2xl sm:rounded-t-3xl">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-200">
            <ShieldAlert className="w-4 h-4" />
            <span>Info Lalu Lintas & Penutupan Jalan</span>
          </div>
          <h2 className="text-lg font-bold mt-0.5">
            Notifikasi Penutupan Jalan CFD
          </h2>
          <p className="text-xs text-emerald-100/90 mt-1">
            Pembaruan status penutupan ruas jalan & jalur alternatif sekitar Jl. Raya Arjawinangun.
          </p>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel notifikasi"
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="p-4 sm:p-5 space-y-5">
        {/* Notification Subscription Preferences */}
        <div className="bg-[#F4F8F5] rounded-2xl p-4 border border-emerald-950/10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
            <div>
              <h3 className="text-sm font-bold text-emerald-950">
                Pengaturan Notifikasi Pengunjung
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Dapatkan peringatan otomatis saat jalan ditutup atau dibuka kembali.
              </p>
            </div>
            <button
              type="button"
              onClick={onTriggerTestNotification}
              className="px-3.5 py-2 rounded-xl bg-[#0E5A36] hover:bg-[#0B472B] text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BellRing className="w-3.5 h-3.5" />
              Uji Notifikasi Live
            </button>
          </div>

          <div className="divide-y divide-emerald-950/8">
            <label className="py-2.5 flex items-center justify-between gap-3 cursor-pointer">
              <div>
                <div className="text-xs font-semibold text-emerald-950">
                  Peringatan Penutupan Jalan Real-Time
                </div>
                <div className="text-[11px] text-slate-500">
                  Aktifkan notifikasi langsung saat barikade CFD dipasang (05.30 WIB)
                </div>
              </div>
              <input
                type="checkbox"
                checked={notifyEnabled}
                onChange={() => onToggleSetting('notifyEnabled')}
                className="w-5 h-5 accent-[#0E5A36] rounded cursor-pointer"
              />
            </label>

            <label className="py-2.5 flex items-center justify-between gap-3 cursor-pointer">
              <div>
                <div className="text-xs font-semibold text-emerald-950">
                  Pengingat 30 Menit Sebelum Penutupan
                </div>
                <div className="text-[11px] text-slate-500">
                  Kirim pengingat pukul 05.00 WIB sebelum rekayasa lalu lintas dimulai
                </div>
              </div>
              <input
                type="checkbox"
                checked={remind30Min}
                onChange={() => onToggleSetting('remind30Min')}
                className="w-5 h-5 accent-[#0E5A36] rounded cursor-pointer"
              />
            </label>

            <label className="py-2.5 flex items-center justify-between gap-3 cursor-pointer">
              <div>
                <div className="text-xs font-semibold text-emerald-950">
                  Info Jalur Alternatif & Pembukaan Kembali
                </div>
                <div className="text-[11px] text-slate-500">
                  Beritahu saat jalan kembali normal pukul 10.30 WIB
                </div>
              </div>
              <input
                type="checkbox"
                checked={detourAlert}
                onChange={() => onToggleSetting('detourAlert')}
                className="w-5 h-5 accent-[#0E5A36] rounded cursor-pointer"
              />
            </label>
          </div>
        </div>

        {/* Road Closure Cards */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-emerald-950">
              Status Ruas Jalan Hari Ini
            </h3>
            <button
              type="button"
              onClick={onViewOnMap}
              className="text-xs font-semibold text-[#0E5A36] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Navigation className="w-3.5 h-3.5" />
              Pantau di Peta
            </button>
          </div>

          {closures.map((item) => {
            const isClosed = item.status === 'Ditutup Total';
            const isLimited = item.status === 'Akses Terbatas';

            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-emerald-950/10 p-3.5 shadow-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-bold">
                      {isClosed ? (
                        <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                      ) : isLimited ? (
                        <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      )}
                      <span
                        className={
                          isClosed
                            ? 'text-red-700'
                            : isLimited
                            ? 'text-amber-700'
                            : 'text-emerald-700'
                        }
                      >
                        {item.status}
                      </span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span className="font-mono tabular-nums text-slate-600 font-medium">
                        {item.startTime.replace(':', '.')} - {item.endTime.replace(':', '.')} WIB
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-emerald-950 mt-1">
                      {item.roadName}
                    </h4>
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      {item.segment}
                    </p>
                  </div>
                  <span className="text-[11px] text-slate-400 whitespace-nowrap shrink-0">
                    {item.updatedMinutesAgo} mnt lalu
                  </span>
                </div>

                <div className="mt-2.5 pt-2.5 border-t border-emerald-950/8 text-xs space-y-1">
                  <p className="text-slate-600">
                    <strong className="text-emerald-950">Keterangan:</strong> {item.reason}
                  </p>
                  <p className="text-emerald-800">
                    <strong>Rute Alternatif:</strong> {item.detour}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
