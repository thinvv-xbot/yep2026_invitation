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
  InvitationPrivateContact,
  InvitationRecord,
} from '../types/invitation';
import { db, handleFirestoreError, OperationType } from './firebase';

/**
 * Primary Firestore collection holding publicly shareable invitation display records.
 * Update this constant if your external registration form writes to a different collection.
 */
export const INVITATIONS_COLLECTION = 'invitations';

/**
 * Constraints mirrored verbatim from firebase-blueprint.json & firestore.rules.
 */
export const FIELD_LIMITS = {
  passId: { min: 3, max: 64 },
  fullName: { min: 2, max: 120 },
  department: { min: 1, max: 80 },
  iconicTitle: { max: 100 },
  signatureQuote: { max: 200 },
  photoUrl: { max: 500 },
  phone: { max: 32 },
  email: { max: 120 },
} as const;

export const PASS_ID_PATTERN = /^[a-zA-Z0-9_\-]+$/;
export const PHOTO_URL_PATTERN = /^(|https?:\/\/.+|\/.+)$/;
export const PHONE_PATTERN = /^[0-9+\-\s()]*$/;
export const EMAIL_PATTERN = /^(|[^\s@]+@[^\s@]+\.[^\s@]+)$/;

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

function normalizeInvitation(id: string, raw: Record<string, unknown>): InvitationRecord {
  const fullName = typeof raw.fullName === 'string' ? raw.fullName.trim() : '';
  const department = typeof raw.department === 'string' ? raw.department.trim() : '';
  const iconicTitle = typeof raw.iconicTitle === 'string' ? raw.iconicTitle.trim() : '';
  const signatureQuote =
    typeof raw.signatureQuote === 'string' ? raw.signatureQuote.trim() : '';
  const photoUrl = typeof raw.photoUrl === 'string' ? raw.photoUrl.trim() : '';

  return {
    passId: typeof raw.passId === 'string' && raw.passId.trim() ? raw.passId.trim() : id,
    fullName,
    department,
    attendance: normalizeAttendance(raw.attendance),
    iconicTitle: iconicTitle || undefined,
    signatureQuote: signatureQuote || undefined,
    photoUrl: photoUrl && PHOTO_URL_PATTERN.test(photoUrl) ? photoUrl : undefined,
    ownerId: typeof raw.ownerId === 'string' ? raw.ownerId : '',
    createdAt: formatTimestamp(raw.createdAt),
    updatedAt: formatTimestamp(raw.updatedAt),
  };
}

export function sanitizePassId(input: string): string {
  return input.trim().toUpperCase().replace(/[^A-Z0-9_\-]/g, '');
}

export function isValidPassIdFormat(id: string): boolean {
  const trimmed = id.trim();
  return (
    trimmed.length >= FIELD_LIMITS.passId.min &&
    trimmed.length <= FIELD_LIMITS.passId.max &&
    PASS_ID_PATTERN.test(trimmed)
  );
}

export function generatePassId(fullName: string): string {
  const clean = fullName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z]/g, '');
  const prefix = (clean.slice(0, 2) || 'IC').padEnd(2, 'X');
  const randomSuffix = String(Math.floor(1000 + Math.random() * 9000));
  return `XBT-2026-${prefix}${randomSuffix}`;
}

export function validateInvitationDraft(
  draft: InvitationDraft
): Partial<Record<keyof InvitationDraft, string>> {
  const errors: Partial<Record<keyof InvitationDraft, string>> = {};
  const passId = draft.passId.trim();
  const fullName = draft.fullName.trim();
  const department = draft.department.trim();
  const iconicTitle = draft.iconicTitle.trim();
  const signatureQuote = draft.signatureQuote.trim();
  const photoUrl = draft.photoUrl.trim();
  const phone = draft.phone.trim();
  const email = draft.email.trim();

  if (passId && !isValidPassIdFormat(passId)) {
    errors.passId = 'Mã mời gồm 3–64 ký tự (chữ, số, gạch nối hoặc gạch dưới).';
  }
  if (fullName.length < FIELD_LIMITS.fullName.min) {
    errors.fullName = 'Nhập họ tên tối thiểu 2 ký tự.';
  } else if (fullName.length > FIELD_LIMITS.fullName.max) {
    errors.fullName = `Họ tên tối đa ${FIELD_LIMITS.fullName.max} ký tự.`;
  }
  if (department.length < FIELD_LIMITS.department.min) {
    errors.department = 'Vui lòng nhập phòng ban.';
  } else if (department.length > FIELD_LIMITS.department.max) {
    errors.department = `Phòng ban tối đa ${FIELD_LIMITS.department.max} ký tự.`;
  }
  if (iconicTitle.length > FIELD_LIMITS.iconicTitle.max) {
    errors.iconicTitle = `Danh hiệu tối đa ${FIELD_LIMITS.iconicTitle.max} ký tự.`;
  }
  if (signatureQuote.length > FIELD_LIMITS.signatureQuote.max) {
    errors.signatureQuote = `Câu nói tối đa ${FIELD_LIMITS.signatureQuote.max} ký tự.`;
  }
  if (photoUrl && (photoUrl.length > FIELD_LIMITS.photoUrl.max || !PHOTO_URL_PATTERN.test(photoUrl))) {
    errors.photoUrl = 'URL ảnh phải bắt đầu bằng https://, http:// hoặc /.';
  }
  if (phone && (phone.length > FIELD_LIMITS.phone.max || !PHONE_PATTERN.test(phone))) {
    errors.phone = 'Số điện thoại không hợp lệ.';
  }
  if (email && (email.length > FIELD_LIMITS.email.max || !EMAIL_PATTERN.test(email))) {
    errors.email = 'Email không hợp lệ.';
  }

  return errors;
}

