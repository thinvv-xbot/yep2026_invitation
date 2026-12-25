import { ImagePlus } from 'lucide-react';
import { useState } from 'react';
import type { EditorialAssetSlot } from '../data/editorialAssets';
import { EVENT_CONFIG } from '../data/eventContent';

/**
 * Vector barcode echoing the top-right barcode on the uploaded invitation.
 */
export function Barcode({
  digits = EVENT_CONFIG.barcodeDigits,
  compact = false,
  className = '',
}: {
  digits?: string;
  compact?: boolean;
  className?: string;
}) {
  const widths = [2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1, 1, 3, 1, 2, 1, 2, 3, 1, 1, 2, 1, 2];
  return (
    <div className={`inline-flex flex-col items-end select-none ${className}`}>
      <div className={`flex items-stretch ${compact ? 'h-5 gap-[1.5px]' : 'h-7 gap-[1.5px]'}`}>
        {widths.map((w, idx) => (
          <span
            key={idx}
            className="block rounded-[0.5px]"
            style={{
              width: `${w}px`,
              background:
                idx % 5 === 0
                  ? 'linear-gradient(180deg, #F2F5FA, #B4C8E2)'
                  : 'linear-gradient(180deg, #BFD4EC, #6B9BD1)',
              opacity: idx % 3 === 0 ? 0.9 : 0.72,
            }}
          />
        ))}
      </div>
      <span
        className={`mt-1 font-mono tracking-[0.14em] text-[#B4C6DE]/80 tabular-nums ${
          compact ? 'text-[7px]' : 'text-[8px]'
        }`}
      >
        {digits}
      </span>
    </div>
  );
}

/**
 * Left-edge vertical segmented bar accent mirrored from the invitation cover.
 */
export function SegmentedBars({ className = '' }: { className?: string }) {
  const heights = [10, 4, 4, 4, 3, 3, 2.5, 2.5, 2, 2];
  return (
    <div className={`flex flex-col gap-[5px] ${className}`} aria-hidden="true">
      {heights.map((h, i) => (
        <span
          key={i}
          className="block w-5 rounded-[0.5px]"
          style={{
            height: `${h}px`,
            background:
              i === 0
                ? '#126BFF'
                : `rgba(196, 214, 238, ${0.65 - i * 0.05})`,
          }}
        />
      ))}
    </div>
  );
}

/**
 * Two-square stepped pixel accent seen under numbered blocks on the reference flyer.
 */
export function PixelAccent({
  className = '',
  tone = 'dark',
}: {
  className?: string;
  tone?: 'dark' | 'light';
}) {
  return (
    <span className={`inline-grid grid-cols-2 gap-0 ${className}`} aria-hidden="true">
      <span
        className={`col-start-2 h-2 w-2 ${
          tone === 'light' ? 'bg-[#081228]/25' : 'bg-[#BFD4EC]/70'
        }`}
      />
      <span className="col-start-1 row-start-2 h-2 w-2 bg-[#126BFF]" />
    </span>
  );
}

/**
 * Geometric crosshair mark seen beside the contact block in the invitation.
 */
