import React, { useRef, useState } from 'react';
import {
  Camera,
  Heart,
  Share2,
  Download,
  Copy,
  Check,
  MapPin,
  Send,
  ImagePlus,
} from 'lucide-react';
import { SocialMoment } from '../data/cfdData';
import { ItemArtworkSvg } from './Illustrations';

interface SocialGalleryProps {
  moments: SocialMoment[];
  authorName: string;
  onAddMoment: (moment: SocialMoment) => void;
  onToggleLike: (id: string) => void;
  onNotifyToast: (title: string, message: string) => void;
}

const LOCATIONS = [
  'Jl. Raya Arjawinangun',
  'Alun-Alun Arjawinangun',
  'Panggung Utama Pasar',
  'Zona Kuliner Blok A',
  'Gerbang Utara CFD',
];

const FRAME_THEMES: { id: SocialMoment['frameTheme']; label: string; bg: string; accent: string }[] = [
  { id: 'emerald', label: 'Hijau Asri', bg: '#0E5A36', accent: '#A7F3D0' },
  { id: 'sunrise', label: 'Mentari Pagi', bg: '#D97706', accent: '#FEF3C7' },
  { id: 'sky', label: 'Langit Cerah', bg: '#0284C7', accent: '#E0F2FE' },
];

export default function SocialGallery({
  moments,
  authorName,
  onAddMoment,
  onToggleLike,
  onNotifyToast,
}: SocialGalleryProps) {
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState(LOCATIONS[0]);
  const [frameTheme, setFrameTheme] = useState<SocialMoment['frameTheme']>('emerald');
  const [illustrationKey, setIllustrationKey] =
    useState<SocialMoment['illustrationKey']>('funwalk');
  const [uploadedPreview, setUploadedPreview] = useState<string | undefined>(undefined);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadedPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!caption.trim()) return;
    const newMoment: SocialMoment = {
      id: `moment-${Date.now()}`,
      author: authorName || 'Warga Arjawinangun',
      handle: `@${(authorName || 'warga').toLowerCase().replace(/\s+/g, '')}`,
      location,
      caption: caption.trim(),
      timestamp: 'Baru saja',
      likes: 1,
      likedByMe: true,
      frameTheme,
      illustrationKey,
      customImageDataUrl: uploadedPreview,
    };
    onAddMoment(newMoment);
    setCaption('');
    setUploadedPreview(undefined);
    onNotifyToast('Momen Dibagikan!', 'Foto & cerita seru CFD kamu kini tampil di galeri komunitas.');
  };

  const buildShareText = (m: SocialMoment) =>
    `${m.caption}\n\nLokasi: ${m.location} · Car Free Day Arjawinangun\n#CFDArjawinangun #SehatBersama #ArjawinangunHijau`;

  const handleNativeShare = async (m: SocialMoment) => {
    const text = buildShareText(m);
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Car Free Day Arjawinangun',
          text,
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled or unsupported
      }
    }
    try {
      await navigator.clipboard.writeText(`${text}\n${shareUrl}`);
      setCopiedId(m.id);
      setTimeout(() => setCopiedId(null), 2000);
      onNotifyToast('Teks Siap Bagikan', 'Caption & tautan acara disalin ke clipboard.');
    } catch {
      onNotifyToast('Siap Bagikan', 'Gunakan tombol WhatsApp, X, atau Unduh Kartu untuk berbagi.');
    }
  };

  const handleCopyCaption = async (m: SocialMoment) => {
    try {
      await navigator.clipboard.writeText(buildShareText(m));
      setCopiedId(m.id);
      setTimeout(() => setCopiedId(null), 2000);
      onNotifyToast('Caption Disalin', 'Silakan tempel di Instagram Story atau media sosial favoritmu.');
    } catch {
      onNotifyToast('Info', 'Gagal menyalin otomatis.');
    }
  };

  // Generates a crisp downloadable PNG Story Card via HTML5 Canvas
  const handleDownloadCard = (m: SocialMoment) => {
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 1120;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const theme = FRAME_THEMES.find((f) => f.id === m.frameTheme) || FRAME_THEMES[0];

    // Background
    ctx.fillStyle = '#F4F8F5';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Header Banner
    ctx.fillStyle = theme.bg;
    ctx.fillRect(0, 0, canvas.width, 220);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 42px sans-serif';
    ctx.fillText('CAR FREE DAY ARJAWINANGUN', 56, 102);

    ctx.fillStyle = theme.accent;
    ctx.font = '600 24px sans-serif';
    ctx.fillText(`Sehat Bersama · ${m.location}`, 56, 152);

    const finishExport = () => {
      // Caption Box
      ctx.fillStyle = '#11241B';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText(`${m.author} (${m.handle})`, 56, 845);

      ctx.fillStyle = '#334155';
      ctx.font = '26px sans-serif';
      const words = m.caption.split(' ');
      let line = '';
      let y = 900;
      for (const word of words) {
        const testLine = line + word + ' ';
        if (ctx.measureText(testLine).width > 788) {
          ctx.fillText(line, 56, y);
          line = word + ' ';
          y += 38;
        } else {
          line = testLine;
        }
      }
      ctx.fillText(line, 56, y);

      ctx.fillStyle = theme.bg;
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText('#CFDArjawinangun  #KotaWargaKotaSehat', 56, 1065);

      const link = document.createElement('a');
      link.download = `cfd-arjawinangun-${m.id}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      onNotifyToast('Kartu Momen Diunduh', 'Siap diunggah ke Instagram Story atau WhatsApp Status!');
    };

    if (m.customImageDataUrl) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 56, 260, 788, 520);
        finishExport();
      };
      img.onerror = () => finishExport();
      img.src = m.customImageDataUrl;
    } else {
      // Draw stylized sunlit park visual
      const grad = ctx.createLinearGradient(56, 260, 56, 780);
      grad.addColorStop(0, '#DDF3FC');
      grad.addColorStop(1, '#CBEAD6');
      ctx.fillStyle = grad;
      ctx.fillRect(56, 260, 788, 520);

      ctx.fillStyle = '#FBBF24';
      ctx.beginPath();
      ctx.arc(710, 360, 56, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#1E7B48';
      ctx.beginPath();
      ctx.moveTo(56, 670);
      ctx.quadraticCurveTo(260, 560, 480, 650);
      ctx.quadraticCurveTo(680, 580, 844, 650);
      ctx.lineTo(844, 780);
      ctx.lineTo(56, 780);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#0E5A36';
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText('Ayo Hidup Sehat di Car Free Day!', 105, 510);
      finishExport();
    }
  };

  return (
    <div className="space-y-4">
      {/* Create & Share Moment Composer */}
      <form
        onSubmit={handlePublish}
        className="bg-white rounded-2xl border border-emerald-950/10 p-4 sm:p-5 shadow-xs space-y-4"
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0E5A36]">
              <Camera className="w-4 h-4" />
              <span>Galeri & Integrasi Media Sosial</span>
            </div>
            <h2 className="text-lg font-bold text-emerald-950 mt-0.5">
              Bagikan Momen Seru CFD Kamu
            </h2>
          </div>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-3.5 py-2 rounded-xl bg-[#F4F8F5] hover:bg-emerald-100/80 text-emerald-950 text-xs font-semibold flex items-center gap-1.5 border border-emerald-950/10 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ImagePlus className="w-4 h-4 text-[#0E5A36]" />
            Unggah Foto
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageSelect}
            className="hidden"
          />
        </div>

        {uploadedPreview && (
          <div className="relative rounded-xl overflow-hidden border border-emerald-950/10 max-h-56">
            <img
              src={uploadedPreview}
              alt="Pratinjau foto CFD"
              className="w-full h-56 object-cover"
            />
            <button
              type="button"
              onClick={() => setUploadedPreview(undefined)}
              className="absolute top-2 right-2 px-2.5 py-1 rounded-lg bg-black/65 text-white text-xs font-medium cursor-pointer"
            >
              Hapus Foto
            </button>
          </div>
        )}

        <textarea
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          rows={2}
          placeholder="Ceritakan keseruan pagi ini di Jl. Raya Arjawinangun (mis. seru ikut Fun Walk atau sarapan Nasi Jamblang)..."
          className="w-full p-3 rounded-xl bg-[#F4F8F5] border border-emerald-950/10 text-sm text-emerald-950 placeholder:text-emerald-900/45 focus:outline-none focus:ring-2 focus:ring-emerald-600"
        />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              aria-label="Pilih lokasi momen"
              className="h-9 px-3 rounded-lg bg-[#F4F8F5] border border-emerald-950/10 text-xs font-medium text-emerald-950 focus:outline-none"
            >
              {LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>

            {!uploadedPreview && (
              <select
                value={illustrationKey}
                onChange={(e) =>
                  setIllustrationKey(e.target.value as SocialMoment['illustrationKey'])
                }
                aria-label="Pilih tema kartu ilustrasi"
                className="h-9 px-3 rounded-lg bg-[#F4F8F5] border border-emerald-950/10 text-xs font-medium text-emerald-950 focus:outline-none"
              >
                <option value="funwalk">Tema Fun Walk & Bike</option>
                <option value="senam">Tema Senam Pagi</option>
                <option value="jamblang">Tema Kuliner Jamblang</option>
                <option value="seni">Tema Seni Tradisional</option>
              </select>
            )}

            <div className="flex items-center gap-1">
              {FRAME_THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setFrameTheme(t.id)}
                  title={t.label}
                  className={`w-7 h-7 rounded-lg border-2 cursor-pointer ${
                    frameTheme === t.id ? 'border-emerald-950 scale-105' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: t.bg }}
                />
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={!caption.trim()}
            className="h-10 px-4 rounded-xl bg-[#0E5A36] hover:bg-[#0B472B] disabled:opacity-45 text-white text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            Posting Momen
          </button>
        </div>
      </form>

      {/* Community Gallery Feed */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {moments.map((m) => {
          const shareText = encodeURIComponent(buildShareText(m));
          const currentUrl = encodeURIComponent(window.location.href);
          const theme = FRAME_THEMES.find((f) => f.id === m.frameTheme) || FRAME_THEMES[0];

          return (
            <article
              key={m.id}
              className="bg-white rounded-2xl border border-emerald-950/10 overflow-hidden shadow-xs flex flex-col justify-between"
            >
              <div>
                {/* Post Visual with branded CFD frame strip */}
                <div className="relative h-48 bg-[#F4F8F5] overflow-hidden">
                  {m.customImageDataUrl ? (
                    <img
                      src={m.customImageDataUrl}
                      alt={m.caption}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ItemArtworkSvg type={m.illustrationKey} className="w-full h-full object-cover" />
                  )}
                  <div
                    className="absolute bottom-0 left-0 right-0 px-3.5 py-2 text-white flex items-center justify-between text-[11px] font-semibold"
                    style={{ backgroundColor: `${theme.bg}E6` }}
                  >
                    <span>Car Free Day Arjawinangun</span>
                    <span className="flex items-center gap-1 opacity-90">
                      <MapPin className="w-3 h-3" />
                      {m.location}
                    </span>
                  </div>
                </div>

                {/* Author & Caption */}
                <div className="p-4">
                  <div className="flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-emerald-950">{m.author}</span>
                      <span className="text-slate-500 ml-1.5">{m.handle}</span>
                    </div>
                    <span className="text-slate-400">{m.timestamp}</span>
                  </div>
                  <p className="text-sm text-slate-700 mt-2 leading-relaxed">{m.caption}</p>
                </div>
              </div>

              {/* Action Bar & Direct Social Media Integration */}
              <div className="px-4 py-3 border-t border-emerald-950/8 bg-[#FAFDFB] flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onToggleLike(m.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                    m.likedByMe
                      ? 'bg-rose-50 text-rose-600'
                      : 'bg-white border border-emerald-950/10 text-slate-600 hover:bg-rose-50/50'
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${m.likedByMe ? 'fill-rose-500 text-rose-500' : ''}`} />
                  <span className="font-mono tabular-nums">{m.likes}</span>
                </button>

                <div className="flex items-center gap-1.5 flex-wrap">
                  <a
                    href={`https://wa.me/?text=${shareText}%20${currentUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold whitespace-nowrap"
                  >
                    WhatsApp
                  </a>
                  <a
                    href={`https://twitter.com/intent/tweet?text=${shareText}&url=${currentUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-semibold whitespace-nowrap"
                  >
                    X / Twitter
                  </a>
                  <a
                    href={`https://www.facebook.com/sharer/sharer.php?u=${currentUrl}&quote=${shareText}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-semibold whitespace-nowrap"
                  >
                    Facebook
                  </a>
                  <button
                    type="button"
                    onClick={() => handleDownloadCard(m)}
                    title="Unduh Kartu Story PNG"
                    className="p-1.5 rounded-lg bg-white border border-emerald-950/10 hover:bg-emerald-50 text-emerald-950 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopyCaption(m)}
                    title="Salin Caption"
                    className="p-1.5 rounded-lg bg-white border border-emerald-950/10 hover:bg-emerald-50 text-emerald-950 cursor-pointer"
                  >
                    {copiedId === m.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNativeShare(m)}
                    title="Bagikan"
                    className="p-1.5 rounded-lg bg-white border border-emerald-950/10 hover:bg-emerald-50 text-emerald-950 cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
