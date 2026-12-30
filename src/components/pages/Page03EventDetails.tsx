import {
  ArrowLeft,
  Calendar,
  Camera,
  Clock,
  Disc3,
  MapPin,
  Shirt,
  Sparkles,
  Star,
  Trophy,
  UtensilsCrossed,
} from 'lucide-react';
import { EVENT_CONFIG, EVENT_TIMELINE } from '../../data/eventContent';
import { PageFolioHeader, PixelAccent } from '../MagazineChrome';

const DETAIL_ITEMS = [
  { num: '1', label: 'Sự kiện', value: EVENT_CONFIG.eventName, icon: Star },
  { num: '2', label: 'Chủ đề', value: EVENT_CONFIG.theme, icon: Sparkles },
  { num: '3', label: 'Ngày', value: EVENT_CONFIG.date, icon: Calendar },
  { num: '4', label: 'Thời gian', value: EVENT_CONFIG.time, icon: Clock },
  { num: '5', label: 'Địa điểm', value: EVENT_CONFIG.venue, icon: MapPin },
  { num: '6', label: 'Trang phục', value: EVENT_CONFIG.dressCode, icon: Shirt },
];

const TIMELINE_ICONS = [Camera, Trophy, UtensilsCrossed, Disc3] as const;

/**
 * Centered node geometry on the 432x168 horizontal wave canvas.
 * Each label card is horizontally centered directly over/under its own icon medallion.
 */
const WAVE_NODES = [
  { cx: 72, cy: 72, placement: 'top' as const, width: 144 },
  { cx: 170, cy: 96, placement: 'bottom' as const, width: 148 },
  { cx: 264, cy: 72, placement: 'top' as const, width: 148 },
  { cx: 360, cy: 96, placement: 'bottom' as const, width: 144 },
] as const;

interface Page03EventDetailsProps {
  onFlipToFront: () => void;
}

