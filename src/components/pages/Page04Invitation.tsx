import { ArrowRight, CheckCircle2, Clock, Heart, Users } from 'lucide-react';
import { EDITORIAL_ASSETS } from '../../data/editorialAssets';
import { INVITATION_COPY } from '../../data/eventContent';
import type { InvitationRecord } from '../../types/invitation';
import {
  Barcode,
  EditorialPortrait,
  PageFolioHeader,
} from '../MagazineChrome';

interface Page04InvitationProps {
  invitation: InvitationRecord | null;
  isLoading: boolean;
  onFlipToDetails: () => void;
}

export function Page04Invitation({
  invitation,
  isLoading,
  onFlipToDetails,
}: Page04InvitationProps) {
  const ribbonGuestText = invitation?.fullName
    ? invitation.fullName.toUpperCase()
    : 'XBOT ICON 2026';

  const displayName = invitation?.fullName || '[HỌ VÀ TÊN]';
  const displayDept = invitation?.department || '[Bộ phận / Phòng ban]';
  const displayTitle = invitation?.iconicTitle || '';
  const displayPassId = invitation?.passId || 'XBT-2026-XXXXXX';

  const companionText = invitation
    ? invitation.attendance === 'no'
      ? 'Không tham dự'
      : invitation.guestCount > 0
      ? invitation.guestNames.length > 0
        ? `${invitation.guestCount} người · ${invitation.guestNames.join(', ')}`
        : `${invitation.guestCount} người thân`
      : 'Đi một mình (0)'
    : '[Số lượng & tên người thân]';

  const quoteLabel =
    invitation?.attendance === 'no' && !invitation.signatureQuote && invitation.declineReason
      ? 'Lý do vắng mặt'
      : 'Quote 2026';

  const quoteText = invitation
    ? invitation.signatureQuote ||
      (invitation.attendance === 'no' ? invitation.declineReason : '') ||
      'Chưa chia sẻ câu nói 2026.'
    : '[Câu chia sẻ / quote 2026 từ form đăng ký]';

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
      <PageFolioHeader pageNumber="01" sectionTitle="Mặt Trước · Thư Mời" align="left" />

      <div className="relative z-10 mt-4 flex flex-1 flex-col justify-between">
        {/* Headline */}
        <div>
          <p className="font-mono text-[10px] tracking-[0.22em] text-[#35B8FF] uppercase">
            {invitation ? 'Thư mời cá nhân hóa · VIP' : 'Thư mời VIP · Chờ gắn dữ liệu'}
          </p>
          <h2 className="mt-1 font-display text-[30px] font-black italic leading-[0.98] chrome-headline uppercase">
            {INVITATION_COPY.headline}
          </h2>
        </div>

        {/* Editorial split: Portrait + Registration Form Fields */}
        <div className="grid h-[396px] grid-cols-12 items-stretch gap-4">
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
              className="min-h-0 flex-1 w-full"
            />
          </div>

          <div className="col-span-7 flex min-w-0 flex-col justify-between py-0.5">
            {isLoading ? (
              <div className="space-y-3 pt-2" aria-label="Đang tải dữ liệu đăng ký">
                <div className="h-3 w-28 animate-pulse bg-[#35B8FF]/20" />
                <div className="h-7 w-4/5 animate-pulse bg-white/15" />
                <div className="h-4 w-3/5 animate-pulse bg-[#A8DCFF]/15" />
                <div className="h-12 w-full animate-pulse bg-white/10" />
                <div className="h-12 w-full animate-pulse bg-white/10" />
              </div>
            ) : (
              <>
                {/* Primary Guest Identity Block */}
                <div className="space-y-1.5 border-b border-[#35B8FF]/22 pb-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[8.5px] tracking-[0.18em] text-[#A8DCFF]/80 uppercase">
                      Khách mời
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 border px-1.5 py-0.5 font-mono text-[8.5px] font-semibold tracking-[0.08em] uppercase whitespace-nowrap ${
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
                            {invitation.guestCount > 0
                              ? `Tham dự · +${invitation.guestCount}`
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

                  <p
                    className={`line-clamp-2 font-display text-[20px] font-black italic leading-[1.06] ${
                      invitation ? 'text-white' : 'text-white/55'
                    }`}
                  >
                    {displayName}
                  </p>

                  <div className="flex items-baseline gap-1.5 text-[11px]">
                    <span className="font-mono text-[8.5px] tracking-[0.14em] text-[#74C8FF]/85 uppercase shrink-0">
                      Bộ phận:
                    </span>
                    <span
                      className={`truncate font-medium ${
                        invitation ? 'text-[#CBE8FF]' : 'text-[#A8DCFF]/55'
                      }`}
                    >
                      {displayDept}
                    </span>
                  </div>
                </div>

                {/* Structured Form Fields */}
                <div className="space-y-2 py-1">
                  {/* Danh hiệu Icon */}
                  <div className="border-b border-[#35B8FF]/16 pb-1.5">
                    <span className="block font-mono text-[8.5px] tracking-[0.16em] text-[#A8DCFF]/72 uppercase">
                      Danh hiệu Icon
                    </span>
                    <p
                      className={`mt-0.5 truncate font-display text-[12px] font-bold italic ${
                        displayTitle ? 'text-[#74C8FF]' : 'text-[#A8DCFF]/48'
                      }`}
                    >
                      {displayTitle
                        ? `“${displayTitle}”`
                        : invitation
                        ? 'Chưa đặt danh hiệu'
                        : '[Danh hiệu Icon tự chọn]'}
                    </p>
                  </div>

                  {/* Người thân đi cùng */}
                  <div className="border-b border-[#35B8FF]/16 pb-1.5">
                    <span className="flex items-center gap-1 font-mono text-[8.5px] tracking-[0.16em] text-[#A8DCFF]/72 uppercase">
                      <Users className="h-2.5 w-2.5 text-[#35B8FF]" aria-hidden="true" />
                      <span>Người thân đi cùng</span>
                    </span>
                    <p
                      className={`mt-0.5 line-clamp-2 text-[11px] leading-snug ${
                        invitation ? 'text-[#E1EFFF]' : 'text-[#A8DCFF]/52'
                      }`}
                    >
                      {companionText}
                    </p>
                  </div>

                  {/* Quote / Lý do vắng mặt */}
                  <div className="border-l-2 border-[#35B8FF]/55 pl-2.5">
                    <span className="block font-mono text-[8px] tracking-[0.16em] text-[#35B8FF] uppercase">
                      {quoteLabel}
                    </span>
                    <p
                      className={`mt-0.5 line-clamp-2 text-[11px] italic leading-snug ${
                        invitation ? 'text-[#E6F1FF]/90' : 'text-[#A8DCFF]/50'
                      }`}
                    >
                      {invitation?.signatureQuote ? `“${quoteText}”` : quoteText}
                    </p>
                  </div>
                </div>

                {/* Compact Highlights Strip */}
                <div className="grid grid-cols-3 gap-1.5 border-t border-[#35B8FF]/20 pt-2 text-[9px]">
                  {INVITATION_COPY.highlights.map((item) => (
                    <div key={item.index} className="min-w-0">
                      <span className="font-mono text-[#35B8FF] tabular-nums">{item.index}.</span>
                      <span className="ml-1 font-display font-bold italic text-white uppercase">
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Pass ID + Barcode */}
                <div className="flex items-end justify-between gap-2 border-t border-[#35B8FF]/20 pt-2">
                  <div className="min-w-0">
                    <span className="block font-mono text-[8px] tracking-[0.18em] text-[#A8DCFF]/70 uppercase">
                      Mã vé / Icon Pass
                    </span>
                    <span
                      className={`block truncate font-mono text-[11px] font-semibold tracking-[0.08em] tabular-nums ${
                        invitation?.passId ? 'text-white' : 'text-[#A8DCFF]/58'
                      }`}
                    >
                      {displayPassId}
                    </span>
                  </div>
                  <Barcode digits={displayPassId} compact />
                </div>
              </>
            )}
          </div>
        </div>

        {/* Bottom CTA row */}
        <div className="flex items-center justify-between gap-3 border-t border-[#35B8FF]/20 pt-3">
          <p className="truncate text-[10.5px] text-[#A8DCFF]/82">
            {invitation
              ? invitation.email || 'Lật mặt sau để xem lịch trình & địa điểm.'
              : 'Bấm "Mở thiệp của tôi" bên dưới để tải từ Firebase.'}
          </p>
          <button
            type="button"
            onClick={onFlipToDetails}
            className="group flex h-11 items-center justify-center gap-2 border border-[#74C8FF] bg-gradient-to-r from-[#126BFF] to-[#35B8FF] px-4 font-display text-[11px] font-extrabold italic tracking-[0.09em] text-white uppercase shadow-[0_0_20px_rgba(18,107,255,0.58)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_0_28px_rgba(53,184,255,0.8)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Chi Tiết Sự Kiện</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </div>
  );
}
