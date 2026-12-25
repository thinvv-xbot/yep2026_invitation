export type AttendanceOption = 'yes' | 'no';

export interface InvitationRecord {
  userId: string;
  email: string;
  fullName: string;
  department: string;
  attendance: AttendanceOption;
  guestCount: number;
  guestNames: string[];
  declineReason: string;
  iconicTitle: string;
  signatureQuote: string;
  photoDataUrl: string;
  passId: string;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface InvitationDraft {
  userId: string;
  email: string;
  fullName: string;
  department: string;
  attendance: AttendanceOption;
  guestCount: number;
  guestNames: string[];
  declineReason: string;
  iconicTitle: string;
  signatureQuote: string;
  photoDataUrl: string;
  passId: string;
}

export type CardSide = 'front' | 'back';