export function CrosshairMark({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      className={`h-5 w-5 text-[#A8DCFF] ${className}`}
      fill="none"
      aria-hidden="true"
    >
      <circle cx="14" cy="14" r="7.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M14 2V26M2 14H26" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Sweeping luminous orbital swoosh ring wrapping the cover headline.
 */
export function OrbitalSwoosh({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 420 140"
      className={`pointer-events-none ${className}`}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="orbitalGrad" x1="0%" y1="70%" x2="100%" y2="20%">
          <stop offset="0%" stopColor="#126BFF" stopOpacity="0" />
          <stop offset="30%" stopColor="#6AA8E8" stopOpacity="0.65" />
          <stop offset="68%" stopColor="#F2F5FA" stopOpacity="0.82" />
          <stop offset="100%" stopColor="#6AA8E8" stopOpacity="0.08" />
        </linearGradient>
        <radialGradient id="flareStar" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F7FAFF" stopOpacity="0.85" />
          <stop offset="38%" stopColor="#B8D4F2" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#126BFF" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path
        d="M 48 112 C -26 126, 22 138, 178 118 C 334 98, 424 44, 386 18 C 358 -1, 250 16, 176 34"
        stroke="url(#orbitalGrad)"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <circle cx="382" cy="18" r="16" fill="url(#flareStar)" />
      <path
        d="M382 4V32M368 18H396"
        stroke="#F2F5FA"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.7"
      />
    </svg>
  );
}

/**
 * On-brand editorial placeholder displayed when an XBOT employee photo
 * has not yet been assigned to a magazine slot.
 */
export function EditorialPhotoPlaceholder({
  asset,
}: {
  asset: EditorialAssetSlot;
}) {
  return (
    <div
      className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden px-4 py-6 text-center"
      style={{
        background:
          'radial-gradient(ellipse 90% 75% at 50% 28%, rgba(53,184,255,0.22) 0%, rgba(12,38,114,0.34) 48%, rgba(3,10,38,0.96) 92%)',
      }}
    >
      {/* Subtle diagonal light beam echoing the studio backdrop */}
      <div
        className="pointer-events-none absolute -left-8 top-1/3 h-[1px] w-[150%] -rotate-[32deg] opacity-40"
        style={{
          background:
            'linear-gradient(90deg, transparent, rgba(168,220,255,0.85), transparent)',
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-3 border border-dashed border-[#35B8FF]/35"
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-col items-center gap-2.5">
        <span className="font-mono text-[8.5px] tracking-[0.22em] text-[#74C8FF]/85 uppercase">
          Trang {asset.pageNumber} · {asset.aspectRatio}
        </span>

        <div className="flex h-11 w-11 items-center justify-center border border-[#35B8FF]/65 bg-[#126BFF]/16 shadow-[0_0_18px_rgba(18,107,255,0.35)]">
          <ImagePlus className="h-5 w-5 text-[#A8DCFF]" strokeWidth={1.75} />
        </div>

        <p className="font-display text-[12px] font-extrabold italic tracking-[0.08em] text-white uppercase">
          {asset.placeholderTitle}
        </p>
        <p className="max-w-[140px] text-[10px] leading-snug text-[#C9E4FF]/78">
          {asset.placeholderHint}
        </p>
      </div>
    </div>
  );
}

/**
 * Centralized editorial portrait slot wired to `src/data/editorialAssets.ts`.
 * Renders the retouched XBOT employee portrait when available, or a clearly
 * marked placeholder frame when awaiting a real employee photo.
 */
export function EditorialPortrait({
  asset,
  className = '',
  showFrame = true,
  objectPositionOverride,
}: {
  asset: EditorialAssetSlot;
  className?: string;
  showFrame?: boolean;
  objectPositionOverride?: string;
}) {
  const [failed, setFailed] = useState(false);
  const hasImage = Boolean(asset.src) && !failed;
  const resolvedObjectPosition =
    objectPositionOverride ?? asset.objectPosition ?? '50% 20%';

  return (
    <div
      data-asset-slot={asset.id}
      data-asset-status={hasImage ? 'ready' : 'placeholder'}
      className={`relative overflow-hidden bg-[#061028] ${showFrame ? 'editorial-frame' : ''} ${className}`}
    >
      {hasImage && asset.src ? (
        <div className="absolute inset-0 overflow-hidden">
          <img
            src={asset.src}
            alt={asset.alt}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="h-full w-full select-none object-cover"
            style={{ objectPosition: resolvedObjectPosition }}
          />
          {/* Subtle studio vignette for crisp editorial cover integration */}
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-12"
            style={{
              background:
                'linear-gradient(180deg, rgba(6,14,34,0.48) 0%, transparent 100%)',
            }}
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-16"
            style={{
              background:
                'linear-gradient(0deg, rgba(4,9,23,0.78) 0%, rgba(4,9,23,0.22) 55%, transparent 100%)',
            }}
            aria-hidden="true"
          />
        </div>
      ) : (
        <EditorialPhotoPlaceholder asset={asset} />
      )}
    </div>
  );
}

/**
 * High-fashion editorial stage visual built with layered CSS gradients and
 * vector crowd silhouettes for interior pages. Automatically upgrades to a
 * full-bleed color-graded photo when an XBOT team asset is supplied.
 */
export function StageCrowdScene({
  variant = 'stage',
  tone = 'dark',
  asset,
  className = '',
  children,
}: {
  variant?: 'stage' | 'runway';
  tone?: 'dark' | 'light';
  asset?: EditorialAssetSlot;
  className?: string;
  children?: React.ReactNode;
}) {
  const [failed, setFailed] = useState(false);
  const showPhoto = Boolean(asset?.src) && !failed;

  return (
    <div
      data-asset-slot={asset?.id}
      data-asset-status={showPhoto ? 'ready' : 'placeholder'}
      className={`relative overflow-hidden bg-[#060f26] ${
        tone === 'light'
          ? 'border border-[#081228]/14 shadow-[0_14px_28px_-14px_rgba(8,18,40,0.34)]'
          : 'editorial-frame'
      } ${className}`}
    >
      {showPhoto && asset?.src ? (
        <>
          <img
            src={asset.src}
            alt={asset.alt}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="absolute inset-0 h-full w-full object-cover"
            style={{ objectPosition: asset.objectPosition ?? '50% 35%' }}
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(5,13,44,0.68) 0%, rgba(18,107,255,0.08) 42%, rgba(2,6,24,0.88) 100%)',
            }}
            aria-hidden="true"
          />
        </>
      ) : (
        <>
          {/* Radiant spotlight beams */}
          <div
            className="absolute inset-0"
            style={{
              background:
                variant === 'runway'
                  ? 'radial-gradient(ellipse 68% 60% at 50% 10%, rgba(53,184,255,0.55) 0%, rgba(18,107,255,0.3) 40%, rgba(3,10,38,1) 86%)'
                  : 'radial-gradient(ellipse 60% 70% at 32% 18%, rgba(116,200,255,0.45) 0%, rgba(18,107,255,0.28) 38%, rgba(3,10,38,1) 82%), radial-gradient(ellipse 50% 60% at 78% 12%, rgba(53,184,255,0.4) 0%, transparent 68%)',
            }}
          />

          {/* Crossing crisp diagonal concert rays */}
          <svg
            viewBox="0 0 400 220"
            preserveAspectRatio="xMidYMid slice"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={`rayA-${variant}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#A8DCFF" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#126BFF" stopOpacity="0" />
              </linearGradient>
              <linearGradient id={`rayB-${variant}`} x1="1" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#35B8FF" stopOpacity="0" />
              </linearGradient>
            </defs>
            <polygon points="35,-10 92,-10 250,220 140,220" fill={`url(#rayA-${variant})`} opacity="0.38" />
            <polygon points="295,-10 355,-10 185,220 88,220" fill={`url(#rayB-${variant})`} opacity="0.32" />
            <polygon points="168,-10 232,-10 310,220 90,220" fill={`url(#rayA-${variant})`} opacity="0.22" />

            {/* Architectural runway floor perspective lines */}
            <line x1="0" y1="176" x2="400" y2="176" stroke="#35B8FF" strokeOpacity="0.28" strokeWidth="1" />
            <line x1="200" y1="142" x2="10" y2="220" stroke="#35B8FF" strokeOpacity="0.18" strokeWidth="1" />
            <line x1="200" y1="142" x2="390" y2="220" stroke="#35B8FF" strokeOpacity="0.18" strokeWidth="1" />

            {/* Stylized editorial crowd silhouettes bathed in backlight */}
            <g fill="#02071d" opacity="0.92">
              <path d="M0,220 L0,185 C8,180 14,174 20,174 C27,174 30,184 34,187 C39,179 44,167 48,167 C54,167 57,178 62,184 C68,175 74,164 81,164 C88,164 92,179 98,182 C104,170 110,162 117,162 C125,162 130,176 136,184 C143,174 148,169 156,169 C163,169 169,180 175,186 C183,178 190,170 198,170 C206,170 212,179 218,187 C225,176 232,165 240,165 C247,165 253,177 259,185 C266,174 273,163 281,163 C288,163 295,178 301,185 C307,175 314,168 321,168 C328,168 334,179 341,185 C348,174 356,164 364,164 C372,164 378,176 385,183 C392,179 396,175 400,175 L400,220 Z" />
              {/* Raised celebration hands */}
              <path d="M52,168 L48,149 C48,147 51,146 52,148 L56,165 Z" />
              <path d="M112,162 L117,140 C118,138 121,139 121,142 L118,163 Z" />
              <path d="M242,166 L239,144 C239,141 242,141 243,144 L247,166 Z" />
              <path d="M278,164 L283,142 C284,139 287,140 286,143 L283,165 Z" />
              <path d="M362,165 L358,145 C358,143 361,142 362,145 L367,165 Z" />
            </g>

            {/* Glowing stage horizon flare */}
            <circle cx="200" cy="144" r="24" fill="#35B8FF" opacity="0.24" />
            <line x1="120" y1="144" x2="280" y2="144" stroke="#A8DCFF" strokeOpacity="0.6" strokeWidth="1.2" />
          </svg>
        </>
      )}

      {children}
    </div>
  );
}

/**
 * Fallback frame adhering to the zero-broken-image policy.
 */
export function StageArtworkFallback({ label }: { label: string }) {
  return (
    <div
      className="flex h-full w-full flex-col items-center justify-center p-4 text-center"
      style={{
        background:
          'radial-gradient(circle at 50% 35%, rgba(53,184,255,0.35), rgba(5,13,44,0.96) 72%)',
      }}
    >
      <div className="mb-2 h-10 w-10 rounded-full border border-[#35B8FF]/60 flex items-center justify-center">
        <span className="font-display text-sm font-black italic text-[#A8DCFF]">X</span>
      </div>
      <span className="font-mono text-[10px] tracking-[0.22em] text-[#A8DCFF]/80">
        {label}
      </span>
    </div>
  );
}

/**
 * Consistent running folio header for interior magazine pages.
 */
export function PageFolioHeader({
  pageNumber,
  sectionTitle,
  align = 'left',
  tone = 'dark',
}: {
  pageNumber: string;
  sectionTitle: string;
  align?: 'left' | 'right';
  tone?: 'dark' | 'light';
}) {
  const isLight = tone === 'light';
  return (
    <div
      className={`relative z-10 flex items-center justify-between border-b pb-2 text-[10px] font-medium tracking-[0.2em] uppercase ${
        isLight
          ? 'border-[#081228]/15 text-[#43536E]'
          : 'border-[#BFD4EC]/20 text-[#B4C6DE]/80'
      } ${align === 'right' ? 'flex-row-reverse' : ''}`}
    >
      <span className="font-mono tabular-nums">{pageNumber}</span>
      <span className="truncate px-2">{sectionTitle}</span>
      <span
        className={`hidden sm:inline font-display font-bold italic tracking-[0.14em] ${
          isLight ? 'text-[#081228]' : 'text-[#EEF3FA]/82'
        }`}
      >
        XBOT · 2026
      </span>
    </div>
  );
}
