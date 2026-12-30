import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import type {
  AttendanceOption,
  InvitationDraft,
  InvitationRecord,
} from '../types/invitation';
import {
  db,
  handleFirestoreError,
  isPermissionDeniedError,
  OperationType,
} from './firebase';

/**
 * Shared Firestore collection written by the registration form app.
 * Path: registrations/{userId} (Document ID === Firebase Auth UID)
 */
export const REGISTRATIONS_COLLECTION = 'registrations';

/**
 * Constraints mirrored verbatim from firestore.rules.
 */
export const FIELD_LIMITS = {
  userId: { min: 1, max: 128 },
  email: { min: 3, max: 200 },
  fullName: { min: 2, max: 100 },
  department: { min: 1, max: 80 },
  guestCount: { min: 0, max: 10 },
  guestName: { max: 80 },
  declineReason: { min: 1, max: 160 },
  iconicTitle: { max: 80 },
  signatureQuote: { max: 500 },
  photoDataUrl: { max: 160000 },
  tableNumber: { max: 40 },
  seatNumber: { max: 40 },
  passId: { min: 10, max: 24 },
} as const;

export const PASS_ID_PATTERN = /^XBT-2026-[A-Z0-9]+$/;

export function isValidPhotoDataUrl(val: string): boolean {
  if (val.length === 0) return true;
  if (val.length > FIELD_LIMITS.photoDataUrl.max) return false;
  return (
    val.length > 23 &&
    (val.startsWith('data:image/jpeg;base64,') ||
      val.startsWith('data:image/webp;base64,') ||
      val.startsWith('data:image/png;base64,'))
  );
}

function formatTimestamp(value: unknown): string | null {
  if (!value) return null;
  if (typeof value === 'string') return value;
  if (typeof value === 'object' && value !== null && 'toDate' in value) {
    try {
      return (value as Timestamp).toDate().toISOString();
    } catch {
      return null;
    }
  }
  return null;
}

function normalizeAttendance(value: unknown): AttendanceOption {
  return value === 'no' ? 'no' : 'yes';
}

function normalizeGuestCount(value: unknown, attendance: AttendanceOption): number {
  if (attendance === 'no') return 0;
  const num = typeof value === 'number' && Number.isFinite(value) ? Math.floor(value) : 0;
  return Math.max(0, Math.min(FIELD_LIMITS.guestCount.max, num));
}

function normalizeGuestNames(
  value: unknown,
  attendance: AttendanceOption,
  guestCount: number
): string[] {
  if (attendance === 'no' || !Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === 'string')
    .map((name) => name.trim().slice(0, FIELD_LIMITS.guestName.max))
    .filter(Boolean)
    .slice(0, Math.min(guestCount, FIELD_LIMITS.guestCount.max));
}

function normalizeRegistration(
  id: string,
  raw: Record<string, unknown>
): InvitationRecord {
  const attendance = normalizeAttendance(raw.attendance);
  const guestCount = normalizeGuestCount(raw.guestCount, attendance);
  const guestNames = normalizeGuestNames(raw.guestNames, attendance, guestCount);
  const rawPhoto = typeof raw.photoDataUrl === 'string' ? raw.photoDataUrl : '';

  return {
    userId: typeof raw.userId === 'string' && raw.userId.trim() ? raw.userId.trim() : id,
    email: typeof raw.email === 'string' ? raw.email.trim() : '',
    fullName: typeof raw.fullName === 'string' ? raw.fullName.trim() : '',
    department: typeof raw.department === 'string' ? raw.department.trim() : '',
    attendance,
    guestCount,
    guestNames,
    declineReason:
      attendance === 'no' && typeof raw.declineReason === 'string'
        ? raw.declineReason.trim()
        : '',
    iconicTitle: typeof raw.iconicTitle === 'string' ? raw.iconicTitle.trim() : '',
    signatureQuote:
      typeof raw.signatureQuote === 'string' ? raw.signatureQuote.trim() : '',
    photoDataUrl: isValidPhotoDataUrl(rawPhoto) ? rawPhoto : '',
    tableNumber: typeof raw.tableNumber === 'string' ? raw.tableNumber.trim() : '',
    seatNumber: typeof raw.seatNumber === 'string' ? raw.seatNumber.trim() : '',
    passId: typeof raw.passId === 'string' ? raw.passId.trim() : '',
    createdAt: formatTimestamp(raw.createdAt),
    updatedAt: formatTimestamp(raw.updatedAt),
  };
}

