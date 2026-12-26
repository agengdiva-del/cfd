import React, { useMemo, useState } from 'react';
import {
  Search,
  MapPin,
  Clock,
  Star,
  ArrowLeft,
  Navigation,
  X,
} from 'lucide-react';
import { UMKM_TENANTS, UmkmTenant } from '../data/cfdData';
import { ItemArtworkSvg } from './Illustrations';

interface UmkmDirectoryProps {
  selectedTenantId: string | null;
  onSelectTenant: (id: string | null) => void;
  onLocateOnMap: (mapPinId: string) => void;
}

export default function UmkmDirectory({
  selectedTenantId,
  onSelectTenant,
  onLocateOnMap,
}: UmkmDirectoryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState<'Semua' | UmkmTenant['category']>('Semua');

  const filteredTenants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return UMKM_TENANTS.filter((t) => {
      const catMatch = category === 'Semua' || t.category === category;
      const queryMatch =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.subtitle.toLowerCase().includes(q) ||
        t.block.toLowerCase().includes(q);
      return catMatch && queryMatch;
    });
  }, [category, searchQuery]);

  const activeTenant = useMemo(
    () => UMKM_TENANTS.find((t) => t.id === selectedTenantId) || null,
    [selectedTenantId]
  );

  // Detail Tenant View (matches reference "Detail Tenant" screen)
  if (activeTenant) {
    return (
      <div className="bg-white rounded-2xl border border-emerald-950/10 overflow-hidden shadow-xs max-w-3xl mx-auto">
        <div className="bg-[#0E5A36] text-white px-4 py-3.5 flex items-center gap-3">
          <button
            type="button"
            onClick={() => onSelectTenant(null)}
            aria-label="Kembali ke daftar UMKM"
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h2 className="text-base font-bold">Detail Tenant</h2>
        </div>

        <div className="p-4 sm:p-6 space-y-5">
          {/* Hero Visual */}
          <div className="w-full h-52 sm:h-64 rounded-2xl overflow-hidden border border-emerald-950/10 bg-[#F4F8F5] flex items-center justify-center">
            <ItemArtworkSvg type={activeTenant.illustrationKey} className="w-full h-full object-cover" />
          </div>

          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-xl font-bold text-emerald-950">
                  {activeTenant.name}
                </h3>
                <p className="text-sm text-slate-600 mt-0.5">{activeTenant.subtitle}</p>
              </div>
              <div className="flex items-center gap-1 text-sm font-bold text-amber-600 shrink-0">
                <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                <span className="font-mono tabular-nums">{activeTenant.rating.toFixed(1)}</span>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-slate-600">
              <span className="flex items-center gap-1.5 text-orange-700 font-semibold">
                <MapPin className="w-4 h-4" />
                {activeTenant.block}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#0E5A36]" />
                {activeTenant.hours}
              </span>
              <span className="font-mono tabular-nums text-emerald-900 font-semibold">
                {activeTenant.priceRange}
              </span>
            </div>

            <p className="mt-4 text-sm text-slate-700 leading-relaxed">
              {activeTenant.description}
            </p>
          </div>

          {/* 3 Mini Preview Highlights (matching reference 3-thumbnail row) */}
          <div className="grid grid-cols-3 gap-2.5">
            {activeTenant.highlights.map((item, idx) => (
              <div
                key={idx}
                className="bg-[#F4F8F5] rounded-xl p-3 border border-emerald-950/8 text-center"
              >
                <div className="w-12 h-12 mx-auto rounded-lg overflow-hidden mb-2">
                  <ItemArtworkSvg type={activeTenant.illustrationKey} />
                </div>
                <div className="text-xs font-semibold text-emerald-950 leading-snug">
                  {item}
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onLocateOnMap(activeTenant.mapPinId)}
            className="w-full h-12 rounded-xl bg-[#0E5A36] hover:bg-[#0B472B] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Navigation className="w-4 h-4" />
            Lihat di Peta
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Search & Category Tabs */}
      <div className="bg-white rounded-2xl border border-emerald-950/10 p-4 shadow-xs space-y-3">
        <div>
          <h2 className="text-lg font-bold text-emerald-950">UMKM CFD Arjawinangun</h2>
          <p className="text-xs text-slate-600">
            Temukan kuliner tradisional, minuman segar, dan produk kreatif warga lokal.
          </p>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-emerald-700/60 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari produk atau nama tenant..."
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

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {(['Semua', 'Makanan', 'Minuman', 'Fashion', 'Kerajinan'] as const).map((cat) => {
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

      {/* Tenant Cards Grid */}
      {filteredTenants.length === 0 ? (
        <div className="bg-white rounded-2xl border border-emerald-950/10 p-8 text-center">
          <p className="text-sm font-semibold text-emerald-950">
            Tenant tidak ditemukan
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Coba kata kunci lain atau pilih kategori Semua.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredTenants.map((tenant) => (
            <button
              key={tenant.id}
              type="button"
              onClick={() => onSelectTenant(tenant.id)}
              className="w-full text-left bg-white hover:bg-[#FAFDFB] rounded-2xl border border-emerald-950/10 p-3.5 shadow-xs transition-colors flex items-center gap-3.5 cursor-pointer"
            >
              <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 border border-emerald-950/10">
                <ItemArtworkSvg type={tenant.illustrationKey} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-[#0E5A36]">
                    {tenant.category} · {tenant.priceRange}
                  </span>
                  <span className="flex items-center gap-0.5 text-xs font-bold text-amber-600 font-mono tabular-nums shrink-0">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                    {tenant.rating.toFixed(1)}
                  </span>
                </div>
                <h3 className="text-base font-bold text-emerald-950 mt-0.5 truncate">
                  {tenant.name}
                </h3>
                <p className="text-xs text-slate-600 truncate">{tenant.subtitle}</p>
                <div className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-orange-700">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>{tenant.block}</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
