import {
  Armchair,
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  CheckCircle2,
  Clock,
  Heart,
  LayoutGrid,
  Sparkles,
  Users,
} from 'lucide-react';
import { useMemo } from 'react';
import { EDITORIAL_ASSETS } from '../../data/editorialAssets';
import { INVITATION_COPY } from '../../data/eventContent';
import { getCompanionPasses } from '../../lib/companions';
import type { InvitationRecord } from '../../types/invitation';
import {
  EditorialPortrait,
  PageFolioHeader,
} from '../MagazineChrome';
import { CompanionFrontFace } from './CompanionFrontFace';

interface Page04InvitationProps {
  invitation: InvitationRecord | null;
  isLoading: boolean;
  activeCompanionIndex: number | null;
  onSelectCompanion: (index: number | null) => void;
  onFlipToDetails: () => void;
}

export function Page04Invitation({
  invitation,
  isLoading,
  activeCompanionIndex,
  onSelectCompanion,
  onFlipToDetails,
}: Page04InvitationProps) {
  const companionPasses = useMemo(
    () => getCompanionPasses(invitation),
    [invitation]
  );

  const hasCompanions = companionPasses.length > 0;

  if (activeCompanionIndex !== null && invitation && hasCompanions) {
    return (
      <CompanionFrontFace
        invitation={invitation}
        companions={companionPasses}
        activeIndex={activeCompanionIndex}
        onBackToEmployee={() => onSelectCompanion(null)}
        onFlipToDetails={onFlipToDetails}
      />
    );
  }

  const ribbonGuestText = invitation?.fullName
    ? invitation.fullName.toUpperCase()
    : 'XBOT ICON 2026';

  const displayDept = invitation?.department || '[Bộ phận / Phòng ban]';
  const displayTitle = invitation?.iconicTitle || '';
  const displayTable = invitation?.tableNumber || '';
  const displaySeat = invitation?.seatNumber || '';

  const portraitAsset = invitation?.photoDataUrl
    ? {
        ...EDITORIAL_ASSETS.invitationPortrait,
        status: 'ready' as const,
        src: invitation.photoDataUrl,
        alt: `Ảnh chân dung ${invitation.fullName}`,
      }
    : EDITORIAL_ASSETS.invitationPortrait;

  return (
    <div className="printed-page page-surface flex flex-col p-6">
      <PageFolioHeader pageNumber="THE ICONS ISSUE" sectionTitle="Thư Mời Chính Thức" align="left" />

      <div className="relative z-10 mt-4 flex flex-1 flex-col justify-between">
        {/* Headline */}
        <div>
          <p className="font-mono text-[10px] tracking-[0.22em] text-[#35B8FF] uppercase">
            {invitation ? 'Thư mời cá nhân hóa · VIP' : 'Thư mời VIP · Chờ gắn dữ liệu'}
          </p>
          <h2 className="mt-1 whitespace-nowrap pr-1 font-display text-[21px] font-black italic leading-[1.08] tracking-[-0.01em] chrome-headline uppercase">
            {INVITATION_COPY.headline}
          </h2>
        </div>

        {/* Editorial split: 4x6 Portrait + Compact Guest Info + Bottom Dummy Copy */}
        <div className="flex h-[396px] flex-col justify-between gap-3">
          <div className="grid grid-cols-12 items-stretch gap-4">
            <div className="relative col-span-5 flex flex-col">
              <div className="pointer-events-none relative z-20 -mb-5 -ml-1 flex max-w-[200px] flex-col items-start gap-1">
                <span className="inline-block -rotate-[2.5deg] bg-gradient-to-r from-white to-[#CBE7FF] px-2.5 py-0.5 font-display text-[10px] font-extrabold italic tracking-[0.05em] text-[#050D2C] shadow-[0_6px_16px_rgba(18,107,255,0.45)] whitespace-nowrap">
                  TRÂN TRỌNG KÍNH MỜI
                </span>
                <span className="ml-2 inline-block max-w-[190px] truncate -rotate-[2deg] bg-gradient-to-r from-[#EBF6FF] to-[#A8DCFF] px-2.5 py-0.5 font-display text-[10px] font-extrabold italic tracking-[0.05em] text-[#050D2C] shadow-[0_6px_16px_rgba(18,107,255,0.45)] whitespace-nowrap">
                  {ribbonGuestText}
                </span>
              </div>
              <EditorialPortrait
                key={portraitAsset.src || 'placeholder'}
                asset={portraitAsset}
                className="aspect-[2/3] w-full shrink-0"
              />
            </div>

            <div className="col-span-7 flex min-w-0 flex-col py-0.5">
              {isLoading ? (
                <div className="flex flex-1 flex-col justify-between pt-1" aria-label="Đang tải dữ liệu đăng ký">
                  <div className="h-4 w-32 animate-pulse bg-[#35B8FF]/20" />
                  <div className="h-12 w-full animate-pulse bg-white/12" />
                  <div className="h-12 w-full animate-pulse bg-white/10" />
                  <div className="h-14 w-full animate-pulse bg-white/10" />
                </div>
              ) : (
                <div className="flex flex-1 flex-col justify-between">
                  {/* Attendance Status Row */}
                  <div className="flex items-center justify-between gap-2 border-b border-[#35B8FF]/24 pb-2">
                    <span className="font-mono text-[9px] tracking-[0.16em] text-[#A8DCFF]/75 uppercase">
                      Thông tin khách mời
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 border px-2 py-0.5 font-mono text-[8.5px] font-semibold tracking-[0.08em] uppercase whitespace-nowrap ${
                        invitation?.attendance === 'yes'
                          ? 'border-[#35B8FF]/60 bg-[#126BFF]/24 text-[#D6EEFF]'
                          : invitation?.attendance === 'no'
                          ? 'border-[#BFD4EC]/35 bg-white/[0.08] text-[#D2E0F2]'
                          : 'border-dashed border-[#A8DCFF]/35 bg-white/[0.03] text-[#A8DCFF]/75'
                      }`}
                    >
                      {invitation?.attendance === 'yes' ? (
                        <>
                          <CheckCircle2 className="h-2.5 w-2.5 text-[#35B8FF]" />
                          <span>
                            {hasCompanions
                              ? `Tham dự · +${companionPasses.length}`
                              : 'Tham dự'}
                          </span>
                        </>
                      ) : invitation?.attendance === 'no' ? (
                        <>
                          <Heart className="h-2.5 w-2.5 text-[#A8DCFF]" />
                          <span>Vắng mặt</span>
                        </>
                      ) : (
                        <>
                          <Clock className="h-2.5 w-2.5 text-[#74C8FF]" />
                          <span>Chờ đồng bộ</span>
                        </>
                      )}
                    </span>
                  </div>

                  {/* Core Guest Fields — vertically centered, left-aligned, evenly spaced */}
                  <div className="flex flex-1 flex-col justify-center pt-1.5">
                    <div className="divide-y divide-[#35B8FF]/18 border border-[#35B8FF]/20 bg-[#07163E]/48 px-3">
                      {/* 1. Bộ phận */}
                      <div className="py-2">
                        <span className="flex items-center gap-1.5 font-mono text-[9px] tracking-[0.16em] text-[#74C8FF]/88 uppercase">
                          <Briefcase className="h-2.5 w-2.5 text-[#35B8FF]" aria-hidden="true" />
                          <span>Bộ phận</span>
                        </span>
                        <p
                          className={`mt-0.5 truncate font-display text-[17.5px] font-extrabold italic leading-[1.15] ${
                            invitation ? 'text-white' : 'text-white/55'
                          }`}
                        >
                          {displayDept}
                        </p>
                      </div>

                      {/* 2. Danh hiệu Icon */}
                      <div className="py-2">
                        <span className="flex items-center gap-1.5 font-mono text-[9px] tracking-[0.16em] text-[#74C8FF]/88 uppercase">
                          <Sparkles className="h-2.5 w-2.5 text-[#35B8FF]" aria-hidden="true" />
                          <span>Danh hiệu Icon</span>
                        </span>
                        <p
                          className={`mt-0.5 line-clamp-2 font-display text-[15px] font-bold italic leading-[1.18] ${
                            displayTitle ? 'text-[#A8DCFF]' : 'text-[#A8DCFF]/48'
                          }`}
                        >
                          {displayTitle
                            ? `“${displayTitle}”`
                            : invitation
                            ? 'Chưa đặt danh hiệu'
                            : '[Danh hiệu Icon tự chọn]'}
                        </p>
                      </div>

                      {/* 3. Người thân đi cùng */}
                      <div className="py-2">
                        <span className="flex items-center gap-1.5 font-mono text-[9px] tracking-[0.16em] text-[#74C8FF]/88 uppercase">
                          <Users className="h-2.5 w-2.5 text-[#35B8FF]" aria-hidden="true" />
                          <span>Người thân đi cùng</span>
                        </span>
                        {!invitation ? (
                          <p className="mt-0.5 text-[13px] leading-snug text-[#A8DCFF]/52">
                            [Số lượng &amp; tên người thân]
                          </p>
                        ) : invitation.attendance === 'no' ? (
                          <p className="mt-0.5 font-display text-[14px] font-bold italic text-[#D2E0F2]">
                            Không tham dự
                          </p>
                        ) : !hasCompanions ? (
                          <p className="mt-0.5 font-display text-[14px] font-bold italic text-[#E1EFFF]">
                            Đi một mình (0)
                          </p>
                        ) : (
                          <div className="mt-1 space-y-1">
                            <p className="font-display text-[13.5px] font-bold italic leading-tight text-white">
                              {companionPasses.length} người thân · Bấm để xem thiệp
                            </p>
                            <div className="flex flex-wrap items-center gap-1.5">
                              {companionPasses.map((comp) => (
                                <button
                                  key={`${comp.index}-${comp.name}`}
                                  type="button"
                                  onPointerDown={(e) => e.stopPropagation()}
                                  onClick={() => onSelectCompanion(comp.index)}
                                  title={`Mở thiệp mời của ${comp.name}`}
                                  className="group inline-flex min-h-[28px] max-w-[132px] items-center gap-1 border border-[#35B8FF]/55 bg-[#126BFF]/24 px-2 py-1 text-[11px] font-semibold leading-tight text-[#EBF6FF] touch-manipulation transition-colors hover:border-[#EBF6FF] hover:bg-[#126BFF]/46 hover:text-white active:scale-[0.98] cursor-pointer"
                                >
                                  <span className="truncate">{comp.name}</span>
                                  <ArrowUpRight className="h-3 w-3 shrink-0 text-[#74C8FF] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* 4 & 5. Số bàn + Số ghế */}
                      <div className="grid grid-cols-2 divide-x divide-[#35B8FF]/18 py-2">
                        <div className="min-w-0 pr-3">
                          <span className="flex items-center gap-1 font-mono text-[9px] tracking-[0.15em] text-[#74C8FF]/88 uppercase">
                            <LayoutGrid className="h-2.5 w-2.5 text-[#35B8FF]" aria-hidden="true" />
                            <span>Số bàn</span>
                          </span>
                          <p
                            className={`mt-0.5 truncate font-display text-[15.5px] font-extrabold italic leading-tight ${
                              displayTable ? 'text-white' : 'text-[#A8DCFF]/50'
                            }`}
                          >
                            {displayTable || (invitation ? 'Chờ xếp' : '[Số bàn]')}
                          </p>
                        </div>

                        <div className="min-w-0 pl-3">
                          <span className="flex items-center gap-1 font-mono text-[9px] tracking-[0.15em] text-[#74C8FF]/88 uppercase">
                            <Armchair className="h-2.5 w-2.5 text-[#35B8FF]" aria-hidden="true" />
                            <span>Số ghế</span>
                          </span>
                          <p
                            className={`mt-0.5 truncate font-display text-[15.5px] font-extrabold italic leading-tight ${
                              displaySeat ? 'text-white' : 'text-[#A8DCFF]/50'
                            }`}
                          >
                            {displaySeat || (invitation ? 'Chờ xếp' : '[Số ghế]')}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 2 Dummy Text Paragraphs filling the space below the portrait */}
          <div className="flex flex-1 flex-col justify-center gap-1.5 border-t border-[#35B8FF]/20 pt-2">
            <p className="line-clamp-3 text-[16px] leading-[1.42] text-[#DCEBFF]/88">
              [Đoạn nội dung mẫu 1: Lời nhắn chào mừng hoặc thông điệp ngắn dành riêng cho khách mời tham dự đêm tiệc XBOT Year End Party 2026.]
            </p>
            <p className="line-clamp-3 text-[16px] leading-[1.42] text-[#A8DCFF]/75">
              [Đoạn nội dung mẫu 2: Ghi chú bổ sung về khung giờ check-in, dress code hoặc lưu ý quan trọng trước khi sự kiện bắt đầu.]
            </p>
          </div>
        </div>

        {/* Bottom CTA row */}
        <div className="flex items-center justify-between gap-3 border-t border-[#35B8FF]/20 pt-3">
          <p className="truncate text-[11px] font-medium text-[#A8DCFF]/85">
            {invitation
              ? 'Hẹn gặp bạn tại đêm tiệc XBOT 2026.'
              : 'Đăng nhập để đồng bộ thông tin thiệp mời của bạn.'}
          </p>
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
