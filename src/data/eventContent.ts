/**
 * Centralized event and invitation card copy (Vietnamese).
 * Brand names such as XBOT, YEP, and THE ICONS ISSUE are preserved.
 */
export const EVENT_CONFIG = {
  magazineTitle: 'XBOT MAGAZINE',
  issueTitle: 'THE ICONS ISSUE',
  edition: 'VOL. 2026',
  eventName: 'YEAR END PARTY 2026',
  theme: 'THE ICONS ISSUE',
  date: '[NGÀY SỰ KIỆN]',
  time: '[GIỜ SỰ KIỆN]',
  venue: '[ĐỊA ĐIỂM]',
  dressCode: '[TRANG PHỤC]',
  contactEmail: 'events@xbot-magazine.com',
  contactSite: 'www.xbot-yep2026.com',
  barcodeDigits: '100 10000 00101 000011',
} as const;

export const EVENT_TIMELINE = [
  {
    act: 'ACT 01',
    time: '17:30',
    title: 'Thảm Xanh',
    detail: 'Ký tên lưu niệm & chụp ảnh tại Studio Bìa Tạp Chí',
    highlight: false,
  },
  {
    act: 'ACT 02',
    time: '18:30',
    title: 'Sân Khấu Chính',
    detail: 'Chia sẻ tổng kết 2026 & trao giải XBOT Icons',
    highlight: true,
  },
  {
    act: 'ACT 03',
    time: '19:30',
    title: 'Gala Dinner',
    detail: 'Tiệc tối, biểu diễn văn nghệ & bốc thăm may mắn',
    highlight: false,
  },
  {
    act: 'ACT 04',
    time: '21:00',
    title: 'Afterparty',
    detail: 'Nâng ly chúc mừng năm mới & giao lưu tự do',
    highlight: false,
  },
] as const;

export const INVITATION_COPY = {
  headline: 'BẠN LÀ MỘT PHẦN CÂU CHUYỆN.',
  intro:
    'Bạn không chỉ tham dự một buổi tiệc — bạn đang bước lên trang ấn bản sưu tầm dành cho những người làm nên 2026.',
  body:
    'Chân dung ánh xanh, lễ vinh danh, âm nhạc sống động và hội ngộ những gương mặt quen thuộc trong đêm chụp bìa của năm.',
  highlights: [
    { index: '01', label: 'Thảm đỏ', detail: 'Studio chụp chân dung' },
    { index: '02', label: 'Sân khấu chính', detail: 'Vinh danh Icons 2026' },
    { index: '03', label: 'Afterparty', detail: 'DJ trực tiếp & nâng ly' },
  ],
} as const;

/**
 * Exact department values synced with the registration form Firestore schema.
 */
export const DEPARTMENTS = [
  'Ban Lãnh đạo',
  'Chăm sóc khách hàng',
  'Dev',
  'Khối văn phòng',
  'Kinh doanh',
  'Triển khai',
  'Khác',
] as const;