export function generatePassId(fullName: string): string {
  const clean = fullName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z]/g, '');
  const prefix = (clean.slice(0, 2) || 'IC').padEnd(2, 'X');
  const randomDigits = String(Math.floor(1000 + Math.random() * 9000));
  return `XBT-2026-${prefix}${randomDigits}`;
}

export function validateRegistrationDraft(
  draft: InvitationDraft
): Partial<Record<keyof InvitationDraft, string>> {
  const errors: Partial<Record<keyof InvitationDraft, string>> = {};
  const fullName = draft.fullName.trim();
  const department = draft.department.trim();
  const email = draft.email.trim();
  const declineReason = draft.declineReason.trim();
  const iconicTitle = draft.iconicTitle.trim();
  const signatureQuote = draft.signatureQuote.trim();
  const passId = draft.passId.trim();
  const guestCount = Math.floor(Number(draft.guestCount));
  const cleanGuestNames = draft.guestNames.map((n) => n.trim()).filter(Boolean);

  if (email.length < FIELD_LIMITS.email.min || email.length > FIELD_LIMITS.email.max) {
    errors.email = 'Email không hợp lệ.';
  }
  if (fullName.length < FIELD_LIMITS.fullName.min) {
    errors.fullName = 'Nhập họ tên tối thiểu 2 ký tự.';
  } else if (fullName.length > FIELD_LIMITS.fullName.max) {
    errors.fullName = `Họ tên tối đa ${FIELD_LIMITS.fullName.max} ký tự.`;
  }
  if (department.length < FIELD_LIMITS.department.min) {
    errors.department = 'Vui lòng chọn phòng ban.';
  } else if (department.length > FIELD_LIMITS.department.max) {
    errors.department = `Phòng ban tối đa ${FIELD_LIMITS.department.max} ký tự.`;
  }

  if (draft.attendance === 'yes') {
    if (!Number.isInteger(guestCount) || guestCount < 0 || guestCount > 10) {
      errors.guestCount = 'Số người thân phải từ 0 đến 10.';
    } else if (cleanGuestNames.length > guestCount) {
      errors.guestNames = 'Số tên người thân không được vượt quá số lượng đăng ký.';
    } else if (cleanGuestNames.some((n) => n.length > FIELD_LIMITS.guestName.max)) {
      errors.guestNames = `Mỗi tên người thân tối đa ${FIELD_LIMITS.guestName.max} ký tự.`;
    }
  } else {
    if (declineReason.length < FIELD_LIMITS.declineReason.min) {
      errors.declineReason = 'Vui lòng nhập lý do vắng mặt.';
    } else if (declineReason.length > FIELD_LIMITS.declineReason.max) {
      errors.declineReason = `Lý do tối đa ${FIELD_LIMITS.declineReason.max} ký tự.`;
    }
  }

  if (iconicTitle.length > FIELD_LIMITS.iconicTitle.max) {
    errors.iconicTitle = `Danh hiệu tối đa ${FIELD_LIMITS.iconicTitle.max} ký tự.`;
  }
  if (signatureQuote.length > FIELD_LIMITS.signatureQuote.max) {
    errors.signatureQuote = `Câu nói tối đa ${FIELD_LIMITS.signatureQuote.max} ký tự.`;
  }
  if (!isValidPhotoDataUrl(draft.photoDataUrl)) {
    errors.photoDataUrl = 'Ảnh không đúng định dạng JPEG/WebP/PNG hoặc vượt quá dung lượng.';
  }
  if (draft.tableNumber.trim().length > FIELD_LIMITS.tableNumber.max) {
    errors.tableNumber = `Số bàn tối đa ${FIELD_LIMITS.tableNumber.max} ký tự.`;
  }
  if (draft.seatNumber.trim().length > FIELD_LIMITS.seatNumber.max) {
    errors.seatNumber = `Số ghế tối đa ${FIELD_LIMITS.seatNumber.max} ký tự.`;
  }
  if (
    passId &&
    (passId.length < FIELD_LIMITS.passId.min ||
      passId.length > FIELD_LIMITS.passId.max ||
      !PASS_ID_PATTERN.test(passId))
  ) {
    errors.passId = 'Mã vé phải đúng định dạng XBT-2026-XXXXXX (10–24 ký tự).';
  }

  return errors;
}

