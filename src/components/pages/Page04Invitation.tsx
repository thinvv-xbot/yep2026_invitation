import { ArrowRight, CheckCircle2, Heart } from 'lucide-react';
import { EDITORIAL_ASSETS, type EditorialAssetSlot } from '../../data/editorialAssets';
import { INVITATION_COPY } from '../../data/eventContent';
import type { InvitationRecord } from '../../types/invitation';
import {
  Barcode,
  EditorialPortrait,
  PageFolioHeader,
  PixelAccent,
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
  const portraitAsset: EditorialAssetSlot = invitation?.photoUrl
    ? {
        ...EDITORIAL_ASSETS.invitationPortrait,
        status: 'ready',
        src: invitation.photoUrl,
        alt: `Ảnh chân dung ${invitation.fullName}`,
      }
    : EDITORIAL_ASSETS.invitationPortrait;

  const ribbonGuestText = invitation?.fullName
    ? invitation.fullName.toUpperCase()
    : 'ĐẾN DỰ CÙNG XBOT';

  return (
    <div className="printed-page page-surface flex flex-col p-6">
      <PageFolioHeader pageNumber="01" sectionTitle="Mặt Trước · Thư Mời" align="left" />

      <div className="relative z-10 mt-4 flex flex-1 flex-col justify-between">
        {/* Headline */}
        <div>
          <p className="font-mono text-[10px] tracking-[0.22em] text-[#35B8FF] uppercase">
            {invitation ? 'Thư mời cá nhân hóa · VIP' : 'Thư mời riêng · Quyền lợi VIP'}
          </p>
          <h2 className="mt-1 font-display text-[30px] font-black italic leading-[0.98] chrome-headline uppercase">
            {INVITATION_COPY.headline}
          </h2>
        </div>

        {/* Editorial split: Portrait + Guest/Invitation details */}
        <div className="grid h-[392px] grid-cols-12 items-stretch gap-4">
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
              <div className="space-y-3 pt-2" aria-label="Đang tải dữ liệu khách mời">
                <div className="h-3 w-24 animate-pulse bg-[#35B8FF]/20" />
                <div className="h-6 w-4/5 animate-pulse bg-white/15" />
                <div className="h-4 w-3/5 animate-pulse bg-[#A8DCFF]/15" />
                <div className="mt-4 h-12 w-full animate-pulse bg-white/10" />
              </div>
            ) : invitation ? (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[9px] tracking-[0.18em] text-[#A8DCFF]/80 uppercase">
                    Khách mời
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 border px-1.5 py-0.5 font-mono text-[8.5px] font-semibold tracking-[0.1em] uppercase whitespace-nowrap ${
                      invitation.attendance === 'yes'
                        ? 'border-[#35B8FF]/55 bg-[#126BFF]/22 text-[#CBE8FF]'
                        : 'border-[#BFD4EC]/30 bg-white/[0.06] text-[#C8D7EC]'
                    }`}
                  >
                    {invitation.attendance === 'yes' ? (
                      <>
                        <CheckCircle2 className="h-2.5 w-2.5 text-[#35B8FF]" />
                        <span>Tham dự</span>
                      </>
                    ) : (
                      <>
                        <Heart className="h-2.5 w-2.5 text-[#A8DCFF]" />
                        <span>Gửi lời chúc</span>
                      </>
                    )}
                  </span>
                </div>

                <div>
                  <p className="line-clamp-2 font-display text-[20px] font-black italic leading-[1.08] text-white">
                    {invitation.fullName}
                  </p>
                  <p className="mt-1 truncate text-[11.5px] font-medium text-[#A8DCFF]">
                    {invitation.department}
                  </p>
                  {invitation.iconicTitle && (
                    <p className="mt-1 truncate font-display text-[11.5px] font-bold italic tracking-[0.03em] text-[#74C8FF]">
                      &ldquo;{invitation.iconicTitle}&rdquo;
                    </p>
                  )}
                </div>

                {invitation.signatureQuote ? (
                  <p className="line-clamp-2 border-l-2 border-[#35B8FF]/60 pl-2.5 text-[11px] italic leading-relaxed text-[#E1EFFF]/88">
                    &ldquo;{invitation.signatureQuote}&rdquo;
                  </p>
                ) : (
                  <p className="text-[11.5px] leading-[1.52] text-[#D4E8FF]/84">
                    {INVITATION_COPY.intro}
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-3 text-[12.5px] leading-[1.6] text-[#E6F1FF]/92">
                <p className="font-medium text-white">{INVITATION_COPY.intro}</p>
                <p className="text-[#D4E8FF]/85">{INVITATION_COPY.body}</p>
              </div>
            )}

            <div className="space-y-2 border-t border-[#35B8FF]/22 pt-2.5">
              {INVITATION_COPY.highlights.map((item) => (
                <div
                  key={item.index}
                  className="flex items-baseline justify-between gap-2 border-b border-[#35B8FF]/16 pb-1.5 text-[11px]"
                >
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-[9.5px] text-[#35B8FF] tabular-nums">
                      {item.index}.
                    </span>
                    <span className="font-display font-bold italic tracking-[0.04em] text-white uppercase whitespace-nowrap">
                      {item.label}
                    </span>
                  </div>
                  <span className="text-[10.5px] text-[#A8DCFF]/85 text-right">
                    {item.detail}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-end justify-between gap-2 pt-1">
              {invitation ? (
                <>
                  <div className="min-w-0">
                    <span className="block font-mono text-[8px] tracking-[0.18em] text-[#A8DCFF]/65 uppercase">
                      Mã mời
                    </span>
                    <span className="block truncate font-mono text-[10.5px] font-semibold tracking-[0.08em] text-white tabular-nums">
                      {invitation.passId}
                    </span>
                  </div>
                  <Barcode digits={invitation.passId} compact />
                </>
              ) : (
                <div className="ml-auto">
                  <PixelAccent />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom CTA row */}
        <div className="flex items-center justify-between gap-3 border-t border-[#35B8FF]/20 pt-3">
          <p className="truncate text-[11px] text-[#A8DCFF]/85">
            {invitation
              ? 'Lật mặt sau để xem lịch trình & địa điểm.'
              : 'Mặt sau: thời gian, địa điểm & trang phục.'}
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
