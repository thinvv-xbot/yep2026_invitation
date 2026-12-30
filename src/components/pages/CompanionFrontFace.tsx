import {
  Armchair,
  ArrowLeft,
  ArrowRight,
  Car,
  HeartHandshake,
  LayoutGrid,
  Sparkles,
  Utensils,
} from 'lucide-react';
import type { CompanionPassItem, InvitationRecord } from '../../types/invitation';
import { PageFolioHeader, PixelAccent } from '../MagazineChrome';

interface CompanionFrontFaceProps {
  invitation: InvitationRecord;
  companions: CompanionPassItem[];
  activeIndex: number;
  onBackToEmployee: () => void;
  onFlipToDetails: () => void;
}

export function CompanionFrontFace({
  invitation,
  companions,
  activeIndex,
  onBackToEmployee,
  onFlipToDetails,
}: CompanionFrontFaceProps) {
  const safeIndex = Math.min(activeIndex, Math.max(0, companions.length - 1));
  const currentCompanion = companions[safeIndex] ?? {
    index: 0,
    name: 'Khách mời đồng hành',
    passCode: 'GUEST · 01',
  };

  const employeeName = invitation.fullName || 'Nhân viên XBOT';
  const displayTable = invitation.tableNumber || '';
  const displaySeat = invitation.seatNumber || '';
  const passNumberLabel = currentCompanion.passCode;

  return (
    <div className="printed-page page-surface flex flex-col p-6">
      <PageFolioHeader
        pageNumber="VIP COMPANION"
        sectionTitle="Thư Mời Người Thân"
        align="left"
      />

      <div className="relative z-10 mt-3.5 flex flex-1 flex-col justify-between">
        {/* Top Row: Eyebrow + Headline */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate font-mono text-[9.5px] tracking-[0.2em] text-[#35B8FF] uppercase">
              Thiệp mời riêng · Khách danh dự
            </p>
            <h2 className="mt-1 whitespace-nowrap pr-1 font-display text-[21px] font-black italic leading-[1.08] tracking-[-0.01em] chrome-headline uppercase">
              BẠN LÀ KHÁCH MỜI DANH DỰ.
            </h2>
          </div>
          <PixelAccent className="mt-1 shrink-0" />
        </div>

        {/* Dedicated Individual Companion Nameplate Plaque */}
        <div className="relative overflow-hidden border border-[#35B8FF]/38 bg-[#07163E]/78 px-4 py-4 shadow-[0_12px_30px_-14px_rgba(18,107,255,0.45)]">
          <div
            className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full opacity-35"
            style={{
              background:
                'radial-gradient(circle, rgba(53,184,255,0.55) 0%, rgba(18,107,255,0.12) 55%, transparent 75%)',
            }}
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -left-8 bottom-3 h-[1px] w-[125%] -rotate-[14deg] opacity-35"
            style={{
              background:
                'linear-gradient(90deg, transparent, rgba(168,220,255,0.9), transparent)',
            }}
            aria-hidden="true"
          />

          <div className="relative z-10">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-block -rotate-[1.5deg] bg-gradient-to-r from-white to-[#CBE7FF] px-2.5 py-0.5 font-display text-[9.5px] font-extrabold italic tracking-[0.06em] text-[#050D2C] shadow-[0_6px_16px_rgba(18,107,255,0.45)] whitespace-nowrap">
                TRÂN TRỌNG KÍNH MỜI
              </span>
              <span className="font-mono text-[9px] tracking-[0.16em] text-[#A8DCFF]/85 uppercase tabular-nums">
                {passNumberLabel}
              </span>
            </div>

            <p className="mt-3 truncate pr-1 font-display text-[26px] font-black italic leading-[1.12] tracking-[0.01em] text-white uppercase">
              {currentCompanion.name}
            </p>
            <p className="mt-1 text-[11px] font-medium text-[#A8DCFF]/85">
              Thiệp mời cá nhân · Dành cho 01 khách đồng hành
            </p>
          </div>
        </div>

        {/* Structured Details Panel: Người thân của + Số bàn / Số ghế + Non-duplicated Practical Info */}
        <div className="divide-y divide-[#35B8FF]/18 border border-[#35B8FF]/22 bg-[#07163E]/52 px-3.5">
          {/* 1. Người thân của [Employee Name] */}
          <div className="flex items-center justify-between gap-3 py-2.5">
            <div className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5 font-mono text-[9px] tracking-[0.16em] text-[#74C8FF]/88 uppercase">
                <HeartHandshake className="h-2.5 w-2.5 text-[#35B8FF]" aria-hidden="true" />
                <span>Người thân của</span>
              </span>
              <p className="mt-0.5 truncate font-display text-[18px] font-extrabold italic leading-[1.15] text-white">
                {employeeName}
              </p>
            </div>
            <span className="shrink-0 border border-[#35B8FF]/35 bg-[#126BFF]/14 px-2 py-0.5 font-mono text-[8.5px] font-semibold tracking-[0.12em] text-[#A8DCFF] uppercase">
              Thành viên XBOT
            </span>
          </div>

          {/* 2. Số bàn & Số ghế */}
          <div className="grid grid-cols-2 divide-x divide-[#35B8FF]/18 py-2.5">
            <div className="min-w-0 pr-3">
              <span className="flex items-center gap-1 font-mono text-[9px] tracking-[0.15em] text-[#74C8FF]/88 uppercase">
                <LayoutGrid className="h-2.5 w-2.5 text-[#35B8FF]" aria-hidden="true" />
                <span>Số bàn</span>
              </span>
              <p
                className={`mt-0.5 truncate font-display text-[16px] font-extrabold italic leading-tight ${
                  displayTable ? 'text-white' : 'text-[#A8DCFF]/55'
                }`}
              >
                {displayTable || 'Chờ xếp'}
              </p>
            </div>

            <div className="min-w-0 pl-3">
              <span className="flex items-center gap-1 font-mono text-[9px] tracking-[0.15em] text-[#74C8FF]/88 uppercase">
                <Armchair className="h-2.5 w-2.5 text-[#35B8FF]" aria-hidden="true" />
                <span>Số ghế</span>
              </span>
              <p
                className={`mt-0.5 truncate font-display text-[16px] font-extrabold italic leading-tight ${
                  displaySeat ? 'text-white' : 'text-[#A8DCFF]/55'
                }`}
              >
                {displaySeat || 'Chờ xếp'}
              </p>
            </div>
          </div>

          {/* 3. Fresh Companion Practical Details (not repeated anywhere else on front/back) */}
          <div className="grid grid-cols-2 divide-x divide-[#35B8FF]/18 py-2.5">
            <div className="min-w-0 pr-3">
              <span className="flex items-center gap-1 font-mono text-[9px] tracking-[0.14em] text-[#74C8FF]/88 uppercase">
                <Car className="h-2.5 w-2.5 text-[#35B8FF]" aria-hidden="true" />
                <span>Di chuyển &amp; Gửi xe</span>
              </span>
              <p className="mt-0.5 text-[11.5px] font-medium leading-snug text-[#E1EFFF]">
                Đỗ xe ô tô &amp; xe máy tại hầm sảnh tiệc; xác thực miễn phí tại lễ tân.
              </p>
            </div>

            <div className="min-w-0 pl-3">
              <span className="flex items-center gap-1 font-mono text-[9px] tracking-[0.14em] text-[#74C8FF]/88 uppercase">
                <Utensils className="h-2.5 w-2.5 text-[#35B8FF]" aria-hidden="true" />
                <span>Thực đơn &amp; Lưu ý</span>
              </span>
              <p className="mt-0.5 text-[11.5px] font-medium leading-snug text-[#E1EFFF]">
                Có thực đơn chay, suất trẻ nhỏ &amp; hỗ trợ dị ứng khi báo trước BTC.
              </p>
            </div>
          </div>
        </div>

        {/* Warm Companion Welcome Copy */}
        <div className="space-y-1.5 border-t border-[#35B8FF]/20 pt-2.5">
          <p className="flex items-center gap-1.5 font-mono text-[9px] tracking-[0.18em] text-[#35B8FF] uppercase">
            <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
            <span>Lời chào từ đại gia đình XBOT</span>
          </p>
          <p className="text-[12.5px] leading-[1.45] text-[#DCEBFF]/90">
            Cảm ơn bạn đã luôn là hậu phương đồng hành cùng{' '}
            <span className="font-semibold text-white">{employeeName}</span>{' '}
            trong suốt hành trình 2026 rực rỡ vừa qua.
          </p>
          <p className="text-[11.5px] leading-[1.4] text-[#A8DCFF]/75">
            Thẻ mời này có hiệu lực cho riêng bạn khi đến sảnh; mọi hỗ trợ phát sinh sẽ được điều phối viên XBOT tiếp nhận ngay tại khu vực cổng đón.
          </p>
        </div>

        {/* Bottom CTA row: prominent Thiệp nhân viên back button + Chi Tiết Sự Kiện */}
        <div className="flex items-center justify-between gap-3 border-t border-[#35B8FF]/20 pt-3">
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={onBackToEmployee}
            className="group flex h-11 items-center justify-center gap-2 border border-[#74C8FF]/55 bg-[#126BFF]/18 px-4 font-display text-[11.5px] font-extrabold italic tracking-[0.09em] text-white uppercase touch-manipulation transition-colors duration-200 hover:border-[#EBF6FF] hover:bg-[#126BFF]/34 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-1" />
            <span>Thiệp Nhân Viên</span>
          </button>

          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={onFlipToDetails}
            className="group flex h-11 items-center justify-center gap-2 border border-[#74C8FF] bg-gradient-to-r from-[#126BFF] to-[#35B8FF] px-5 font-display text-[11.5px] font-extrabold italic tracking-[0.09em] text-white uppercase shadow-[0_0_20px_rgba(18,107,255,0.58)] touch-manipulation transition-colors duration-200 hover:border-[#EBF6FF] hover:shadow-[0_0_28px_rgba(53,184,255,0.85)] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Chi Tiết Sự Kiện</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </div>
  );
}
