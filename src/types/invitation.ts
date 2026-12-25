export type AttendanceOption = 'yes' | 'no';

export interface InvitationRecord {
  passId: string;
  fullName: string;
  department: string;
  attendance: AttendanceOption;
  iconicTitle?: string;
  signatureQuote?: string;
  photoUrl?: string;
  ownerId: string;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface InvitationPrivateContact {
  phone?: string;
  email?: string;
  ownerId: string;
  updatedAt?: string | null;
}

export interface InvitationDraft {
  passId: string;
  fullName: string;
  department: string;
  attendance: AttendanceOption;
  iconicTitle: string;
  signatureQuote: string;
  photoUrl: string;
  phone: string;
  email: string;
}

export type CardSide = 'front' | 'back';
