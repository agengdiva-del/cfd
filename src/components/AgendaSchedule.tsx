import React, { useMemo, useState } from 'react';
import {
  Bell,
  BellRing,
  Clock,
  MapPin,
  Users,
  Check,
  Navigation,
} from 'lucide-react';
import { AGENDA_EVENTS, AgendaEvent } from '../data/cfdData';
import { ItemArtworkSvg } from './Illustrations';

interface AgendaScheduleProps {
  currentMinutes: number; // minutes from 00:00 (e.g., 7*60 + 25 = 445)
  timeMode: 'live' | 'sim-0630' | 'sim-0725' | 'sim-0820' | 'sim-0940';
  onChangeTimeMode: (mode: 'live' | 'sim-0630' | 'sim-0725' | 'sim-0820' | 'sim-0940') => void;
  bookmarkedIds: string[];
  onToggleBookmark: (eventId: string) => void;
  onLocateOnMap: (mapPinId: string) => void;
  highlightedEventId?: string | null;
}

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

function formatClock(totalMins: number): string {
  const h = Math.floor(totalMins / 60)
    .toString()
    .padStart(2, '0');
  const m = (totalMins % 60).toString().padStart(2, '0');
  return `${h}.${m} WIB`;
}

export default function AgendaSchedule({
  currentMinutes,
  timeMode,
  onChangeTimeMode,
  bookmarkedIds,
  onToggleBookmark,
  onLocateOnMap,
  highlightedEventId,
}: AgendaScheduleProps) {
  const [category, setCategory] = useState<'Semua' | AgendaEvent['category']>('Semua');
  const [expandedId, setExpandedId] = useState<string | null>(highlightedEventId || null);

  const filteredEvents = useMemo(() => {
    if (category === 'Semua') return AGENDA_EVENTS;
    return AGENDA_EVENTS.filter((e) => e.category === category);
  }, [category]);

  const getEventStatus = (ev: AgendaEvent) => {
    const start = toMinutes(ev.startTime);
    const end = toMinutes(ev.endTime);
    if (currentMinutes >= start && currentMinutes < end) {
      const progress = Math.min(100, Math.round(((currentMinutes - start) / (end - start)) * 100));
      return { state: 'live' as const, label: 'Sedang Berlangsung', progress };
    }
    if (currentMinutes < start) {
      const diff = start - currentMinutes;
      return {
        state: 'upcoming' as const,
        label: diff <= 60 ? `Mulai ${diff} menit lagi` : 'Akan Datang',
        progress: 0,
      };
    }
    return { state: 'done' as const, label: 'Selesai', progress: 100 };
  };

  return (
    <div className="space-y-4">
      {/* Real-Time Clock & Simulation Control */}
      <div className="bg-white rounded-2xl border border-emerald-950/10 p-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0E5A36]">
              <Clock className="w-3.5 h-3.5" />
              <span>Pemantauan Jadwal Real-Time</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{formatClock(currentMinutes)}</span>
            </div>
            <h2 className="text-lg font-bold text-emerald-950 mt-0.5">
              Agenda Kegiatan CFD Arjawinangun
            </h2>
          </div>

          {/* Interactive time presets so visitors can preview live transitions anytime */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {[
              { id: 'sim-0725', label: '07.25 WIB' },
              { id: 'sim-0820', label: '08.20 WIB' },
              { id: 'sim-0940', label: '09.40 WIB' },
              { id: 'live', label: 'Jam Sekarang' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  onChangeTimeMode(
                    item.id as 'live' | 'sim-0630' | 'sim-0725' | 'sim-0820' | 'sim-0940'
                  )
                }
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  timeMode === item.id
                    ? 'bg-[#0E5A36] text-white'
                    : 'bg-[#F4F8F5] text-emerald-900/80 hover:bg-emerald-100'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Filter Tabs (matching reference image: Semua, Olahraga, Seni & Budaya, Komunitas) */}
        <div className="mt-4 flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {(['Semua', 'Olahraga', 'Seni & Budaya', 'Komunitas'] as const).map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#0E5A36] text-white'
                    : 'bg-[#F4F8F5] text-emerald-950/75 hover:bg-emerald-100/80'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Events List */}
      <div className="space-y-3">
        {filteredEvents.map((ev) => {
          const status = getEventStatus(ev);
          const isBookmarked = bookmarkedIds.includes(ev.id);
          const isExpanded = expandedId === ev.id;

          return (
            <div
              key={ev.id}
              className={`bg-white rounded-2xl border transition-colors p-3.5 sm:p-4 shadow-xs ${
                status.state === 'live'
                  ? 'border-emerald-600/40 bg-emerald-50/20'
                  : 'border-emerald-950/10'
              }`}
            >
              <div className="flex items-start gap-3.5">
                {/* Artwork Thumbnail */}
                <button
                  type="button"
                  onClick={() => setExpandedId(isExpanded ? null : ev.id)}
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden shrink-0 border border-emerald-950/10 cursor-pointer"
                >
                  <ItemArtworkSvg type={ev.illustrationKey} />
                </button>

                {/* Event Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                      <span className="font-mono tabular-nums font-bold text-[#0E5A36]">
                        {ev.startTime.replace(':', '.')} - {ev.endTime.replace(':', '.')} WIB
                      </span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span
                        className={`font-semibold ${
                          status.state === 'live'
                            ? 'text-emerald-700'
                            : status.state === 'upcoming'
                            ? 'text-amber-700'
                            : 'text-slate-400'
                        }`}
                      >
                        {status.label}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleBookmark(ev.id)}
                      aria-label={isBookmarked ? 'Hapus pengingat' : 'Ingatkan saya'}
                      className={`min-h-[36px] px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer ${
                        isBookmarked
                          ? 'bg-emerald-100 text-[#0E5A36]'
                          : 'bg-[#F4F8F5] text-slate-600 hover:bg-emerald-50'
                      }`}
                    >
                      {isBookmarked ? (
                        <>
                          <BellRing className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Diingatkan</span>
                        </>
                      ) : (
                        <>
                          <Bell className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Ingatkan</span>
                        </>
                      )}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : ev.id)}
                    className="text-left w-full cursor-pointer"
                  >
                    <h3 className="text-base font-bold text-emerald-950 mt-1 leading-snug">
                      {ev.title}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#0E5A36]" />
                        {ev.location}
                      </span>
                      <span className="flex items-center gap-1 font-mono tabular-nums">
                        <Users className="w-3.5 h-3.5 text-slate-400" />
                        {ev.participantsCount} peserta
                      </span>
                    </div>
                  </button>

                  {/* Live progress bar when active */}
                  {status.state === 'live' && (
                    <div className="mt-2.5">
                      <div className="w-full h-1.5 bg-emerald-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#0E5A36] rounded-full transition-all"
                          style={{ width: `${status.progress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Expandable Description & Map Action */}
                  {isExpanded && (
                    <div className="mt-3 pt-3 border-t border-emerald-950/8 space-y-2.5">
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {ev.description}
                      </p>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="text-slate-500">
                          Penyelenggara: <strong className="text-emerald-950">{ev.organizer}</strong>
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onToggleBookmark(ev.id)}
                            className="px-3 py-1.5 rounded-lg border border-emerald-950/15 text-emerald-950 font-semibold flex items-center gap-1.5 hover:bg-[#F4F8F5] cursor-pointer"
                          >
                            {isBookmarked ? <Check className="w-3.5 h-3.5" /> : <Bell className="w-3.5 h-3.5" />}
                            {isBookmarked ? 'Pengingat Aktif' : 'Aktifkan Pengingat'}
                          </button>
                          <button
                            type="button"
                            onClick={() => onLocateOnMap(ev.mapPinId)}
                            className="px-3 py-1.5 rounded-lg bg-[#0E5A36] text-white font-semibold flex items-center gap-1.5 hover:bg-[#0B472B] cursor-pointer"
                          >
                            <Navigation className="w-3.5 h-3.5" />
                            Lihat di Peta
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
