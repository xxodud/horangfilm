export interface PortfolioCase {
  id: string;
  title: string;
  subtitle: string;
  category: 'kitchen' | 'living' | 'all';
  categoryLabel: string;
  date: string;
  region: string;
  duration: string;
  budget?: string;
  tags: string[];
  description: string[];
  coverImage: string;
  images: string[];
}

export interface GalleryPhoto {
  id: string;
  title: string;
  tag: string;
  image: string;
}

export const PORTFOLIO_CASES: PortfolioCase[] = [
  {
    id: 'war-on-adhesive',
    title: '끈끈이와의 전쟁',
    subtitle: '노후 필름 완전 박리 & 도어 평탄화 정밀 복원 시공',
    category: 'living',
    categoryLabel: '도어 · 복원 시공',
    date: '2025.06.13',
    region: '서울 전체',
    duration: '1일 소요',
    tags: ['기존 필름 제거', '끈끈이 완전 박리', '구멍 퍼티 평탄화', '인테리어필름 시공'],
    description: [
      '이번 현장은 기존 필름이 오래되어 표면에 단단히 눌어붙어 있던 현장이었습니다.',
      '기존 필름을 제거하니 잔여 접착제(끈끈이)가 너무 많이 남아 있어, 전용 박리 작업으로 흔적 없이 모두 제거한 뒤 밑작업을 진행했습니다.',
      '문에 나 있던 큰 구멍까지 꼼꼼하게 퍼티로 메우고 평평하게 샌딩 작업한 후, 새 문처럼 깔끔하게 인테리어필름을 시공 완료했습니다.',
    ],
    coverImage: '/images/portfolio/case1/01.webp',
    images: [
      '/images/portfolio/case1/01.webp',
      '/images/portfolio/case1/02.webp',
      '/images/portfolio/case1/03.webp',
      '/images/portfolio/case1/04.webp',
      '/images/portfolio/case1/05.webp',
      '/images/portfolio/case1/06.webp',
      '/images/portfolio/case1/07.webp',
      '/images/portfolio/case1/08.webp',
      '/images/portfolio/case1/09.webp',
    ],
  },
  {
    id: 'kitchen-upper-lower',
    title: '주방 상하부장 리폼',
    subtitle: '철거 없이 하루 만에 완성한 강남구 주방 상하부장 시공 전후',
    category: 'kitchen',
    categoryLabel: '주방 · 싱크대',
    date: '2025.06.29',
    region: '서울 강남구',
    duration: '1일 소요',
    tags: ['주방 상하부장', '시공 전후 비교', '당일 완성', '실리콘 마감'],
    description: [
      '기존 주방의 구조를 그대로 살리면서 상부장과 하부장 전체를 트렌디한 컬러 필름으로 톤업한 시공 전후 사례입니다.',
      '도어 라인과 엣지, 손잡이 및 몰딩 접합부까지 1mm 오차 없이 정교하게 마감하여 마치 새 싱크대로 교체한 듯한 깔끔한 주방 분위기를 완성했습니다.',
    ],
    coverImage: '/images/portfolio/case2/01.webp',
    images: [
      '/images/portfolio/case2/01.webp',
      '/images/portfolio/case2/02.webp',
      '/images/portfolio/case2/03.webp',
      '/images/portfolio/case2/04.webp',
      '/images/portfolio/case2/05.webp',
      '/images/portfolio/case2/06.webp',
    ],
  },
  {
    id: 'nationwide-premium-film',
    title: '젊은 감각과 완벽 마감, 호랑필름의 전국 인테리어필름 시공',
    subtitle: '주방·도어·가구부터 상업공간 아치 도어·파우더룸·라커룸까지 토탈 시공',
    category: 'all',
    categoryLabel: '주거 · 상업 전체',
    date: '2026.07.28',
    region: '전국 전체',
    duration: '맞춤 일정',
    budget: '250,000원~ (부분/전체 맞춤 견적)',
    tags: [
      '싱크대/상하부장',
      '문/문틀',
      '몰딩/걸레받이',
      '샷시',
      '신발장',
      '중문',
      '옷장/붙박이장',
      '현관문',
      '상업공간',
    ],
    description: [
      '오래된 주방, 칙칙한 가구 때문에 고민이 많으셨나요? 새것처럼 바꾸고 싶지만 비용 부담에 망설이셨다면 호랑필름이 그 해답을 제시합니다. 낡고 색 바랜 주방 가구에 인테리어필름을 시공하면 마치 새 주방으로 이사 온 듯한 놀라운 변화를 경험하실 수 있습니다.',
      '집안의 문이나 벽면은 공간의 첫인상을 결정하는 중요한 요소입니다. 모던하고 세련된 도어 필름부터 고급스러운 스톤·우드 질감까지, 숙련된 호랑필름 팀이 작은 디테일 하나하나 놓치지 않고 최고 수준의 마감 퀄리티를 약속드립니다.',
      '아파트·주택뿐만 아니라 상업 공간 시공에도 탁월한 전문성을 자랑합니다. 개성 있는 아치형 도어, 파우더룸 가구, 라커룸까지 어떤 공간이든 합리적인 가격과 정교한 손길로 특별한 매력을 더해드립니다.',
    ],
    coverImage: '/images/portfolio/case3/01.webp',
    images: [
      '/images/portfolio/case3/01.webp',
      '/images/portfolio/case3/02.webp',
      '/images/portfolio/case3/03.webp',
      '/images/portfolio/case3/04.webp',
      '/images/portfolio/case3/05.webp',
      '/images/portfolio/case3/06.webp',
      '/images/portfolio/case3/07.webp',
      '/images/portfolio/case3/08.webp',
    ],
  },
];

// 숨고 프로필 '사진 및 동영상' 중 동영상을 제외한 사진 6장 전체
export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'snap-01',
    title: '주거·상업 현장 정밀 마감 스냅 #01',
    tag: '호랑필름 현장 사진',
    image: '/images/gallery/01.webp',
  },
  {
    id: 'snap-02',
    title: '주거·상업 현장 정밀 마감 스냅 #02',
    tag: '호랑필름 현장 사진',
    image: '/images/gallery/02.webp',
  },
  {
    id: 'snap-03',
    title: '주거·상업 현장 정밀 마감 스냅 #03',
    tag: '호랑필름 현장 사진',
    image: '/images/gallery/03.webp',
  },
  {
    id: 'snap-04',
    title: '주거·상업 현장 정밀 마감 스냅 #04',
    tag: '호랑필름 현장 사진',
    image: '/images/gallery/04.webp',
  },
  {
    id: 'snap-05',
    title: '주거·상업 현장 정밀 마감 스냅 #05',
    tag: '호랑필름 현장 사진',
    image: '/images/gallery/05.webp',
  },
  {
    id: 'snap-06',
    title: '주거·상업 현장 정밀 마감 스냅 #06',
    tag: '호랑필름 현장 사진',
    image: '/images/gallery/06.webp',
  },
];
