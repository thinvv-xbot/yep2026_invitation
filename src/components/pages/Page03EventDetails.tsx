import { ArrowLeft, Calendar, Clock, MapPin, Shirt, Sparkles, Star } from 'lucide-react';
import { EVENT_CONFIG } from '../../data/eventContent';
import { CrosshairMark, PageFolioHeader, PixelAccent } from '../MagazineChrome';

const DETAIL_ITEMS = [
  { num: '1', label: 'Sự kiện', value: EVENT_CONFIG.eventName, icon: Star },
  { num: '2', label: 'Chủ đề', value: EVENT_CONFIG.theme, icon: Sparkles },
  { num: '3', label: 'Ngày', value: EVENT_CONFIG.date, icon: Calendar },
  { num: '4', label: 'Thời gian', value: EVENT_CONFIG.time, icon: Clock },
  { num: '5', label: 'Địa điểm', value: EVENT_CONFIG.venue, icon: MapPin },
  { num: '6', label: 'Trang phục', value: EVENT_CONFIG.dressCode, icon: Shirt },
];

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

      <PageFolioHeader pageNumber="02" sectionTitle="Mặt Sau · Chi Tiết Sự Kiện" align="right" />

      <div className="relative z-10 mt-4 flex flex-1 flex-col justify-between">
        {/* Heading */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] tracking-[0.22em] text-[#35B8FF] uppercase">
              Lịch trình · Lưu ngày ngay
            </p>
            <h2 className="mt-1 font-display text-[30px] font-black italic leading-[0.98] chrome-headline uppercase">
              ĐÊM TIỆC LỚN NHẤT
              <br />
              TRONG NĂM.
            </h2>
          </div>
          <PixelAccent className="mt-1 shrink-0" />
        </div>

        {/* Clean 2x3 numbered glowing grid */}
        <div className="grid grid-cols-2 gap-x-5 gap-y-4">
          {DETAIL_ITEMS.map(({ num, label, value, icon: Icon }) => (
            <div
              key={num}
              className="group flex items-start gap-3 border-b border-[#35B8FF]/22 pb-3"
            >
              <div className="flex h-11 w-8 shrink-0 items-center justify-center border border-[#35B8FF]/75 bg-[#126BFF]/14 font-display text-base font-bold text-white shadow-[0_0_12px_rgba(18,107,255,0.38)] tabular-nums">
                {num}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.16em] text-[#A8DCFF] uppercase">
                  <Icon className="h-3 w-3 text-[#35B8FF]" aria-hidden="true" />
                  <span>{label}</span>
                </div>
                <p className="mt-1 font-display text-[14.5px] font-extrabold italic leading-tight tracking-[0.02em] text-white">
                  {value}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Attire Editorial Strip */}
        <div className="neon-frame-subtle bg-[#061649]/65 px-4 py-3">
          <p className="font-mono text-[9.5px] tracking-[0.2em] text-[#35B8FF] uppercase">
            Gợi ý trang phục
          </p>
          <p className="mt-1 text-[12px] leading-relaxed text-[#E1EFFF]/92">
            Phom dáng sắc nét, điểm nhấn ánh kim, trang phục xanh đêm hoặc sắc xanh điện tử cho Studio Chụp Bìa.
          </p>
        </div>

        {/* Contact Desk + Hollow Display Year */}
        <div className="flex items-end justify-between gap-3 border-t border-[#35B8FF]/20 pt-3">
          <div className="flex min-w-0 items-center gap-3">
            <CrosshairMark className="shrink-0" />
            <div className="min-w-0">
              <p className="font-display text-[10.5px] font-extrabold italic tracking-[0.14em] text-white uppercase">
                Bàn Hỗ Trợ
              </p>
              <p className="truncate text-[11px] text-[#A8DCFF]/90">
                {EVENT_CONFIG.contactEmail}
              </p>
              <p className="truncate text-[10.5px] text-[#A8DCFF]/75">
                {EVENT_CONFIG.contactSite}
              </p>
            </div>
          </div>

          <div className="shrink-0 select-none text-right leading-[0.84]">
            <div className="font-display text-[22px] font-black italic outline-display tabular-nums">
              YEP
            </div>
            <div className="font-display text-[32px] font-black italic outline-display tabular-nums">
              2026
            </div>
          </div>
        </div>

        {/* Bottom flip-back action */}
        <div className="flex items-center justify-between gap-3 border-t border-[#35B8FF]/20 pt-3">
          <span className="font-mono text-[10px] tracking-[0.14em] text-[#A8DCFF]/75 uppercase tabular-nums">
            02 / 02 · Backpage
          </span>
          <button
            type="button"
            onClick={onFlipToFront}
            className="group flex h-10 items-center justify-center gap-2 border border-[#BFD4EC]/35 bg-white/[0.06] px-4 font-display text-[11px] font-extrabold italic tracking-[0.09em] text-white uppercase transition-all duration-200 hover:border-[#74C8FF] hover:bg-[#126BFF]/22 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-1" />
            <span>Quay Lại Thư Mời</span>
          </button>
        </div>
      </div>
    </div>
  );
}