export function Page03EventDetails({ onFlipToFront }: Page03EventDetailsProps) {
  return (
    <div className="printed-page page-surface flex flex-col p-6">
      <div
        className="pointer-events-none absolute -right-14 bottom-24 h-[1.5px] w-[110%] -rotate-[28deg]"
        style={{
          background:
            'linear-gradient(90deg, transparent, rgba(53,184,255,0.6), transparent)',
          boxShadow: '0 0 24px 4px rgba(18,107,255,0.3)',
        }}
        aria-hidden="true"
      />

      <PageFolioHeader pageNumber="SAVE THE DATE" sectionTitle="Thông Tin & Lịch Trình" align="left" />

      <div className="relative z-10 mt-3 flex flex-1 flex-col justify-between">
        {/* Top stack: Heading + Info Grid + Attire Strip */}
        <div className="space-y-2.5">
          {/* Heading */}
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-mono text-[9.5px] tracking-[0.22em] text-[#35B8FF] uppercase">
                Lịch trình · Lưu ngày ngay
              </p>
              <h2 className="mt-1 whitespace-nowrap pr-1 font-display text-[20.5px] font-black italic leading-[1.08] tracking-[-0.01em] chrome-headline uppercase">
                ĐÊM TIỆC LỚN NHẤT TRONG NĂM.
              </h2>
            </div>
            <PixelAccent className="mt-1 shrink-0" />
          </div>

          {/* Compact 2x3 numbered glowing grid */}
          <div className="grid grid-cols-2 gap-x-4 gap-y-2">
            {DETAIL_ITEMS.map(({ num, label, value, icon: Icon }) => (
              <div
                key={num}
                className="group flex items-start gap-2.5 border-b border-[#35B8FF]/22 pb-1.5"
              >
                <div className="flex h-8 w-7 shrink-0 items-center justify-center border border-[#35B8FF]/75 bg-[#126BFF]/14 font-display text-sm font-bold text-white shadow-[0_0_10px_rgba(18,107,255,0.36)] tabular-nums">
                  {num}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-[9.5px] font-semibold tracking-[0.15em] text-[#A8DCFF] uppercase">
                    <Icon className="h-2.5 w-2.5 text-[#35B8FF]" aria-hidden="true" />
                    <span>{label}</span>
                  </div>
                  <p className="mt-0.5 truncate font-display text-[13.5px] font-extrabold italic leading-tight tracking-[0.02em] text-white">
                    {value}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Attire Editorial Strip */}
          <div className="neon-frame-subtle bg-[#061649]/65 px-3.5 py-2">
            <p className="font-mono text-[9px] tracking-[0.2em] text-[#35B8FF] uppercase">
              Gợi ý trang phục
            </p>
            <p className="mt-0.5 text-[11px] leading-snug text-[#E1EFFF]/92">
              Phom dáng sắc nét, điểm nhấn ánh kim, trang phục xanh đêm hoặc sắc xanh điện tử cho Studio Chụp Bìa.
            </p>
          </div>
        </div>

        {/* Always-Active Horizontal Wave Timeline (Icon ↔ Stem ↔ Time ↔ Title aligned per node) */}
        <section
          aria-label="Chương trình đêm tiệc"
          className="relative border-t border-[#35B8FF]/25 pt-2.5"
        >
          {/* Title Bar */}
          <div className="mb-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Sparkles className="h-3 w-3 text-[#35B8FF]" aria-hidden="true" />
              <p className="font-display text-[11px] font-extrabold italic tracking-[0.14em] text-white uppercase">
                Chương Trình Đêm Tiệc
              </p>
            </div>
            <span className="font-mono text-[9px] tracking-[0.16em] text-[#74C8FF]/85 uppercase tabular-nums">
              17:30 — Late
            </span>
          </div>

          {/* 432x168 Horizontal Wave Stage */}
          <div className="relative h-[168px] w-full">
            {/* Ambient Spotlight Glow */}
            <div
              className="pointer-events-none absolute inset-x-4 top-8 bottom-8 rounded-full"
              style={{
                background:
                  'radial-gradient(ellipse at 42% 50%, rgba(53,184,255,0.22) 0%, rgba(18,107,255,0.12) 48%, transparent 78%)',
              }}
              aria-hidden="true"
            />

            {/* Flowing Glowing Wave SVG Axis */}
            <svg
              viewBox="0 0 432 168"
              className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="waveCoreGrad" x1="0%" y1="50%" x2="100%" y2="50%">
                  <stop offset="0%" stopColor="#126BFF" stopOpacity="0.25" />
                  <stop offset="18%" stopColor="#35B8FF" stopOpacity="0.95" />
                  <stop offset="42%" stopColor="#EBF6FF" stopOpacity="1" />
                  <stop offset="66%" stopColor="#35B8FF" stopOpacity="0.95" />
                  <stop offset="92%" stopColor="#74C8FF" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#126BFF" stopOpacity="0.2" />
                </linearGradient>
                <linearGradient id="waveEchoGrad" x1="0%" y1="50%" x2="100%" y2="50%">
                  <stop offset="0%" stopColor="#35B8FF" stopOpacity="0" />
                  <stop offset="50%" stopColor="#A8DCFF" stopOpacity="0.38" />
                  <stop offset="100%" stopColor="#35B8FF" stopOpacity="0" />
                </linearGradient>
                <filter id="waveGlow" x="-15%" y="-80%" width="130%" height="260%">
                  <feGaussianBlur stdDeviation="3.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Soft secondary echo harmonic curve */}
              <path
                d="M 8 86 C 32 86, 46 66, 72 66 C 114 66, 128 102, 170 102 C 212 102, 222 66, 264 66 C 306 66, 318 102, 360 102 C 392 102, 408 84, 424 84"
                stroke="url(#waveEchoGrad)"
                strokeWidth="1"
                strokeDasharray="3 4"
              />

              {/* Primary glowing sine wave passing cleanly through all 4 medallion centers */}
              <path
                d="M 8 84 C 34 84, 48 72, 72 72 C 112 72, 130 96, 170 96 C 210 96, 224 72, 264 72 C 304 72, 320 96, 360 96 C 390 96, 406 84, 424 84"
                stroke="url(#waveCoreGrad)"
                strokeWidth="2.4"
                strokeLinecap="round"
                filter="url(#waveGlow)"
              />

              {/* Crisp vertical stems connecting each icon medallion directly to its centered time+title card */}
              <line x1="72" y1="54" x2="72" y2="72" stroke="#35B8FF" strokeOpacity="0.8" strokeWidth="1.5" />
              <line x1="170" y1="96" x2="170" y2="114" stroke="#EBF6FF" strokeOpacity="0.95" strokeWidth="1.6" />
              <line x1="264" y1="54" x2="264" y2="72" stroke="#35B8FF" strokeOpacity="0.8" strokeWidth="1.5" />
              <line x1="360" y1="96" x2="360" y2="114" stroke="#35B8FF" strokeOpacity="0.8" strokeWidth="1.5" />

              {/* Subtle starlight particles along the wave */}
              <circle cx="121" cy="84" r="1.5" fill="#A8DCFF" opacity="0.8" />
              <circle cx="217" cy="84" r="1.8" fill="#EBF6FF" opacity="0.9" />
              <circle cx="312" cy="84" r="1.5" fill="#A8DCFF" opacity="0.8" />
              <circle cx="418" cy="84" r="1.5" fill="#35B8FF" opacity="0.7" />
            </svg>

            {/* 4 Sculpted Medallion Nodes Mounted Directly on the Wave */}
            {EVENT_TIMELINE.map((item, idx) => {
              const node = WAVE_NODES[idx];
              const Icon = TIMELINE_ICONS[idx] ?? Star;
              const isHighlight = item.highlight;
              return (
                <div
                  key={`node-${item.time}`}
                  className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-1/2"
                  style={{ left: `${node.cx}px`, top: `${node.cy}px` }}
                  aria-hidden="true"
                >
                  {isHighlight && (
                    <span className="absolute -inset-1.5 rounded-full bg-[#35B8FF]/32 blur-[3px]" />
                  )}
                  <span
                    className={`relative flex items-center justify-center rounded-full border ${
                      isHighlight
                        ? 'h-8 w-8 border-[#EBF6FF] bg-gradient-to-br from-[#126BFF] to-[#35B8FF] text-white shadow-[0_0_16px_rgba(53,184,255,0.95)]'
                        : 'h-7 w-7 border-[#74C8FF]/85 bg-[#071436] text-[#74C8FF] shadow-[0_0_10px_rgba(18,107,255,0.55)]'
                    }`}
                  >
                    <Icon className={isHighlight ? 'h-3.5 w-3.5' : 'h-3 w-3'} />
                  </span>
                </div>
              );
            })}

            {/* 4 Centered Single-Title + Time Callouts Aligned Directly With Their Own Icon */}
            <ol className="relative z-10 h-full w-full">
              {EVENT_TIMELINE.map((item, idx) => {
                const node = WAVE_NODES[idx];
                const isHighlight = item.highlight;
                const isTop = node.placement === 'top';
                return (
                  <li
                    key={item.time}
                    style={{
                      left: `${node.cx}px`,
                      width: `${node.width}px`,
                      ...(isTop ? { bottom: '114px' } : { top: '114px' }),
                    }}
                    className={`absolute flex -translate-x-1/2 flex-col items-center px-2 py-1.5 text-center ${
                      isTop
                        ? 'border-b border-[#35B8FF]/55 bg-gradient-to-t from-[#0D255E]/70 via-[#071438]/40 to-transparent'
                        : isHighlight
                        ? 'border-t-[1.5px] border-[#EBF6FF] bg-gradient-to-b from-[#126BFF]/35 via-[#091C4D]/70 to-transparent shadow-[0_-6px_18px_-8px_rgba(53,184,255,0.55)]'
                        : 'border-t border-[#35B8FF]/55 bg-gradient-to-b from-[#0D255E]/70 via-[#071438]/40 to-transparent'
                    }`}
                  >
                    {/* Put time pill right next to the stem/icon so Icon ↔ Time pairing is unmistakable */}
                    {isTop ? (
                      <>
                        <p className="font-display text-[11.5px] font-extrabold italic leading-tight tracking-[0.02em] text-white uppercase">
                          {item.title}
                        </p>
                        <span className="mt-1 inline-flex items-center gap-1 rounded-[2px] border border-[#35B8FF]/50 bg-[#081942]/90 px-1.5 py-px font-mono text-[10px] font-bold tracking-[0.06em] text-[#74C8FF] tabular-nums">
                          {item.time}
                        </span>
                      </>
                    ) : (
                      <>
                        <span
                          className={`inline-flex items-center gap-1 rounded-[2px] px-1.5 py-px font-mono text-[10px] font-bold tracking-[0.06em] tabular-nums ${
                            isHighlight
                              ? 'bg-[#EBF6FF] text-[#050D2C] shadow-[0_0_10px_rgba(235,246,255,0.5)]'
                              : 'border border-[#35B8FF]/50 bg-[#081942]/90 text-[#74C8FF]'
                          }`}
                        >
                          {isHighlight ? `★ ${item.time}` : item.time}
                        </span>
                        <p className="mt-1 font-display text-[11.5px] font-extrabold italic leading-tight tracking-[0.02em] text-white uppercase">
                          {item.title}
                        </p>
                      </>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        {/* Bottom flip-back action */}
        <div className="flex items-center justify-between gap-3 border-t border-[#35B8FF]/20 pt-2.5">
          <span className="truncate text-[11px] font-medium text-[#A8DCFF]/85">
            Rất hân hạnh được đón tiếp bạn.
          </span>
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={onFlipToFront}
            className="group flex h-11 items-center justify-center gap-2 border border-[#BFD4EC]/45 bg-white/[0.08] px-5 font-display text-[11.5px] font-extrabold italic tracking-[0.09em] text-white uppercase touch-manipulation transition-colors duration-200 hover:border-[#74C8FF] hover:bg-[#126BFF]/25 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-1" />
            <span>Quay Lại Thư Mời</span>
          </button>
        </div>
      </div>
    </div>
  );
}