export type LookupRegistrationResult =
  | { status: 'found'; record: InvitationRecord }
  | { status: 'not_found' }
  | { status: 'permission_denied' };

/**
 * Fetches a registration document by userId (Auth UID) from registrations/{userId}.
 * Matches firestore.rules: allow get: if isValidId(userId) && isOwner(userId).
 */
export async function getRegistrationByUserId(
  userId: string
): Promise<LookupRegistrationResult> {
  const trimmed = userId.trim();
  if (!trimmed || trimmed.length > FIELD_LIMITS.userId.max) {
    return { status: 'not_found' };
  }

  const path = `${REGISTRATIONS_COLLECTION}/${trimmed}`;
  try {
    const snap = await getDoc(doc(db, REGISTRATIONS_COLLECTION, trimmed));
    if (!snap.exists()) {
      return { status: 'not_found' };
    }
    return {
      status: 'found',
      record: normalizeRegistration(snap.id, snap.data() as Record<string, unknown>),
    };
  } catch (error) {
    if (isPermissionDeniedError(error)) {
      return { status: 'permission_denied' };
    }
    handleFirestoreError(error, OperationType.GET, path);
  }
}

/**
 * Attempts lookup by passId (note: current firestore.rules set `allow list: if false`).
 */
export async function getRegistrationByPassId(
  passId: string
): Promise<LookupRegistrationResult> {
  const trimmed = passId.trim().toUpperCase();
  if (!PASS_ID_PATTERN.test(trimmed)) {
    return { status: 'not_found' };
  }

  const path = REGISTRATIONS_COLLECTION;
  try {
    const q = query(
      collection(db, REGISTRATIONS_COLLECTION),
      where('passId', '==', trimmed),
      limit(1)
    );
    const snap = await getDocs(q);
    if (snap.empty) {
      return { status: 'not_found' };
    }
    const found = snap.docs[0];
    return {
      status: 'found',
      record: normalizeRegistration(found.id, found.data() as Record<string, unknown>),
    };
  } catch (error) {
    if (isPermissionDeniedError(error)) {
      return { status: 'permission_denied' };
    }
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function lookupRegistration(
  identifier: string
): Promise<LookupRegistrationResult> {
  const trimmed = identifier.trim();
  if (!trimmed) return { status: 'not_found' };

  if (PASS_ID_PATTERN.test(trimmed.toUpperCase())) {
    return getRegistrationByPassId(trimmed);
  }

  return getRegistrationByUserId(trimmed);
}

export interface ManagedRegistrationsResult {
  records: InvitationRecord[];
  listDenied: boolean;
}

/**
 * Bounded list fetch for verified admin (reports listDenied when Firestore rules reject listing).
 */
export async function listManagedRegistrationsWithStatus(
  userId: string,
  isAdminUser: boolean
): Promise<ManagedRegistrationsResult> {
  if (!userId) return { records: [], listDenied: false };

  if (!isAdminUser) {
    const own = await getRegistrationByUserId(userId);
    return { records: own.status === 'found' ? [own.record] : [], listDenied: false };
  }

  const path = REGISTRATIONS_COLLECTION;
  try {
    const q = query(collection(db, REGISTRATIONS_COLLECTION), limit(100));
    const snap = await getDocs(q);
    const rows = snap.docs.map((d) =>
      normalizeRegistration(d.id, d.data() as Record<string, unknown>)
    );
    return {
      records: rows.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || '')),
      listDenied: false,
    };
  } catch (error) {
    if (isPermissionDeniedError(error)) {
      const own = await getRegistrationByUserId(userId);
      return {
        records: own.status === 'found' ? [own.record] : [],
        listDenied: true,
      };
    }
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/**
 * Bounded list fetch helper returning just the registration records.
 */
export async function listManagedRegistrations(
  userId: string,
  isAdminUser: boolean
): Promise<InvitationRecord[]> {
  const { records } = await listManagedRegistrationsWithStatus(userId, isAdminUser);
  return records;
}

/**
 * Admin-only delete helper matching firestore.rules (`allow delete: if isValidId(userId) && isAdmin()`).
 */
export async function deleteRegistration(userId: string): Promise<void> {
  if (!userId.trim()) return;
  const path = `${REGISTRATIONS_COLLECTION}/${userId}`;
  try {
    await deleteDoc(doc(db, REGISTRATIONS_COLLECTION, userId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Creates or updates a document matching all 14 required fields in firestore.rules.
 */
export async function saveRegistration(
  draft: InvitationDraft,
  existingRecord: InvitationRecord | null,
  isAdminUser = false
): Promise<InvitationRecord> {
  const userId = existingRecord?.userId || draft.userId.trim();
  const email = (existingRecord?.email || draft.email).trim().slice(0, FIELD_LIMITS.email.max);
  const fullName = draft.fullName.trim().slice(0, FIELD_LIMITS.fullName.max);
  const department = draft.department.trim().slice(0, FIELD_LIMITS.department.max);
  const attendance: AttendanceOption = draft.attendance;
  const guestCount = attendance === 'no' ? 0 : Math.max(0, Math.min(10, Math.floor(draft.guestCount)));
  const guestNames =
    attendance === 'no'
      ? []
      : draft.guestNames
          .map((n) => n.trim().slice(0, FIELD_LIMITS.guestName.max))
          .filter(Boolean)
          .slice(0, guestCount);
  const declineReason =
    attendance === 'no'
      ? draft.declineReason.trim().slice(0, FIELD_LIMITS.declineReason.max)
      : '';
  const iconicTitle = draft.iconicTitle.trim().slice(0, FIELD_LIMITS.iconicTitle.max);
  const signatureQuote = draft.signatureQuote.trim().slice(0, FIELD_LIMITS.signatureQuote.max);
  const photoDataUrl = isValidPhotoDataUrl(draft.photoDataUrl) ? draft.photoDataUrl : '';
  const tableNumber = isAdminUser
    ? draft.tableNumber.trim().slice(0, FIELD_LIMITS.tableNumber.max)
    : existingRecord?.tableNumber || '';
  const seatNumber = isAdminUser
    ? draft.seatNumber.trim().slice(0, FIELD_LIMITS.seatNumber.max)
    : existingRecord?.seatNumber || '';
  const passId =
    existingRecord?.passId ||
    (draft.passId.trim().toUpperCase() && PASS_ID_PATTERN.test(draft.passId.trim().toUpperCase())
      ? draft.passId.trim().toUpperCase()
      : generatePassId(fullName));

  const docRef = doc(db, REGISTRATIONS_COLLECTION, userId);
  const path = `${REGISTRATIONS_COLLECTION}/${userId}`;

  if (existingRecord) {
    try {
      const updatePayload: Record<string, unknown> = {
        fullName,
        department,
        attendance,
        guestCount,
        guestNames,
        declineReason,
        iconicTitle,
        signatureQuote,
        photoDataUrl,
        updatedAt: serverTimestamp(),
      };
      if (isAdminUser) {
        if (tableNumber !== (existingRecord.tableNumber || '')) {
          updatePayload.tableNumber = tableNumber;
        }
        if (seatNumber !== (existingRecord.seatNumber || '')) {
          updatePayload.seatNumber = seatNumber;
        }
      }
      await updateDoc(docRef, updatePayload);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  } else {
    try {
      const createPayload: Record<string, unknown> = {
        userId,
        email,
        fullName,
        department,
        attendance,
        guestCount,
        guestNames,
        declineReason,
        iconicTitle,
        signatureQuote,
        photoDataUrl,
        passId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (isAdminUser) {
        createPayload.tableNumber = tableNumber;
        createPayload.seatNumber = seatNumber;
      }
      await setDoc(docRef, createPayload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }

  const refetched = await getRegistrationByUserId(userId);
  if (refetched.status === 'found') {
    return refetched.record;
  }

  return {
    userId,
    email,
    fullName,
    department,
    attendance,
    guestCount,
    guestNames,
    declineReason,
    iconicTitle,
    signatureQuote,
    photoDataUrl,
    tableNumber,
    seatNumber,
    passId,
    createdAt: existingRecord?.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export function buildInvitationShareUrl(userId: string): string {
  if (typeof window === 'undefined') return `?uid=${encodeURIComponent(userId)}`;
  const url = new URL(window.location.href);
  url.search = '';
  url.searchParams.set('uid', userId);
  return url.toString();
}
