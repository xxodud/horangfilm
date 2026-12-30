export const SOCIAL_LINKS = {
  kakao: 'https://open.kakao.com/me/horang_film',
  youtube: 'https://youtube.com/@horang_film?si=zlaPAy7smHXdTK_q',
  instagram: 'https://www.instagram.com/horang_film',
  soomgo: 'https://soomgo.com/profile/users/4430643',
} as const;

export const COMPANY_INFO = {
  brandEn: 'Horang Film',
  brandKo: '호랑필름',
  oneLiner:
    '강렬함과 아름다움의 조화 호랑필름입니다. 트렌디한 감각과 섬세함으로 필름 시공에 진심을 담습니다. 거주공간 및 상업공간 전문',
  shortHeadline: '강렬함과 아름다움의 조화, 공간에 진심을 입히다',
  location: '서울 송파구 (수도권 100km · 전국 출장 시공)',
  career: '총 경력 10년+',
  rating: '5.0',
  responseSpeed: '평균 5분 내 로켓응답',
  hours: '매일 06:00 – 23:00 (오픈카톡 상시 접수)',
  asWarranty: '1년 빠른 책임 A/S',
  highlights: [
    '모두가 만족할 수 있는 깔끔한 1mm 정밀 마감',
    '거품 없는 합리적인 정찰제 견적 & 무료 상담',
    '시공 후 1년간 빠른 책임 A/S 및 투명한 소통',
    '깔끔한 마무리를 위한 실리콘 코킹 서비스 지원',
  ],
  paymentMethods: '숨고페이 · 카드결제 · 계좌이체 · 현금결제 · 세금계산서 발행 가능',
} as const;

export const NAV_ITEMS = [
  { label: '회사 및 제품 스토리', to: '/story' },
  { label: '시공사례', to: '/portfolio' },
  { label: '셀프 스타일링', to: '/styling' },
  { label: '상담문의', to: '/contact' },
] as const;

export const SPACE_TYPES = ['아파트 · 주거', '빌라 · 주택', '상업 · 오피스'] as const;

export const CONSTRUCTION_PARTS = [
  '주방 · 싱크대',
  '방문 · 문틀',
  '샷시 · 현관문',
  '가구',
  '전체 시공',
] as const;
