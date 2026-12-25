import { Check, RotateCw, Search, Share2, SlidersHorizontal } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GuestLookupModal, type ModalTab } from './components/GuestLookupModal';
import { InvitationCard } from './components/InvitationCard';
import { AuthProvider } from './context/AuthContext';
import { buildInvitationShareUrl, getInvitationById } from './lib/invitationService';
import type { CardSide, InvitationRecord } from './types/invitation';

function readInitialPassIdFromUrl(): string | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  return params.get('id') || params.get('passId') || params.get('code');
}

function syncUrlPassId(passId: string | null) {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  url.searchParams.delete('passId');
  url.searchParams.delete('code');
  if (passId) {
    url.searchParams.set('id', passId);
  } else {
    url.searchParams.delete('id');
  }
  window.history.replaceState({}, '', url.toString());
}

function InvitationStudio() {
  const [side, setSide] = useState<CardSide>('front');
  const [invitation, setInvitation] = useState<InvitationRecord | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalTab, setModalTab] = useState<ModalTab>('lookup');

  const loadInvitation = useCallback(async (passId: string): Promise<boolean> => {
    setIsLoading(true);
    setNotice(null);
    try {
      const record = await getInvitationById(passId);
      if (record) {
        setInvitation(record);
        setSide('front');
        syncUrlPassId(record.passId);
        return true;
      }
      setInvitation(null);
      setNotice(`Không tìm thấy thiệp mời với mã "${passId}".`);
      return false;
    } catch {
      setNotice('Không thể tải dữ liệu khách mời từ Firebase.');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const initialId = readInitialPassIdFromUrl();
    if (initialId) {
      void loadInvitation(initialId);
    }
  }, [loadInvitation]);

  const handleFlip = useCallback((nextSide?: CardSide) => {
    setSide((prev) => nextSide ?? (prev === 'front' ? 'back' : 'front'));
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (modalOpen || e.repeat) return;
      const active = document.activeElement;
      if (
        active &&
        (active.tagName === 'INPUT' ||
          active.tagName === 'TEXTAREA' ||
          active.tagName === 'SELECT')
      ) {
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setSide('back');
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setSide('front');
      } else if (e.key === ' ') {
        e.preventDefault();
        handleFlip();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleFlip, modalOpen]);

  const handleCopyLink = async () => {
    if (!invitation) return;
    const shareUrl = buildInvitationShareUrl(invitation.passId);
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setNotice(`Link thiệp mời: ${shareUrl}`);
    }
  };

  const handleInvitationApplied = (record: InvitationRecord) => {
    setInvitation(record);
    setSide('front');
    setNotice(null);
    syncUrlPassId(record.passId);
  };

  const handleClearInvitation = () => {
    setInvitation(null);
    setNotice(null);
    syncUrlPassId(null);
  };

  return (
    <div className="relative flex h-dvh w-full max-w-[100vw] flex-col items-center justify-center overflow-hidden bg-[#F4F3EF] px-3 py-4 text-[#14171F]">
      <AmbientBackdrop />

      <main className="relative z-20 flex h-full w-full flex-col items-center justify-center gap-3 overflow-hidden">
        {notice && (
          <div className="flex max-w-[460px] items-center gap-2 border border-[#081228]/15 bg-white/90 px-3.5 py-2 text-xs text-[#3A4A66] shadow-sm backdrop-blur-sm">
            <span className="truncate">{notice}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="ml-auto font-mono text-[10px] font-semibold text-[#126BFF] uppercase cursor-pointer"
            >
              Đóng
            </button>
          </div>
        )}

        <InvitationCard
          side={side}
          invitation={invitation}
          isLoading={isLoading}
          onFlip={handleFlip}
        />

        {/* Minimal studio control strip below card */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => handleFlip()}
            className="flex h-9 items-center gap-1.5 border border-[#081228]/16 bg-white/90 px-3.5 text-[11.5px] font-semibold text-[#081228] shadow-sm backdrop-blur-sm transition-colors hover:border-[#126BFF] hover:text-[#126BFF] cursor-pointer whitespace-nowrap"
          >
            <RotateCw className="h-3.5 w-3.5" />
            <span>{side === 'front' ? 'Lật mặt sau' : 'Lật mặt trước'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setModalTab('lookup');
              setModalOpen(true);
            }}
            className="flex h-9 items-center gap-1.5 border border-[#081228]/16 bg-white/90 px-3.5 text-[11.5px] font-medium text-[#3A4A66] shadow-sm backdrop-blur-sm transition-colors hover:border-[#126BFF] hover:text-[#081228] cursor-pointer whitespace-nowrap"
          >
            <Search className="h-3.5 w-3.5 text-[#126BFF]" />
            <span>{invitation ? invitation.passId : 'Tra cứu mã mời'}</span>
          </button>

          {invitation && (
            <button
              type="button"
              onClick={() => void handleCopyLink()}
              className="flex h-9 items-center gap-1.5 border border-[#126BFF]/35 bg-[#126BFF] px-3.5 text-[11.5px] font-semibold text-white shadow-sm transition-colors hover:bg-[#0D59DB] cursor-pointer whitespace-nowrap"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
              <span>{copied ? 'Đã sao chép' : 'Chia sẻ'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setModalTab('manage');
              setModalOpen(true);
            }}
            className="flex h-9 items-center gap-1.5 border border-[#081228]/16 bg-white/90 px-3 text-[11.5px] font-medium text-[#3A4A66] shadow-sm backdrop-blur-sm transition-colors hover:border-[#081228]/40 hover:text-[#081228] cursor-pointer whitespace-nowrap"
            aria-label="Quản lý khách mời"
            title="Quản lý khách mời"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Quản lý</span>
          </button>
        </div>
      </main>

      <GuestLookupModal
        open={modalOpen}
        initialTab={modalTab}
        activeInvitation={invitation}
        onClose={() => setModalOpen(false)}
        onSelectInvitation={loadInvitation}
        onInvitationApplied={handleInvitationApplied}
        onClearInvitation={handleClearInvitation}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <InvitationStudio />
      </AuthProvider>
    </ErrorBoundary>
  );
}