/**
 * Public single-document fetch for shareable invitation links (?id=<passId>).
 */
export async function getInvitationById(passId: string): Promise<InvitationRecord | null> {
  const trimmed = passId.trim();
  if (!isValidPassIdFormat(trimmed)) {
    return null;
  }

  const path = `${INVITATIONS_COLLECTION}/${trimmed}`;
  try {
    const snap = await getDoc(doc(db, INVITATIONS_COLLECTION, trimmed));
    if (!snap.exists()) {
      return null;
    }
    return normalizeInvitation(snap.id, snap.data() as Record<string, unknown>);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

/**
 * Bounded list fetch for signed-in owners or verified admins.
 */
export async function listManagedInvitations(
  userId: string,
  isAdminUser: boolean
): Promise<InvitationRecord[]> {
  if (!userId) return [];
  const path = INVITATIONS_COLLECTION;
  try {
    const q = isAdminUser
      ? query(collection(db, INVITATIONS_COLLECTION), limit(50))
      : query(
          collection(db, INVITATIONS_COLLECTION),
          where('ownerId', '==', userId),
          limit(50)
        );
    const snap = await getDocs(q);
    const rows = snap.docs.map((d) =>
      normalizeInvitation(d.id, d.data() as Record<string, unknown>)
    );
    return rows.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/**
 * Optional read of isolated PII contact doc for owner/admin edit view.
 */
export async function getPrivateContact(
  passId: string
): Promise<InvitationPrivateContact | null> {
  if (!isValidPassIdFormat(passId)) return null;
  const path = `${INVITATIONS_COLLECTION}/${passId}/private/contact`;
  try {
    const snap = await getDoc(doc(db, INVITATIONS_COLLECTION, passId, 'private', 'contact'));
    if (!snap.exists()) return null;
    const raw = snap.data() as Record<string, unknown>;
    return {
      phone: typeof raw.phone === 'string' ? raw.phone : '',
      email: typeof raw.email === 'string' ? raw.email : '',
      ownerId: typeof raw.ownerId === 'string' ? raw.ownerId : '',
      updatedAt: formatTimestamp(raw.updatedAt),
    };
  } catch {
    return null;
  }
}

/**
 * Saves an invitation record (and isolated private contact doc when phone/email are present).
 */
export async function saveInvitation(
  draft: InvitationDraft,
  currentUserUid: string,
  existingRecord: InvitationRecord | null
): Promise<InvitationRecord> {
  const passId = (draft.passId.trim() || existingRecord?.passId || generatePassId(draft.fullName)).slice(
    0,
    FIELD_LIMITS.passId.max
  );
  const fullName = draft.fullName.trim().slice(0, FIELD_LIMITS.fullName.max);
  const department = draft.department.trim().slice(0, FIELD_LIMITS.department.max);
  const iconicTitle = draft.iconicTitle.trim().slice(0, FIELD_LIMITS.iconicTitle.max);
  const signatureQuote = draft.signatureQuote.trim().slice(0, FIELD_LIMITS.signatureQuote.max);
  const photoUrl = draft.photoUrl.trim().slice(0, FIELD_LIMITS.photoUrl.max);
  const phone = draft.phone.trim().slice(0, FIELD_LIMITS.phone.max);
  const email = draft.email.trim().slice(0, FIELD_LIMITS.email.max);

  const invitationRef = doc(db, INVITATIONS_COLLECTION, passId);
  const publicPath = `${INVITATIONS_COLLECTION}/${passId}`;

  if (existingRecord) {
    try {
      await updateDoc(invitationRef, {
        fullName,
        department,
        attendance: draft.attendance,
        iconicTitle,
        signatureQuote,
        photoUrl,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, publicPath);
    }
  } else {
    try {
      await setDoc(invitationRef, {
        passId,
        fullName,
        department,
        attendance: draft.attendance,
        iconicTitle,
        signatureQuote,
        photoUrl,
        ownerId: currentUserUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, publicPath);
    }
  }

  // Save PII contact strictly inside isolated subcollection when provided
  if (phone || email) {
    const contactRef = doc(db, INVITATIONS_COLLECTION, passId, 'private', 'contact');
    const contactPath = `${INVITATIONS_COLLECTION}/${passId}/private/contact`;
    try {
      const contactSnap = await getDoc(contactRef);
      if (contactSnap.exists()) {
        await updateDoc(contactRef, {
          phone,
          email,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(contactRef, {
          phone,
          email,
          ownerId: existingRecord?.ownerId || currentUserUid,
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, contactPath);
    }
  }

  const saved = await getInvitationById(passId);
  if (saved) return saved;

  return {
    passId,
    fullName,
    department,
    attendance: draft.attendance,
    iconicTitle: iconicTitle || undefined,
    signatureQuote: signatureQuote || undefined,
    photoUrl: photoUrl || undefined,
    ownerId: existingRecord?.ownerId || currentUserUid,
    createdAt: existingRecord?.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Deletes an invitation record and its private contact doc if present.
 */
export async function deleteInvitation(passId: string): Promise<void> {
  if (!isValidPassIdFormat(passId)) return;
  const contactRef = doc(db, INVITATIONS_COLLECTION, passId, 'private', 'contact');
  try {
    await deleteDoc(contactRef);
  } catch {
    // Contact doc may not exist; proceed to delete parent
  }

  const invitationRef = doc(db, INVITATIONS_COLLECTION, passId);
  try {
    await deleteDoc(invitationRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${INVITATIONS_COLLECTION}/${passId}`);
  }
}

export function buildInvitationShareUrl(passId: string): string {
  if (typeof window === 'undefined') return `?id=${encodeURIComponent(passId)}`;
  const url = new URL(window.location.href);
  url.search = '';
  url.searchParams.set('id', passId);
  return url.toString();
}
