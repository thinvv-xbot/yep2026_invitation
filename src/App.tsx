import {
  Check,
  Loader2,
  LogOut,
  RotateCw,
  Search,
  Share2,
  SlidersHorizontal,
  Ticket,
  User,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GuestLookupModal, type ModalTab } from './components/GuestLookupModal';
import { InvitationCard } from './components/InvitationCard';
import { SignInGate } from './components/SignInGate';
import { AuthProvider, useAuth } from './context/AuthContext';
import { getCompanionPasses } from './lib/companions';
import {
  buildInvitationShareUrl,
  getRegistrationByUserId,
  listManagedRegistrations,
  lookupRegistration,
  type LookupRegistrationResult,
} from './lib/invitationService';
import type { CardSide, InvitationRecord } from './types/invitation';

function readInitialIdentifierFromUrl(): string | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  return params.get('uid') || params.get('id') || params.get('passId') || params.get('code');
}

function syncUrlUid(userId: string | null) {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  url.searchParams.delete('id');
  url.searchParams.delete('passId');
  url.searchParams.delete('code');
  if (userId) {
    url.searchParams.set('uid', userId);
  } else {
    url.searchParams.delete('uid');
  }
  window.history.replaceState({}, '', url.toString());
}

function InvitationStudio() {
  const {
    user,
    authReady,
    isAdmin,
    isSigningIn,
    authError,
    clearAuthError,
    signInWithGoogle,
    signOutUser,
  } = useAuth();

  const [side, setSide] = useState<CardSide>('front');
  const [invitation, setInvitation] = useState<InvitationRecord | null>(null);
  const [activeCompanionIndex, setActiveCompanionIndex] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalTab, setModalTab] = useState<ModalTab>('lookup');

  const initialUrlIdRef = useRef<string | null>(readInitialIdentifierFromUrl());
  const autoLoadedUidRef = useRef<string | null>(null);

  const companionPasses = useMemo(
    () => getCompanionPasses(invitation),
    [invitation]
  );

  useEffect(() => {
    setActiveCompanionIndex(null);
  }, [invitation?.userId, companionPasses.length]);

  const handleSelectCompanion = useCallback((index: number | null) => {
    setActiveCompanionIndex(index);
    setSide('front');
  }, []);

  useEffect(() => {
    if (authError) {
      setNotice(authError);
    }
  }, [authError]);

  // Close modal immediately if user signs out or is not admin
  useEffect(() => {
    if (!isAdmin && modalOpen) {
      setModalOpen(false);
    }
  }, [isAdmin, modalOpen]);

  const performLookup = useCallback(
    async (identifier: string): Promise<LookupRegistrationResult> => {
      if (!isAdmin) {
        return { status: 'permission_denied' };
      }
      setIsLoading(true);
      setNotice(null);
      clearAuthError();
      try {
        const result = await lookupRegistration(identifier);
        if (result.status === 'found') {
          setInvitation(result.record);
          setSide('front');
          syncUrlUid(result.record.userId);
        } else if (result.status === 'permission_denied') {
          setNotice(
            'Tài khoản không có quyền tra cứu mã thiệp này. Vui lòng kiểm tra firestore.rules.'
          );
        } else {
          setNotice(`Không tìm thấy đăng ký với mã "${identifier}".`);
        }
        return result;
      } catch {
        setNotice('Không thể tải dữ liệu khách mời từ Firestore.');
        return { status: 'not_found' };
      } finally {
        setIsLoading(false);
      }
    },
    [clearAuthError, isAdmin]
  );

  // Only verified admin can open another guest's ?uid=... / ?passId=... link
  useEffect(() => {
    if (!authReady || !isAdmin) return;
    const initialId = initialUrlIdRef.current;
    if (!initialId) return;
    initialUrlIdRef.current = null;
    void performLookup(initialId);
  }, [authReady, isAdmin, performLookup]);

  // Auto-load signed-in user's own registration (or latest record for admin)
  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      autoLoadedUidRef.current = null;
      setInvitation(null);
      syncUrlUid(null);
      return;
    }
    if (autoLoadedUidRef.current === user.uid) return;
    if (isAdmin && initialUrlIdRef.current) return;
    if (invitation && invitation.userId === user.uid) {
      autoLoadedUidRef.current = user.uid;
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    setNotice(null);

    void getRegistrationByUserId(user.uid)
      .then(async (result) => {
        if (cancelled) return;
        autoLoadedUidRef.current = user.uid;

        if (result.status === 'found') {
          setInvitation(result.record);
          setSide('front');
          syncUrlUid(isAdmin ? result.record.userId : null);
          return;
        }
        if (isAdmin) {
          const allRecords = await listManagedRegistrations(user.uid, true);
          if (cancelled) return;
          if (allRecords.length > 0) {
            setInvitation(allRecords[0]);
            setSide('front');
            syncUrlUid(allRecords[0].userId);
            return;
          }
        }
        if (result.status === 'permission_denied') {
          setNotice(
            `[permission-denied] Không đọc được registrations/${user.uid} (email: ${user.email}, verified: ${user.emailVerified}).`
          );
          return;
        }
        if (!invitation) {
          setNotice(
            isAdmin
              ? `Đã đăng nhập Admin (${user.email}) nhưng chưa đọc được đơn nào từ database.`
              : `Tài khoản ${user.email || user.uid} chưa có dữ liệu đăng ký.`
          );
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          const msg = err instanceof Error ? err.message : String(err);
          setNotice(`Lỗi đọc Firestore: ${msg}`);
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [authReady, user, isAdmin, invitation]);

  const handleFlip = useCallback((nextSide?: CardSide) => {
    setSide((prev) => nextSide ?? (prev === 'front' ? 'back' : 'front'));
  }, []);

  useEffect(() => {
    if (!authReady || !user) return;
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
  }, [authReady, user, handleFlip, modalOpen]);

  const handleCopyLink = async () => {
    if (!invitation || !isAdmin) return;
    const shareUrl = buildInvitationShareUrl(invitation.userId);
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
    syncUrlUid(isAdmin ? record.userId : null);
  };

  const handleClearInvitation = () => {
    setInvitation(null);
    setNotice(null);
    syncUrlUid(null);
  };

  const handleSignOut = async () => {
    setNotice(null);
    setInvitation(null);
    autoLoadedUidRef.current = null;
    syncUrlUid(null);
    await signOutUser();
  };

  return (
    <div className="relative flex h-dvh w-full max-w-[100vw] flex-col items-center justify-center overflow-hidden bg-[#F4F3EF] pt-[max(0.75rem,env(safe-area-inset-top))] pr-[max(0.75rem,env(safe-area-inset-right))] pb-[max(0.875rem,env(safe-area-inset-bottom))] pl-[max(0.75rem,env(safe-area-inset-left))] text-[#14171F]">
      <AmbientBackdrop />

      <main className="relative z-20 flex h-full w-full flex-col items-center justify-center gap-3 overflow-hidden">
        {!authReady ? (
          <div className="flex flex-col items-center gap-2.5 border border-[#081228]/12 bg-white/90 px-6 py-5 text-xs text-[#43536E] shadow-sm backdrop-blur-sm">
            <Loader2 className="h-5 w-5 animate-spin text-[#126BFF]" />
            <span className="font-mono text-[10px] tracking-[0.18em] uppercase">
              Đang kiểm tra đăng nhập...
            </span>
          </div>
        ) : !user ? (
          <SignInGate
            isSigningIn={isSigningIn}
            authError={authError}
            onSignIn={() => void signInWithGoogle()}
          />
        ) : (
          <>
            {notice && (
              <div className="flex max-w-[460px] items-center gap-2 border border-[#081228]/15 bg-white/92 px-3.5 py-2 text-xs text-[#3A4A66] shadow-sm backdrop-blur-sm">
                <span className="min-w-0 flex-1">{notice}</span>
                <button
                  type="button"
                  onClick={() => setNotice(null)}
                  className="shrink-0 font-mono text-[10px] font-semibold text-[#126BFF] uppercase cursor-pointer"
                >
                  Đóng
                </button>
              </div>
            )}

            {companionPasses.length > 0 && (
              <div
                className="flex max-w-full flex-wrap items-center justify-center gap-1.5"
                role="tablist"
                aria-label="Chọn thiệp mời nhân viên hoặc người thân đi cùng"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeCompanionIndex === null}
                  onClick={() => handleSelectCompanion(null)}
                  className={`flex h-9 sm:h-8 items-center gap-1.5 border px-3 text-[11.5px] font-semibold shadow-sm touch-manipulation transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap ${
                    activeCompanionIndex === null
                      ? 'border-[#081228] bg-[#081228] text-white'
                      : 'border-[#081228]/16 bg-white/90 text-[#3A4A66] hover:border-[#126BFF] hover:text-[#081228]'
                  }`}
                >
                  <User className="h-3.5 w-3.5 shrink-0" />
                  <span>Thiệp nhân viên</span>
                </button>

                {companionPasses.map((comp) => {
                  const isActive = activeCompanionIndex === comp.index;
                  return (
                    <button
                      key={`${comp.index}-${comp.name}`}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleSelectCompanion(comp.index)}
                      title={`Xem thiệp mời của ${comp.name}`}
                      className={`flex h-9 sm:h-8 max-w-[205px] items-center gap-1.5 border px-3 text-[11.5px] font-semibold shadow-sm touch-manipulation transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap ${
                        isActive
                          ? 'border-[#126BFF] bg-[#126BFF] text-white shadow-[0_6px_16px_-6px_rgba(18,107,255,0.65)]'
                          : 'border-[#126BFF]/28 bg-white/92 text-[#0D3E8A] hover:border-[#126BFF] hover:bg-[#126BFF]/8'
                      }`}
                    >
                      <Ticket className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">
                        {companionPasses.length > 1
                          ? `Người thân ${comp.index + 1}: ${comp.name}`
                          : `Người thân: ${comp.name}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <InvitationCard
              side={side}
              invitation={invitation}
              isLoading={isLoading}
              activeCompanionIndex={activeCompanionIndex}
              onSelectCompanion={handleSelectCompanion}
              onFlip={handleFlip}
            />

            {/* Minimal studio control strip below card */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => handleFlip()}
                className="flex h-10 sm:h-9 items-center gap-1.5 border border-[#081228]/16 bg-white/90 px-4 sm:px-3.5 text-[12px] sm:text-[11.5px] font-semibold text-[#081228] shadow-sm backdrop-blur-sm transition-colors hover:border-[#126BFF] hover:text-[#126BFF] active:scale-[0.98] cursor-pointer whitespace-nowrap"
              >
                <RotateCw className="h-3.5 w-3.5" />
                <span>{side === 'front' ? 'Lật mặt sau' : 'Lật mặt trước'}</span>
              </button>

              {/* Admin-only controls (thinvv.xbot@gmail.com) */}
              {isAdmin && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setModalTab('lookup');
                      setModalOpen(true);
                    }}
                    className="flex h-10 sm:h-9 items-center gap-1.5 border border-[#081228]/16 bg-white/90 px-3.5 text-[12px] sm:text-[11.5px] font-medium text-[#3A4A66] shadow-sm backdrop-blur-sm transition-colors hover:border-[#126BFF] hover:text-[#081228] active:scale-[0.98] cursor-pointer whitespace-nowrap"
                  >
                    <Search className="h-3.5 w-3.5 text-[#126BFF]" />
                    <span>{invitation?.passId || 'Tìm mã thiệp'}</span>
                  </button>

                  {invitation && (
                    <button
                      type="button"
                      onClick={() => void handleCopyLink()}
                      className="flex h-10 sm:h-9 items-center gap-1.5 border border-[#126BFF]/35 bg-[#126BFF] px-3.5 text-[12px] sm:text-[11.5px] font-semibold text-white shadow-sm transition-colors hover:bg-[#0D59DB] active:scale-[0.98] cursor-pointer whitespace-nowrap"
                    >
                      {copied ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Share2 className="h-3.5 w-3.5" />
                      )}
                      <span>{copied ? 'Đã sao chép' : 'Chia sẻ'}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setModalTab('manage');
                      setModalOpen(true);
                    }}
                    className="flex h-10 sm:h-9 items-center gap-1.5 border border-[#081228]/16 bg-white/90 px-3.5 sm:px-3 text-[12px] sm:text-[11.5px] font-medium text-[#3A4A66] shadow-sm backdrop-blur-sm transition-colors hover:border-[#081228]/40 hover:text-[#081228] active:scale-[0.98] cursor-pointer whitespace-nowrap"
                    aria-label="Quản lý đăng ký"
                    title="Quản lý đăng ký"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Quản lý</span>
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="flex h-10 sm:h-9 items-center gap-1.5 border border-[#081228]/16 bg-white/90 px-3.5 sm:px-3 text-[12px] sm:text-[11.5px] font-medium text-[#53647E] shadow-sm backdrop-blur-sm transition-colors hover:border-[#081228]/40 hover:text-[#081228] active:scale-[0.98] cursor-pointer whitespace-nowrap"
                title={`Đăng xuất (${user.email || ''})`}
                aria-label="Đăng xuất"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Đăng xuất</span>
              </button>
            </div>
          </>
        )}
      </main>

      {isAdmin && (
        <GuestLookupModal
          open={modalOpen}
          initialTab={modalTab}
          activeInvitation={invitation}
          onClose={() => setModalOpen(false)}
          onLookup={performLookup}
          onInvitationApplied={handleInvitationApplied}
          onClearInvitation={handleClearInvitation}
        />
      )}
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
