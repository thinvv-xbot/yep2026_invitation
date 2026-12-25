import { AlertCircle, Loader2, LogIn } from 'lucide-react';
import { EVENT_CONFIG } from '../data/eventContent';

interface SignInGateProps {
  isSigningIn: boolean;
  authError: string | null;
  onSignIn: () => void;
}

export function SignInGate({ isSigningIn, authError, onSignIn }: SignInGateProps) {
  return (
    <section
      aria-label="Đăng nhập để xem thiệp mời"
      className="relative w-full max-w-[400px] overflow-hidden border border-[#081228]/14 bg-[#FBFBFD] shadow-[0_32px_70px_-24px_rgba(5,13,44,0.28)]"
    >
      {/* Top editorial masthead band */}
      <div className="relative flex items-center justify-between border-b border-[#081228]/12 bg-[#071026] px-6 py-3.5 text-white">
        <span className="font-mono text-[9.5px] font-medium tracking-[0.22em] text-[#35B8FF] uppercase">
          {EVENT_CONFIG.magazineTitle}
        </span>
        <span className="font-mono text-[9.5px] tracking-[0.18em] text-white/70 uppercase">
          {EVENT_CONFIG.edition}
        </span>
      </div>

      {/* Main content */}
      <div className="relative px-7 py-9 text-center">
        <p className="font-mono text-[10px] font-semibold tracking-[0.24em] text-[#126BFF] uppercase">
          {EVENT_CONFIG.issueTitle}
        </p>

        <h1 className="mt-2 font-display text-[28px] leading-[1.05] font-black italic tracking-[0.02em] text-[#081228] uppercase">
          {EVENT_CONFIG.eventName}
        </h1>

        <div className="mx-auto my-5 h-[2px] w-12 bg-[#126BFF]" />

        <p className="text-[13px] leading-relaxed text-[#43536E]">
          Vui lòng đăng nhập bằng tài khoản Google đã điền form đăng ký để mở thiệp mời cá nhân của bạn.
        </p>

        {authError && (
          <div className="mt-4 flex items-start gap-2 border border-rose-200 bg-rose-50 px-3 py-2.5 text-left text-[11.5px] leading-snug text-rose-700">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{authError}</span>
          </div>
        )}

        <button
          type="button"
          disabled={isSigningIn}
          onClick={onSignIn}
          className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 bg-[#126BFF] px-5 font-display text-[12px] font-extrabold italic tracking-[0.1em] text-white uppercase shadow-[0_12px_24px_-12px_rgba(18,107,255,0.65)] transition-colors hover:bg-[#0D59DB] disabled:opacity-70 cursor-pointer"
        >
          {isSigningIn ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <LogIn className="h-4 w-4" />
          )}
          <span>{isSigningIn ? 'Đang đăng nhập...' : 'Đăng nhập bằng Google'}</span>
        </button>

        <p className="mt-4 font-mono text-[9.5px] tracking-[0.14em] text-[#7A889E] uppercase">
          Thiệp mời điện tử bảo mật · Chỉ chủ sở hữu mới xem được
        </p>
      </div>
    </section>
  );
}
