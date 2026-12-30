import {
  AlertCircle,
  Check,
  Copy,
  Edit3,
  ExternalLink,
  Loader2,
  LogOut,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { DEPARTMENTS } from '../data/eventContent';
import { ACTIVE_DATABASE_ID, isPermissionDeniedError } from '../lib/firebase';
import {
  buildInvitationShareUrl,
  deleteRegistration,
  generatePassId,
  listManagedRegistrationsWithStatus,
  REGISTRATIONS_COLLECTION,
  saveRegistration,
  validateRegistrationDraft,
  type LookupRegistrationResult,
} from '../lib/invitationService';
import type { InvitationDraft, InvitationRecord } from '../types/invitation';

export type ModalTab = 'lookup' | 'manage';

interface GuestLookupModalProps {
  open: boolean;
  initialTab: ModalTab;
  activeInvitation: InvitationRecord | null;
  onClose: () => void;
  onLookup: (identifier: string) => Promise<LookupRegistrationResult>;
  onInvitationApplied: (record: InvitationRecord) => void;
  onClearInvitation: () => void;
}

export function GuestLookupModal({
  open,
  initialTab,
  activeInvitation,
  onClose,
  onLookup,
  onInvitationApplied,
  onClearInvitation,
}: GuestLookupModalProps) {
  const { user, authReady, isAdmin, isSigningIn, authError, signInWithGoogle, signOutUser } =
    useAuth();

  const [tab, setTab] = useState<ModalTab>(initialTab);
  const [lookupInput, setLookupInput] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [records, setRecords] = useState<InvitationRecord[]>([]);
  const [recordsLoading, setRecordsLoading] = useState(false);
  const [manageError, setManageError] = useState<string | null>(null);
  const [editingRecord, setEditingRecord] = useState<InvitationRecord | null>(null);
  const [showEditor, setShowEditor] = useState(false);
  const [guestNamesText, setGuestNamesText] = useState('');
  const [draft, setDraft] = useState<InvitationDraft>({
    userId: '',
    email: '',
    fullName: '',
    department: DEPARTMENTS[0],
    attendance: 'yes',
    guestCount: 0,
    guestNames: [],
    declineReason: '',
    iconicTitle: '',
    signatureQuote: '',
    photoDataUrl: '',
    tableNumber: '',
    seatNumber: '',
    passId: '',
  });
  const [draftErrors, setDraftErrors] = useState<Partial<Record<keyof InvitationDraft, string>>>(
    {}
  );
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setLookupInput(activeInvitation?.passId || activeInvitation?.userId || user?.uid || '');
      setLookupError(null);
      setManageError(null);
    }
  }, [open, initialTab, activeInvitation?.passId, activeInvitation?.userId, user?.uid]);

  const loadRecords = useCallback(async () => {
    if (!authReady || !user) return;
    setRecordsLoading(true);
    setManageError(null);
    try {
      const { records: list, listDenied } = await listManagedRegistrationsWithStatus(
        user.uid,
        isAdmin
      );
      setRecords(list);
      if (isAdmin && listDenied) {
        setManageError(
          `Firestore từ chối quyền list trên database "${ACTIVE_DATABASE_ID}". Hãy chắc chắn đã Publish firestore.rules mới (có quyền isAdmin() cho ${user.email}) vào đúng database này trên Firebase Console.`
        );
      }
    } catch {
      setManageError('Không thể tải danh sách đăng ký từ Firestore.');
    } finally {
      setRecordsLoading(false);
    }
  }, [authReady, user, isAdmin]);

  useEffect(() => {
    if (open && tab === 'manage' && authReady && user) {
      void loadRecords();
    }
  }, [open, tab, authReady, user, loadRecords]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleCopyShare = async (userId: string) => {
    const url = buildInvitationShareUrl(userId);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(userId);
      window.setTimeout(() => setCopiedId((curr) => (curr === userId ? null : curr)), 1800);
    } catch {
      // Ignore clipboard failures in restricted iframes
    }
  };

  const handleLookupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = lookupInput.trim();
    if (!cleaned) {
      setLookupError('Vui lòng nhập UID tài khoản Google của bạn.');
      return;
    }
    setLookupLoading(true);
    setLookupError(null);
    try {
      const result = await onLookup(cleaned);
      if (result.status === 'found') {
        onClose();
      } else if (result.status === 'permission_denied') {
        setLookupError(
          `Firestore từ chối quyền đọc mã "${cleaned}" trên database "${ACTIVE_DATABASE_ID}". Hãy kiểm tra đã Publish firestore.rules có isAdmin() vào đúng database này chưa.`
        );
      } else {
        setLookupError(`Không tìm thấy đăng ký với mã "${cleaned}".`);
      }
    } catch {
      setLookupError('Không thể kết nối Firebase lúc này.');
    } finally {
      setLookupLoading(false);
    }
  };

  const openCreateForm = () => {
    if (!user) return;
    setEditingRecord(null);
    setDraftErrors({});
    setManageError(null);
    setGuestNamesText('');
    setDraft({
      userId: user.uid,
      email: user.email || '',
      fullName: user.displayName || '',
      department: DEPARTMENTS[0],
      attendance: 'yes',
      guestCount: 0,
      guestNames: [],
      declineReason: '',
      iconicTitle: '',
      signatureQuote: '',
      photoDataUrl: '',
      tableNumber: '',
      seatNumber: '',
      passId: generatePassId(user.displayName || 'IC'),
    });
    setShowEditor(true);
  };

  const openEditForm = (record: InvitationRecord) => {
    setEditingRecord(record);
    setDraftErrors({});
    setManageError(null);
    setGuestNamesText(record.guestNames.join('\n'));
    setDraft({
      userId: record.userId,
      email: record.email,
      fullName: record.fullName,
      department: record.department,
      attendance: record.attendance,
      guestCount: record.guestCount,
      guestNames: record.guestNames,
      declineReason: record.declineReason,
      iconicTitle: record.iconicTitle,
      signatureQuote: record.signatureQuote,
      photoDataUrl: record.photoDataUrl || '',
      tableNumber: record.tableNumber || '',
      seatNumber: record.seatNumber || '',
      passId: record.passId,
    });
    setShowEditor(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || isSaving) return;

    const parsedNames =
      draft.attendance === 'no'
        ? []
        : guestNamesText
            .split('\n')
            .map((line) => line.trim())
            .filter(Boolean);

    const prepared: InvitationDraft = {
      ...draft,
      userId: editingRecord?.userId || user.uid,
      email: editingRecord?.email || user.email || draft.email,
      guestCount: draft.attendance === 'no' ? 0 : draft.guestCount,
      guestNames: parsedNames,
      declineReason: draft.attendance === 'no' ? draft.declineReason : '',
      photoDataUrl: editingRecord?.photoDataUrl ?? draft.photoDataUrl ?? '',
      tableNumber: isAdmin ? draft.tableNumber : editingRecord?.tableNumber || '',
      seatNumber: isAdmin ? draft.seatNumber : editingRecord?.seatNumber || '',
      passId:
        editingRecord?.passId ||
        draft.passId.trim().toUpperCase() ||
        generatePassId(draft.fullName),
    };

    const nextErrors = validateRegistrationDraft(prepared);
    setDraftErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSaving(true);
    setManageError(null);
    try {
      const saved = await saveRegistration(prepared, editingRecord, isAdmin);
      setShowEditor(false);
      setEditingRecord(null);
      onInvitationApplied(saved);
      await loadRecords();
    } catch (error) {
      if (isPermissionDeniedError(error)) {
        setManageError(
          `Firestore từ chối quyền lưu trên database "${ACTIVE_DATABASE_ID}". Hãy chắc chắn bạn đã copy và Publish file firestore.rules mới nhất (đã cho phép isAdmin() cập nhật tableNumber và seatNumber) lên đúng database này trên Firebase Console.`
        );
      } else {
        setManageError('Không thể lưu dữ liệu lên Firestore. Kiểm tra quyền hoặc ràng buộc field.');
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (userId: string) => {
    if (!isAdmin) return;
    setDeletingId(userId);
    setManageError(null);
    try {
      await deleteRegistration(userId);
      if (activeInvitation?.userId === userId) {
        onClearInvitation();
      }
      await loadRecords();
    } catch {
      setManageError('Không thể xóa bản ghi này. Kiểm tra quyền Admin trên Firestore.');
    } finally {
      setDeletingId(null);
    }
  };

  const ownRecordExists = records.some((r) => r.userId === user?.uid);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#050D2C]/55 p-4 backdrop-blur-[3px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Tra cứu và chỉnh sửa dữ liệu đăng ký"
    >
      <div
        className="flex max-h-[88dvh] w-full max-w-lg flex-col overflow-hidden border border-[#081228]/15 bg-[#FBFBFD] text-[#081228] shadow-[0_32px_70px_-20px_rgba(5,13,44,0.45)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#081228]/12 bg-[#071026] px-5 py-3.5 text-white">
          <div>
            <p className="font-mono text-[9.5px] tracking-[0.2em] text-[#35B8FF] uppercase">
              Firestore · /{REGISTRATIONS_COLLECTION}/&#123;userId&#125;
            </p>
            <h2 className="font-display text-base font-black italic uppercase tracking-[0.04em]">
              Dữ Liệu Thiệp Mời
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center border border-white/20 text-white/80 transition-colors hover:border-[#35B8FF] hover:text-white cursor-pointer"
            aria-label="Đóng"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-2 border-b border-[#081228]/12 bg-white text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setTab('lookup');
              setShowEditor(false);
            }}
            className={`h-10 border-b-2 transition-colors cursor-pointer ${
              tab === 'lookup'
                ? 'border-[#126BFF] text-[#126BFF]'
                : 'border-transparent text-[#53647E] hover:text-[#081228]'
            }`}
          >
            Thiệp của tôi
          </button>
          <button
            type="button"
            onClick={() => setTab('manage')}
            className={`h-10 border-b-2 transition-colors cursor-pointer ${
              tab === 'manage'
                ? 'border-[#126BFF] text-[#126BFF]'
                : 'border-transparent text-[#53647E] hover:text-[#081228]'
            }`}
          >
            {isAdmin ? 'Tất cả đăng ký (Admin)' : 'Chỉnh sửa đăng ký'}
          </button>
        </div>

        {/* Body */}
        <div className="min-h-0 flex-1 overflow-y-auto p-5">
          {tab === 'lookup' ? (
            <div className="space-y-4">
              {!user ? (
                <div className="border border-[#126BFF]/25 bg-[#126BFF]/[0.04] p-4 text-center">
                  <p className="font-display text-sm font-extrabold italic text-[#081228] uppercase">
                    Mở thiệp của bạn bằng Google
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#43536E]">
                    Rules Firestore hiện tại chỉ cho phép chủ tài khoản đọc đúng document{' '}
                    <code className="bg-[#081228]/[0.06] px-1 py-0.5 font-mono text-[10.5px]">
                      {REGISTRATIONS_COLLECTION}/&#123;userId&#125;
                    </code>{' '}
                    của mình.
                  </p>
                  {authError && (
                    <p className="mt-2 flex items-center justify-center gap-1.5 text-xs text-rose-700">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      <span>{authError}</span>
                    </p>
                  )}
                  <button
                    type="button"
                    disabled={isSigningIn}
                    onClick={() => void signInWithGoogle()}
                    className="mt-3 inline-flex h-9 items-center justify-center gap-2 bg-[#126BFF] px-4 font-display text-[11px] font-extrabold italic tracking-[0.08em] text-white uppercase hover:bg-[#0D59DB] disabled:opacity-70 cursor-pointer"
                  >
                    {isSigningIn && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    <span>Đăng nhập Google</span>
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-2 border border-[#081228]/12 bg-white px-3 py-2 text-xs">
                  <div className="min-w-0">
                    <span className="block truncate font-semibold text-[#081228]">
                      {user.email}
                    </span>
                    <span className="block truncate font-mono text-[10px] text-[#53647E]">
                      UID: {user.uid}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => void signOutUser()}
                    className="flex h-8 shrink-0 items-center gap-1 border border-[#081228]/16 px-2.5 text-[11px] text-[#43536E] hover:text-[#081228] cursor-pointer"
                  >
                    <LogOut className="h-3 w-3" />
                    <span>Thoát</span>
                  </button>
                </div>
              )}

              <form onSubmit={handleLookupSubmit} className="space-y-2.5 border-t border-[#081228]/10 pt-3">
                <label
                  htmlFor="lookup-pass-id"
                  className="block text-[10px] font-semibold tracking-[0.15em] text-[#3A4A66] uppercase"
                >
                  {isAdmin ? 'Tra cứu bằng mã vé hoặc UID' : 'Tải lại bằng UID tài khoản'}
                </label>
                <div className="flex gap-2">
                  <input
                    id="lookup-pass-id"
                    type="text"
                    value={lookupInput}
                    onChange={(e) => {
                      setLookupInput(e.target.value);
                      setLookupError(null);
                    }}
                    placeholder={isAdmin ? 'XBT-2026-NG4821 hoặc UID' : 'Nhập Firebase Auth UID'}
                    className="h-10 flex-1 border border-[#081228]/18 bg-white px-3 font-mono text-xs text-[#081228] placeholder:text-[#8A98AD] focus:border-[#126BFF] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={lookupLoading}
                    className="flex h-10 items-center gap-1.5 bg-[#071026] px-4 font-display text-[11px] font-extrabold italic tracking-[0.08em] text-white uppercase hover:bg-[#126BFF] disabled:opacity-70 cursor-pointer whitespace-nowrap"
                  >
                    {lookupLoading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Search className="h-3.5 w-3.5" />
                    )}
                    <span>Tải thiệp</span>
                  </button>
                </div>

                {lookupError && (
                  <p className="flex items-start gap-1.5 text-xs text-rose-700">
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{lookupError}</span>
                  </p>
                )}
              </form>

              {activeInvitation && (
                <div className="border-t border-[#081228]/12 pt-3">
                  <div className="flex items-center justify-between gap-3 border border-[#126BFF]/25 bg-[#126BFF]/[0.05] px-3.5 py-3">
                    <div className="min-w-0">
                      <p className="font-mono text-[9.5px] tracking-[0.14em] text-[#126BFF] uppercase">
                        Đang gắn trên mặt trước
                      </p>
                      <p className="mt-0.5 truncate font-display text-sm font-extrabold italic text-[#081228]">
                        {activeInvitation.fullName}
                      </p>
                      <p className="truncate font-mono text-[10.5px] text-[#43536E]">
                        {activeInvitation.passId} · {activeInvitation.department}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void handleCopyShare(activeInvitation.userId)}
                        className="flex h-8 items-center gap-1 border border-[#081228]/18 bg-white px-2.5 text-[11px] font-medium text-[#081228] hover:border-[#126BFF] hover:text-[#126BFF] cursor-pointer"
                      >
                        {copiedId === activeInvitation.userId ? (
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        <span>{copiedId === activeInvitation.userId ? 'Đã chép' : 'Link'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onClearInvitation();
                          setLookupInput('');
                        }}
                        className="flex h-8 items-center border border-[#081228]/18 bg-white px-2.5 text-[11px] font-medium text-[#53647E] hover:border-rose-300 hover:text-rose-700 cursor-pointer"
                      >
                        Gỡ
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : !authReady ? (
            <div className="flex items-center justify-center py-10 text-xs text-[#53647E]">
              <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#126BFF]" />
              Đang kiểm tra phiên đăng nhập...
            </div>
          ) : !user ? (
            <div className="flex flex-col items-center py-6 text-center">
              <p className="font-display text-base font-extrabold italic text-[#081228] uppercase">
                Đăng nhập Google
              </p>
              <p className="mt-2 max-w-sm text-xs leading-relaxed text-[#43536E]">
                Đăng nhập đúng tài khoản Google đã điền form để xem hoặc cập nhật thông tin trên thiệp mời của bạn.
              </p>
              {authError && (
                <p className="mt-3 flex items-center gap-1.5 text-xs text-rose-700">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{authError}</span>
                </p>
              )}
              <button
                type="button"
                disabled={isSigningIn}
                onClick={() => void signInWithGoogle()}
                className="mt-5 flex h-10 items-center justify-center gap-2 bg-[#126BFF] px-5 font-display text-xs font-extrabold italic tracking-[0.08em] text-white uppercase hover:bg-[#0D59DB] disabled:opacity-70 cursor-pointer"
              >
                {isSigningIn && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>Đăng nhập bằng Google</span>
              </button>
            </div>
          ) : showEditor ? (
            <form onSubmit={handleSave} className="space-y-3" noValidate>
              <div className="flex items-center justify-between border-b border-[#081228]/10 pb-2">
                <p className="font-display text-xs font-extrabold italic text-[#081228] uppercase">
                  {editingRecord ? `Sửa · ${editingRecord.passId}` : 'Tạo đăng ký mới'}
                </p>
                <button
                  type="button"
                  onClick={() => setShowEditor(false)}
                  className="text-xs font-medium text-[#53647E] hover:text-[#081228] cursor-pointer"
                >
                  Hủy
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[10px] font-semibold tracking-[0.14em] text-[#3A4A66] uppercase">
                    Mã vé (passId)
                  </label>
                  <input
                    type="text"
                    disabled={Boolean(editingRecord)}
                    value={draft.passId}
                    onChange={(e) => setDraft((p) => ({ ...p, passId: e.target.value }))}
                    placeholder="XBT-2026-NG4821"
                    className="h-9 w-full border border-[#081228]/18 bg-white px-2.5 font-mono text-xs disabled:bg-[#F0F2F6] disabled:text-[#64748B]"
                  />
                  {draftErrors.passId && (
                    <p className="mt-0.5 text-[10.5px] text-rose-700">{draftErrors.passId}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-[10px] font-semibold tracking-[0.14em] text-[#3A4A66] uppercase">
                    Tham dự
                  </label>
                  <select
                    value={draft.attendance}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, attendance: e.target.value === 'no' ? 'no' : 'yes' }))
                    }
                    className="h-9 w-full border border-[#081228]/18 bg-white px-2.5 text-xs"
                  >
                    <option value="yes">Tham dự YEP 2026</option>
                    <option value="no">Không tham dự</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[10px] font-semibold tracking-[0.14em] text-[#3A4A66] uppercase">
                    Họ và tên <span className="text-[#126BFF]">*</span>
                  </label>
                  <input
                    type="text"
                    value={draft.fullName}
                    onChange={(e) => setDraft((p) => ({ ...p, fullName: e.target.value }))}
                    className="h-9 w-full border border-[#081228]/18 bg-white px-2.5 text-xs"
                  />
                  {draftErrors.fullName && (
                    <p className="mt-0.5 text-[10.5px] text-rose-700">{draftErrors.fullName}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-[10px] font-semibold tracking-[0.14em] text-[#3A4A66] uppercase">
                    Bộ phận <span className="text-[#126BFF]">*</span>
                  </label>
                  <select
                    value={draft.department}
                    onChange={(e) => setDraft((p) => ({ ...p, department: e.target.value }))}
                    className="h-9 w-full border border-[#081228]/18 bg-white px-2.5 text-xs"
                  >
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                  {draftErrors.department && (
                    <p className="mt-0.5 text-[10.5px] text-rose-700">{draftErrors.department}</p>
                  )}
                </div>
              </div>

              {draft.attendance === 'yes' ? (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-[10px] font-semibold tracking-[0.14em] text-[#3A4A66] uppercase">
                      Số người thân (0–10)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={10}
                      value={draft.guestCount}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          guestCount: Math.max(0, Math.min(10, Number(e.target.value) || 0)),
                        }))
                      }
                      className="h-9 w-full border border-[#081228]/18 bg-white px-2.5 text-xs"
                    />
                    {draftErrors.guestCount && (
                      <p className="mt-0.5 text-[10.5px] text-rose-700">{draftErrors.guestCount}</p>
                    )}
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-[10px] font-semibold tracking-[0.14em] text-[#3A4A66] uppercase">
                      Tên người thân (mỗi dòng 1 tên)
                    </label>
                    <textarea
                      rows={2}
                      value={guestNamesText}
                      onChange={(e) => setGuestNamesText(e.target.value)}
                      placeholder="Trần Thị B&#10;Nguyễn Văn C"
                      className="w-full resize-none border border-[#081228]/18 bg-white px-2.5 py-1.5 text-xs"
                    />
                    {draftErrors.guestNames && (
                      <p className="mt-0.5 text-[10.5px] text-rose-700">{draftErrors.guestNames}</p>
                    )}
                  </div>
                </div>
              ) : (
                <div>
                  <label className="mb-1 block text-[10px] font-semibold tracking-[0.14em] text-[#3A4A66] uppercase">
                    Lý do vắng mặt <span className="text-[#126BFF]">*</span>
                  </label>
                  <input
                    type="text"
                    maxLength={160}
                    value={draft.declineReason}
                    onChange={(e) => setDraft((p) => ({ ...p, declineReason: e.target.value }))}
                    className="h-9 w-full border border-[#081228]/18 bg-white px-2.5 text-xs"
                  />
                  {draftErrors.declineReason && (
                    <p className="mt-0.5 text-[10.5px] text-rose-700">
                      {draftErrors.declineReason}
                    </p>
                  )}
                </div>
              )}

              <div>
                <label className="mb-1 block text-[10px] font-semibold tracking-[0.14em] text-[#3A4A66] uppercase">
                  Danh hiệu Icon
                </label>
                <input
                  type="text"
                  maxLength={80}
                  value={draft.iconicTitle}
                  onChange={(e) => setDraft((p) => ({ ...p, iconicTitle: e.target.value }))}
                  placeholder="VD: Kiến trúc sư đêm khuya"
                  className="h-9 w-full border border-[#081228]/18 bg-white px-2.5 text-xs"
                />
                {draftErrors.iconicTitle && (
                  <p className="mt-0.5 text-[10.5px] text-rose-700">{draftErrors.iconicTitle}</p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-[10px] font-semibold tracking-[0.14em] text-[#3A4A66] uppercase">
                  Câu chia sẻ / quote 2026
                </label>
                <textarea
                  rows={2}
                  maxLength={500}
                  value={draft.signatureQuote}
                  onChange={(e) => setDraft((p) => ({ ...p, signatureQuote: e.target.value }))}
                  placeholder="Một năm bứt phá cùng team."
                  className="w-full resize-none border border-[#081228]/18 bg-white px-2.5 py-2 text-xs"
                />
                {draftErrors.signatureQuote && (
                  <p className="mt-0.5 text-[10.5px] text-rose-700">
                    {draftErrors.signatureQuote}
                  </p>
                )}
              </div>

              {isAdmin && (
                <div className="grid grid-cols-1 gap-3 border border-[#126BFF]/20 bg-[#126BFF]/[0.04] p-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[10px] font-semibold tracking-[0.14em] text-[#126BFF] uppercase">
                      Số bàn (Admin)
                    </label>
                    <input
                      type="text"
                      maxLength={40}
                      value={draft.tableNumber}
                      onChange={(e) => setDraft((p) => ({ ...p, tableNumber: e.target.value }))}
                      placeholder="VD: Bàn 05"
                      className="h-9 w-full border border-[#081228]/18 bg-white px-2.5 text-xs"
                    />
                    {draftErrors.tableNumber && (
                      <p className="mt-0.5 text-[10.5px] text-rose-700">
                        {draftErrors.tableNumber}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1 block text-[10px] font-semibold tracking-[0.14em] text-[#126BFF] uppercase">
                      Số ghế (Admin)
                    </label>
                    <input
                      type="text"
                      maxLength={40}
                      value={draft.seatNumber}
                      onChange={(e) => setDraft((p) => ({ ...p, seatNumber: e.target.value }))}
                      placeholder="VD: A12"
                      className="h-9 w-full border border-[#081228]/18 bg-white px-2.5 text-xs"
                    />
                    {draftErrors.seatNumber && (
                      <p className="mt-0.5 text-[10.5px] text-rose-700">
                        {draftErrors.seatNumber}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {manageError && (
                <p className="flex items-start gap-1.5 text-xs text-rose-700">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{manageError}</span>
                </p>
              )}

              <button
                type="submit"
                disabled={isSaving}
                className="flex h-10 w-full items-center justify-center gap-2 bg-[#126BFF] font-display text-xs font-extrabold italic tracking-[0.08em] text-white uppercase hover:bg-[#0D59DB] disabled:opacity-70 cursor-pointer"
              >
                {isSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>{editingRecord ? 'Lưu thay đổi' : 'Tạo & gắn lên thiệp'}</span>
              </button>
            </form>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 border-b border-[#081228]/10 pb-2.5">
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[#081228]">
                    {user.email}
                  </p>
                  <p className="font-mono text-[9.5px] text-[#53647E] uppercase">
                    {isAdmin
                      ? `Admin · ${records.length} đơn đăng ký`
                      : 'Bản ghi theo UID hiện tại'}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  {!ownRecordExists && (
                    <button
                      type="button"
                      onClick={openCreateForm}
                      className="flex h-8 items-center gap-1 bg-[#126BFF] px-2.5 text-[11px] font-semibold text-white hover:bg-[#0D59DB] cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Tạo</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void signOutUser()}
                    className="flex h-8 w-8 items-center justify-center border border-[#081228]/18 bg-white text-[#53647E] hover:text-[#081228] cursor-pointer"
                    title="Đăng xuất"
                    aria-label="Đăng xuất"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {manageError && (
                <p className="flex items-start gap-1.5 text-xs text-rose-700">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{manageError}</span>
                </p>
              )}

              {recordsLoading ? (
                <div className="flex items-center justify-center py-8 text-xs text-[#53647E]">
                  <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#126BFF]" />
                  Đang tải dữ liệu...
                </div>
              ) : records.length === 0 ? (
                <div className="border border-dashed border-[#081228]/20 px-4 py-8 text-center">
                  <p className="text-xs font-medium text-[#3A4A66]">
                    Tài khoản này chưa có document tại{' '}
                    <code className="font-mono text-[#081228]">
                      {REGISTRATIONS_COLLECTION}/{user.uid}
                    </code>
                    .
                  </p>
                  <p className="mt-1 text-[11px] text-[#64748B]">
                    Database đang kết nối: <code className="font-mono">{ACTIVE_DATABASE_ID}</code>.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-[#081228]/10 border-y border-[#081228]/12">
                  {records.map((rec) => {
                    const isActive = activeInvitation?.userId === rec.userId;
                    return (
                      <li
                        key={rec.userId}
                        className={`flex items-center justify-between gap-2 py-2.5 ${
                          isActive ? 'bg-[#126BFF]/[0.05] px-2 -mx-2' : ''
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-display text-[13px] font-extrabold italic text-[#081228]">
                            {rec.fullName}
                          </p>
                          <p className="truncate font-mono text-[10px] text-[#53647E]">
                            {rec.passId} · {rec.department}
                            {rec.guestCount > 0 ? ` · +${rec.guestCount}` : ''}
                            {rec.tableNumber ? ` · Bàn ${rec.tableNumber}` : ''}
                            {rec.seatNumber ? ` · Ghế ${rec.seatNumber}` : ''}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              onInvitationApplied(rec);
                              onClose();
                            }}
                            className="flex h-7 items-center gap-1 border border-[#126BFF]/35 bg-white px-2 text-[10.5px] font-semibold text-[#126BFF] hover:bg-[#126BFF] hover:text-white cursor-pointer"
                            title="Gắn lên mặt trước thiệp"
                          >
                            <ExternalLink className="h-3 w-3" />
                            <span>Xem</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleCopyShare(rec.userId)}
                            className="flex h-7 w-7 items-center justify-center border border-[#081228]/15 bg-white text-[#43536E] hover:text-[#126BFF] cursor-pointer"
                            title="Sao chép link thiệp mời"
                            aria-label="Sao chép link thiệp mời"
                          >
                            {copiedId === rec.userId ? (
                              <Check className="h-3 w-3 text-emerald-600" />
                            ) : (
                              <Copy className="h-3 w-3" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditForm(rec)}
                            className="flex h-7 w-7 items-center justify-center border border-[#081228]/15 bg-white text-[#43536E] hover:text-[#081228] cursor-pointer"
                            title="Chỉnh sửa"
                            aria-label="Chỉnh sửa"
                          >
                            <Edit3 className="h-3 w-3" />
                          </button>
                          {isAdmin && (
                            <button
                              type="button"
                              disabled={deletingId === rec.userId}
                              onClick={() => void handleDelete(rec.userId)}
                              className="flex h-7 w-7 items-center justify-center border border-[#081228]/15 bg-white text-[#53647E] hover:border-rose-300 hover:text-rose-700 disabled:opacity-50 cursor-pointer"
                              title="Xóa"
                              aria-label="Xóa"
                            >
                              {deletingId === rec.userId ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                <Trash2 className="h-3 w-3" />
                              )}
                            </button>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
