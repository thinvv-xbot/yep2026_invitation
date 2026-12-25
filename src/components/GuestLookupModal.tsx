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
import {
  buildInvitationShareUrl,
  deleteInvitation,
  generatePassId,
  getPrivateContact,
  INVITATIONS_COLLECTION,
  listManagedInvitations,
  saveInvitation,
  validateInvitationDraft,
} from '../lib/invitationService';
import type { InvitationDraft, InvitationRecord } from '../types/invitation';

export type ModalTab = 'lookup' | 'manage';

interface GuestLookupModalProps {
  open: boolean;
  initialTab: ModalTab;
  activeInvitation: InvitationRecord | null;
  onClose: () => void;
  onSelectInvitation: (passId: string) => Promise<boolean>;
  onInvitationApplied: (record: InvitationRecord) => void;
  onClearInvitation: () => void;
}

const EMPTY_DRAFT: InvitationDraft = {
  passId: '',
  fullName: '',
  department: DEPARTMENTS[0],
  attendance: 'yes',
  iconicTitle: '',
  signatureQuote: '',
  photoUrl: '',
  phone: '',
  email: '',
};

export function GuestLookupModal({
  open,
  initialTab,
  activeInvitation,
  onClose,
  onSelectInvitation,
  onInvitationApplied,
  onClearInvitation,
}: GuestLookupModalProps) {
  const { user, authReady, isAdmin, isSigningIn, authError, signInWithGoogle, signOutUser } =
    useAuth();

  const [tab, setTab] = useState<ModalTab>(initialTab);
  const [lookupCode, setLookupCode] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Admin / Manage state
  const [records, setRecords] = useState<InvitationRecord[]>([]);
  const [recordsLoading, setRecordsLoading] = useState(false);
  const [manageError, setManageError] = useState<string | null>(null);
  const [editingRecord, setEditingRecord] = useState<InvitationRecord | null>(null);
  const [showEditor, setShowEditor] = useState(false);
  const [draft, setDraft] = useState<InvitationDraft>(EMPTY_DRAFT);
  const [draftErrors, setDraftErrors] = useState<Partial<Record<keyof InvitationDraft, string>>>(
    {}
  );
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setLookupCode(activeInvitation?.passId || '');
      setLookupError(null);
      setManageError(null);
    }
  }, [open, initialTab, activeInvitation?.passId]);

  const loadRecords = useCallback(async () => {
    if (!authReady || !user) return;
    setRecordsLoading(true);
    setManageError(null);
    try {
      const list = await listManagedInvitations(user.uid, isAdmin);
      setRecords(list);
    } catch {
      setManageError('Không thể tải danh sách khách mời từ Firebase.');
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

  const handleCopyShare = async (passId: string) => {
    const url = buildInvitationShareUrl(passId);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(passId);
      window.setTimeout(() => setCopiedId((curr) => (curr === passId ? null : curr)), 1800);
    } catch {
      // Ignore clipboard failures in restricted iframes
    }
  };

  const handleLookupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = lookupCode.trim();
    if (!cleaned) {
      setLookupError('Vui lòng nhập mã mời (passId).');
      return;
    }
    setLookupLoading(true);
    setLookupError(null);
    try {
      const found = await onSelectInvitation(cleaned);
      if (found) {
        onClose();
      } else {
        setLookupError(`Không tìm thấy thiệp mời với mã "${cleaned}" trong Firebase.`);
      }
    } catch {
      setLookupError('Không thể kết nối Firebase lúc này.');
    } finally {
      setLookupLoading(false);
    }
  };

  const openCreateForm = () => {
    setEditingRecord(null);
    setDraft(EMPTY_DRAFT);
    setDraftErrors({});
    setManageError(null);
    setShowEditor(true);
  };

  const openEditForm = async (record: InvitationRecord) => {
    setEditingRecord(record);
    setDraftErrors({});
    setManageError(null);
    setDraft({
      passId: record.passId,
      fullName: record.fullName,
      department: record.department,
      attendance: record.attendance,
      iconicTitle: record.iconicTitle || '',
      signatureQuote: record.signatureQuote || '',
      photoUrl: record.photoUrl || '',
      phone: '',
      email: '',
    });
    setShowEditor(true);

    const contact = await getPrivateContact(record.passId);
    if (contact) {
      setDraft((prev) => ({
        ...prev,
        phone: contact.phone || '',
        email: contact.email || '',
      }));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || isSaving) return;

    const prepared: InvitationDraft = {
      ...draft,
      passId: draft.passId.trim() || editingRecord?.passId || generatePassId(draft.fullName),
    };
    const nextErrors = validateInvitationDraft(prepared);
    setDraftErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSaving(true);
    setManageError(null);
    try {
      const saved = await saveInvitation(prepared, user.uid, editingRecord);
      setShowEditor(false);
      setEditingRecord(null);
      onInvitationApplied(saved);
      await loadRecords();
    } catch {
      setManageError('Không thể lưu dữ liệu lên Firebase. Kiểm tra quyền hoặc định dạng trường.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (passId: string) => {
    setDeletingId(passId);
    setManageError(null);
    try {
      await deleteInvitation(passId);
      if (activeInvitation?.passId === passId) {
        onClearInvitation();
      }
      await loadRecords();
    } catch {
      setManageError('Không thể xóa bản ghi này.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#050D2C]/55 p-4 backdrop-blur-[3px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Tra cứu và quản lý thiệp mời"
    >
      <div
        className="flex max-h-[88dvh] w-full max-w-lg flex-col overflow-hidden border border-[#081228]/15 bg-[#FBFBFD] text-[#081228] shadow-[0_32px_70px_-20px_rgba(5,13,44,0.45)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#081228]/12 bg-[#071026] px-5 py-3.5 text-white">
          <div>
            <p className="font-mono text-[9.5px] tracking-[0.2em] text-[#35B8FF] uppercase">
              Firebase · /{INVITATIONS_COLLECTION}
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
            Tra cứu mã mời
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
            Quản lý khách mời
          </button>
        </div>

        {/* Body */}
        <div className="min-h-0 flex-1 overflow-y-auto p-5">
          {tab === 'lookup' ? (
            <div className="space-y-4">
              <p className="text-xs leading-relaxed text-[#43536E]">
                Nhập mã mời (document ID trong collection{' '}
                <code className="bg-[#081228]/[0.06] px-1 py-0.5 font-mono text-[11px] text-[#081228]">
                  {INVITATIONS_COLLECTION}
                </code>
                ) hoặc mở trực tiếp bằng đường dẫn{' '}
                <code className="bg-[#081228]/[0.06] px-1 py-0.5 font-mono text-[11px] text-[#081228]">
                  ?id=MA_MOI
                </code>
                .
              </p>

              <form onSubmit={handleLookupSubmit} className="space-y-3">
                <div>
                  <label
                    htmlFor="lookup-pass-id"
                    className="mb-1 block text-[10px] font-semibold tracking-[0.15em] text-[#3A4A66] uppercase"
                  >
                    Mã mời (Pass ID)
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="lookup-pass-id"
                      type="text"
                      value={lookupCode}
                      onChange={(e) => {
                        setLookupCode(e.target.value);
                        setLookupError(null);
                      }}
                      placeholder="VD: XBT-2026-MA1234"
                      className="h-10 flex-1 border border-[#081228]/18 bg-white px-3 font-mono text-xs text-[#081228] placeholder:text-[#8A98AD] focus:border-[#126BFF] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={lookupLoading}
                      className="flex h-10 items-center gap-1.5 bg-[#126BFF] px-4 font-display text-[11px] font-extrabold italic tracking-[0.08em] text-white uppercase hover:bg-[#0D59DB] disabled:opacity-70 cursor-pointer whitespace-nowrap"
                    >
                      {lookupLoading ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Search className="h-3.5 w-3.5" />
                      )}
                      <span>Gắn vào thiệp</span>
                    </button>
                  </div>
                </div>

                {lookupError && (
                  <p className="flex items-start gap-1.5 text-xs text-rose-700">
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{lookupError}</span>
                  </p>
                )}
              </form>

              {activeInvitation && (
                <div className="border-t border-[#081228]/12 pt-4">
                  <div className="flex items-center justify-between gap-3 border border-[#126BFF]/25 bg-[#126BFF]/[0.05] px-3.5 py-3">
                    <div className="min-w-0">
                      <p className="font-mono text-[9.5px] tracking-[0.14em] text-[#126BFF] uppercase">
                        Đang hiển thị trên mặt trước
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
                        onClick={() => void handleCopyShare(activeInvitation.passId)}
                        className="flex h-8 items-center gap-1 border border-[#081228]/18 bg-white px-2.5 text-[11px] font-medium text-[#081228] hover:border-[#126BFF] hover:text-[#126BFF] cursor-pointer"
                      >
                        {copiedId === activeInvitation.passId ? (
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        <span>{copiedId === activeInvitation.passId ? 'Đã chép' : 'Link'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onClearInvitation();
                          setLookupCode('');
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
                Đăng nhập để quản lý dữ liệu
              </p>
              <p className="mt-2 max-w-sm text-xs leading-relaxed text-[#43536E]">
                Tạo, chỉnh sửa hoặc gắn nhanh bản ghi khách mời từ Firestore lên mặt trước thiệp mời và lấy link chia sẻ riêng cho từng người.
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
                  {editingRecord ? `Chỉnh sửa · ${editingRecord.passId}` : 'Thêm khách mời mới'}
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
                    Mã mời (tự sinh nếu trống)
                  </label>
                  <input
                    type="text"
                    disabled={Boolean(editingRecord)}
                    value={draft.passId}
                    onChange={(e) => setDraft((p) => ({ ...p, passId: e.target.value }))}
                    placeholder="XBT-2026-MA1234"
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
                    <option value="no">Không tham dự (Gửi lời chúc)</option>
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
                    placeholder="VD: Nguyễn Minh Anh"
                    className="h-9 w-full border border-[#081228]/18 bg-white px-2.5 text-xs"
                  />
                  {draftErrors.fullName && (
                    <p className="mt-0.5 text-[10.5px] text-rose-700">{draftErrors.fullName}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-[10px] font-semibold tracking-[0.14em] text-[#3A4A66] uppercase">
                    Phòng ban <span className="text-[#126BFF]">*</span>
                  </label>
                  <input
                    list="department-options"
                    type="text"
                    value={draft.department}
                    onChange={(e) => setDraft((p) => ({ ...p, department: e.target.value }))}
                    className="h-9 w-full border border-[#081228]/18 bg-white px-2.5 text-xs"
                  />
                  <datalist id="department-options">
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept} />
                    ))}
                  </datalist>
                  {draftErrors.department && (
                    <p className="mt-0.5 text-[10.5px] text-rose-700">{draftErrors.department}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[10px] font-semibold tracking-[0.14em] text-[#3A4A66] uppercase">
                  Danh hiệu Icon
                </label>
                <input
                  type="text"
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
                  Câu nói ấn tượng
                </label>
                <textarea
                  rows={2}
                  value={draft.signatureQuote}
                  onChange={(e) => setDraft((p) => ({ ...p, signatureQuote: e.target.value }))}
                  placeholder="Một câu ngắn tóm gọn hành trình 2026..."
                  className="w-full resize-none border border-[#081228]/18 bg-white px-2.5 py-2 text-xs"
                />
                {draftErrors.signatureQuote && (
                  <p className="mt-0.5 text-[10.5px] text-rose-700">{draftErrors.signatureQuote}</p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-[10px] font-semibold tracking-[0.14em] text-[#3A4A66] uppercase">
                  URL Ảnh chân dung (tùy chọn)
                </label>
                <input
                  type="url"
                  value={draft.photoUrl}
                  onChange={(e) => setDraft((p) => ({ ...p, photoUrl: e.target.value }))}
                  placeholder="https://..."
                  className="h-9 w-full border border-[#081228]/18 bg-white px-2.5 font-mono text-[11px]"
                />
                {draftErrors.photoUrl && (
                  <p className="mt-0.5 text-[10.5px] text-rose-700">{draftErrors.photoUrl}</p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 border-t border-[#081228]/10 pt-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[10px] font-semibold tracking-[0.14em] text-[#3A4A66] uppercase">
                    Số điện thoại (riêng tư)
                  </label>
                  <input
                    type="tel"
                    value={draft.phone}
                    onChange={(e) => setDraft((p) => ({ ...p, phone: e.target.value }))}
                    placeholder="Lưu tách biệt ở private/contact"
                    className="h-9 w-full border border-[#081228]/18 bg-white px-2.5 text-xs"
                  />
                  {draftErrors.phone && (
                    <p className="mt-0.5 text-[10.5px] text-rose-700">{draftErrors.phone}</p>
                  )}
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-semibold tracking-[0.14em] text-[#3A4A66] uppercase">
                    Email (riêng tư)
                  </label>
                  <input
                    type="email"
                    value={draft.email}
                    onChange={(e) => setDraft((p) => ({ ...p, email: e.target.value }))}
                    placeholder="Lưu tách biệt ở private/contact"
                    className="h-9 w-full border border-[#081228]/18 bg-white px-2.5 text-xs"
                  />
                  {draftErrors.email && (
                    <p className="mt-0.5 text-[10.5px] text-rose-700">{draftErrors.email}</p>
                  )}
                </div>
              </div>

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
                    {isAdmin ? 'Admin · Tất cả bản ghi' : 'Bản ghi của bạn'}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={openCreateForm}
                    className="flex h-8 items-center gap-1 bg-[#126BFF] px-2.5 text-[11px] font-semibold text-white hover:bg-[#0D59DB] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Thêm</span>
                  </button>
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
                    Chưa có bản ghi khách mời nào trong Firebase.
                  </p>
                  <p className="mt-1 text-[11px] text-[#64748B]">
                    Bấm &ldquo;Thêm&rdquo; để tạo bản ghi mẫu hoặc kết nối repo form đăng ký ghi vào collection{' '}
                    <code className="font-mono text-[#081228]">{INVITATIONS_COLLECTION}</code>.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-[#081228]/10 border-y border-[#081228]/12">
                  {records.map((rec) => {
                    const isActive = activeInvitation?.passId === rec.passId;
                    return (
                      <li
                        key={rec.passId}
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
                            onClick={() => void handleCopyShare(rec.passId)}
                            className="flex h-7 w-7 items-center justify-center border border-[#081228]/15 bg-white text-[#43536E] hover:text-[#126BFF] cursor-pointer"
                            title="Sao chép link thiệp mời"
                            aria-label="Sao chép link thiệp mời"
                          >
                            {copiedId === rec.passId ? (
                              <Check className="h-3 w-3 text-emerald-600" />
                            ) : (
                              <Copy className="h-3 w-3" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => void openEditForm(rec)}
                            className="flex h-7 w-7 items-center justify-center border border-[#081228]/15 bg-white text-[#43536E] hover:text-[#081228] cursor-pointer"
                            title="Chỉnh sửa"
                            aria-label="Chỉnh sửa"
                          >
                            <Edit3 className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            disabled={deletingId === rec.passId}
                            onClick={() => void handleDelete(rec.passId)}
                            className="flex h-7 w-7 items-center justify-center border border-[#081228]/15 bg-white text-[#53647E] hover:border-rose-300 hover:text-rose-700 disabled:opacity-50 cursor-pointer"
                            title="Xóa"
                            aria-label="Xóa"
                          >
                            {deletingId === rec.passId ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <Trash2 className="h-3 w-3" />
                            )}
                          </button>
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
