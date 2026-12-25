export type AssetSlotStatus = 'ready' | 'placeholder' | 'optional';

export interface EditorialAssetSlot {
  id: string;
  pageNumber: string;
  section: string;
  placeholderTitle: string;
  placeholderHint: string;
  aspectRatio: '2:3' | '3:4' | '16:9' | '1:1';
  status: AssetSlotStatus;
  src: string | null;
  originalSource: string | null;
  subjectLabel?: string;
  alt: string;
  objectPosition?: string;
}

/**
 * Centralized visual slot registry for the two-sided Invitation Card.
 * When a guest record in Firebase supplies `photoUrl`, it overrides `invitationPortrait.src`.
 */
export const EDITORIAL_ASSETS = {
  invitationPortrait: {
    id: 'invitation-portrait',
    pageNumber: '01',
    section: 'Thư mời',
    placeholderTitle: 'Chờ bổ sung ảnh',
    placeholderHint: 'Gắn photoUrl từ Firebase hoặc ảnh chân dung XBOT (2:3)',
    aspectRatio: '2:3',
    status: 'placeholder',
    src: null,
    originalSource: null,
    alt: 'Ảnh chân dung khách mời trên mặt trước thiệp mời YEP 2026',
    objectPosition: '50% 20%',
  },
} as const satisfies Record<string, EditorialAssetSlot>;

export type EditorialAssetKey = keyof typeof EDITORIAL_ASSETS;
