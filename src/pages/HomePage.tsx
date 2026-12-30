import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { TigerLogo } from '../components/TigerLogo';
import { COMPANY_INFO, SOCIAL_LINKS } from '../data/brand';
import { PORTFOLIO_CASES } from '../data/portfolio';

interface HomePageProps {
  heroReady: boolean;
  onOpenQuote: (initialPart?: string) => void;
}

interface FilmTheme {
  key: string;
  name: string;
  shortName: string;
  code: string;
  summary: string;
  dot: string;
  wall: string;
  upper: string;
  lower: string;
  door: string;
  doorFrame: string;
  backsplash: string;
}

const FILM_THEMES: FilmTheme[] = [
  {
    key: 'warmWhite',
    name: '매트 웜화이트 (KS504 · Solid)',
    shortName: '매트 웜화이트',
    code: 'KCC 비센티 · KS504 정품 필름',
    summary: '가장 인기 있는 화사한 무광 아이보리 화이트',
    dot: '#F7F5F0',
    wall: '#F6F3EC',
    upper: '#F7F5F0',
    lower: '#EFECE4',
    door: '#F7F5F0',
    doorFrame: '#E3DDD1',
    backsplash: '#EAE6DE',
  },
  {
    key: 'sandGreige',
    name: '샌드 그레이지 (SM933 · Super Matt)',
    shortName: '샌드 그레이지',
    code: 'KCC 비센티 · SM933 슈퍼매트',
    summary: '차분하고 세련된 호텔식 미니멀 톤',
    dot: '#D8CFC2',
    wall: '#F2EFEA',
    upper: '#DFD7CB',
    lower: '#CFC5B6',
    door: '#D8CFC2',
    doorFrame: '#C4B9A9',
    backsplash: '#E7E2DA',
  },
  {
    key: 'naturalOak',
    name: '내추럴 오크 (OW793 · Synchro Wood)',
    shortName: '내추럴 오크',
    code: 'KCC 비센티 · OW793 싱크로 우드',
    summary: '따뜻하고 입체적인 천연 원목 우드 결',
    dot: '#D4B485',
    wall: '#F7F4EE',
    upper: '#F5F2EB',
    lower: '#D4B485',
    door: '#DEC298',
    doorFrame: '#C6A574',
    backsplash: '#ECE7DF',
  },
  {
    key: 'darkStone',
    name: '다크 슬레이트 스톤 (ST693 · Stone)',
    shortName: '다크 스톤',
    code: 'KCC 비센티 · ST693 방염 석재',
    summary: '묵직하고 고급스러운 프리미엄 석재감',
    dot: '#48494C',
    wall: '#EAE8E4',
    upper: '#4A4B4E',
    lower: '#313235',
    door: '#3E3F42',
    doorFrame: '#252629',
    backsplash: '#D4D2CE',
  },
  {
    key: 'horangAmber',
    name: '호랑 앰버 우드 (GD009 · Grande Wood)',
    shortName: '호랑 앰버 포인트',
    code: '호랑필름 시그니처 · 상업·포인트 마감',
    summary: '감각적인 카페·쇼룸을 위한 앰버 포인트',
    dot: '#DC993B',
    wall: '#FAF7F0',
    upper: '#F2EDD5',
    lower: '#DC993B',
    door: '#DC993B',
    doorFrame: '#18181B',
    backsplash: '#EFEAE0',
  },
];

const SPACE_SOLUTIONS = [
  {
    key: 'kitchen',
    num: '01',
    duration: '평균 1일 시공',
    title: '주방 · 싱크대 리폼',
    shortDesc:
      '상·하부장, 아일랜드 식탁, 냉장고장까지 교체 비용의 1/3 수준으로 깔끔하고 위생적인 매트 주방으로 바꿉니다.',
    tag: '내오염 · 방수 프리미엄 필름',
    partName: '주방 · 싱크대',
    scope: '상·하부장, 아일랜드, 냉장고장, 키큰장',
    film: 'KCC 비센티 KS517 매트 · OW782 싱크로 우드',
    detailDuration: '평균 1일 (당일 사용 가능)',
  },
  {
    key: 'door',
    num: '02',
    duration: '평균 1~2일 시공',
    title: '방문 · 문틀 · 몰딩',
    shortDesc:
      '오래된 체리목·황변 문틀과 구멍·흠집까지 퍼티 평탄화 후 1mm 오차 없는 모던 무광 톤으로 마감합니다.',
    tag: '정밀 퍼티 · 끈끈이 완전 박리',
    partName: '방문 · 문틀',
    scope: '방문, 문틀, 천장 몰딩, 걸레받이, 중문',
    film: 'KCC 비센티 KS504 · SM951 슈퍼매트',
    detailDuration: '평균 1~2일',
  },
  {
    key: 'furniture',
    num: '03',
    duration: '평균 1일 시공',
    title: '가구 · 붙박이장 · 신발장',
    shortDesc:
      '오래된 붙박이장, 화장대, 신발장, 식탁과 수납 가구를 버리지 않고 새 가구처럼 친환경 리폼합니다.',
    tag: '가구 리폼 · 친환경 프탈레이트 프리',
    partName: '가구',
    scope: '붙박이장, 신발장, 화장대, 서랍장, 식탁',
    film: 'KCC 비센티 KF645 패브릭 · PW729 우드 · ST702 스톤',
    detailDuration: '평균 0.5~1일',
  },
  {
    key: 'commercial',
    num: '04',
    duration: '야간·주말 협의 가능',
    title: '샷시 · 현관문 · 상업공간',
    shortDesc:
      '창호·현관문부터 카페 카운터, 파우더룸, 라커룸, 아치형 도어까지 방염 정품 필름으로 감각 있게 완성합니다.',
    tag: 'KFI 방염 인증 · 거주/상업 전문',
    partName: '상업 공간',
    scope: '샷시, 현관문, 상가 카운터, 아치 도어, 라커룸',
    film: 'KCC 비센티 KFI 방염 우드 · 스톤 · 메탈',
    detailDuration: '맞춤 일정 협의 (야간·주말 가능)',
  },
];

export const HomePage: React.FC<HomePageProps> = ({ heroReady, onOpenQuote }) => {
  const [activeTheme, setActiveTheme] = useState<FilmTheme>(FILM_THEMES[0]);
  const [selectedSpace, setSelectedSpace] = useState<(typeof SPACE_SOLUTIONS)[number] | null>(null);
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY < 900) setScrollY(window.scrollY);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className={heroReady ? 'hero-ready' : ''}>
      {/* ================================================================= */}
      {/* 1. FULL-VIEWPORT WARM AMBER EDITORIAL HERO                        */}
      {/* ================================================================= */}
      <section className="relative min-h-screen flex items-center pt-24 sm:pt-28 pb-20 sm:pb-28 hero-amber-bg text-white overflow-hidden">
        <div className="absolute inset-0 hero-grid-bg pointer-events-none" />
        <div
          className="absolute -top-24 right-1/4 w-[480px] h-[480px] rounded-full bg-white/25 blur-[120px] pointer-events-none transition-transform duration-700"
          style={{ transform: `translateY(${scrollY * 0.14}px)` }}
        />
        <div
          className="absolute -bottom-32 -left-24 w-[420px] h-[420px] rounded-full bg-cream-muzzle/35 blur-[110px] pointer-events-none transition-transform duration-700"
          style={{ transform: `translateY(${-scrollY * 0.1}px)` }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-center">
            {/* Left Typography */}
            <div className="lg:col-span-7">
              <div className="mask-line mb-5">
                <span className="mask-text !inline-flex w-fit items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/20 border border-white/60 text-xs font-bold text-white tracking-widest uppercase backdrop-blur-sm">
                  <span className="w-2 h-2 rounded-full bg-cream-ivory animate-pulse" />
                  PREMIUM INTERIOR FILM STUDIO
                </span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[60px] font-bold leading-[1.18] tracking-tight mb-6 break-keep text-white drop-shadow-sm">
                <span className="mask-line">
                  <span className="mask-text mask-delay-1">강렬함과 아름다움의</span>
                </span>
                <span className="mask-line">
                  <span className="mask-text mask-delay-2">
                    <span className="text-ink-charcoal">조화</span>, 호랑필름.
                  </span>
                </span>
                <span className="mask-line mt-2">
                  <span className="mask-text mask-delay-3 text-lg sm:text-2xl lg:text-[26px] font-medium text-cream-muzzle">
                    트렌디한 감각과 섬세함으로 공간에 진심을 입힙니다
                  </span>
                </span>
              </h1>

              <div className="mask-line mb-8">
                <p className="mask-text mask-delay-4 text-sm sm:text-base text-white/95 leading-[1.85] max-w-xl break-keep">
                  철거 소음과 폐기물 없이, 경력 10년+ 호랑필름의 1mm 정밀 마감으로
                  주거 공간부터 상업 공간·가구까지 합리적인 비용으로 완전히 새롭게 바꿉니다.
                </p>
              </div>

              {/* Action Pills */}
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 mb-8">
                <Link
                  to="/styling"
                  className="px-5 py-3 rounded-full bg-ink-charcoal hover:bg-white text-cream-ivory hover:text-amber-deep border border-ink-charcoal hover:border-white text-xs sm:text-sm font-bold transition-all shadow-lg flex items-center gap-2"
                >
                  <Camera className="w-4 h-4 text-amber-horang" />
                  <span>내 사진으로 셀프 스타일링</span>
                </Link>
                <button
                  type="button"
                  onClick={() => onOpenQuote()}
                  className="px-5 py-3 rounded-full bg-[#FEE500] hover:bg-cream-ivory text-[#181600] border border-[#E5CC00] text-xs sm:text-sm font-extrabold transition-all shadow-md flex items-center gap-1.5"
                >
                  <MessageCircle className="w-4 h-4 fill-current" />
                  <span>오픈카톡 무료 견적</span>
                </button>
                <Link
                  to="/portfolio"
                  className="px-4 py-3 rounded-full bg-white/20 hover:bg-cream-ivory hover:text-amber-deep border border-white/65 text-white text-xs sm:text-sm font-semibold transition-all backdrop-blur-sm"
                >
                  실제 시공사례 보기 →
                </Link>
              </div>
            </div>

            {/* Right Floating Signature Card */}
            <div className="lg:col-span-5">
              <div className="animate-float relative rounded-3xl p-5 sm:p-7 bg-white/20 border-2 border-white/75 backdrop-blur-xl shadow-2xl">
                <div className="flex items-center justify-between mb-4 sm:mb-5">
                  <span className="font-serif text-xs tracking-[0.2em] uppercase text-white font-bold">
                    Horang Signature
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-cream-ivory text-amber-deep text-[11px] font-bold border border-white">
                    숨고 ★ 5.0 · 로켓응답
                  </span>
                </div>

                <div className="rounded-2xl bg-cream-ivory border border-white p-6 sm:p-8 flex flex-col items-center justify-center text-center shadow-inner mb-5">
                  <TigerLogo className="w-32 h-28 sm:w-40 sm:h-36 mb-2 drop-shadow-sm" />
                  <span className="font-serif font-extrabold text-2xl sm:text-3xl text-ink-charcoal tracking-tight">
                    Horang Film
                  </span>
                  <span className="text-[11px] font-semibold tracking-[0.22em] uppercase text-amber-dark mt-0.5">
                    1MM PRECISION CRAFT
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="p-3 rounded-xl bg-white/25 border border-white/60">
                    <span className="block text-[11px] text-white/90 font-medium">시공 경력</span>
                    <span className="font-serif font-bold text-base text-white">10년+</span>
                  </div>
                  <div className="p-3 rounded-xl bg-white/25 border border-white/60">
                    <span className="block text-[11px] text-white/90 font-medium">숨고 평점</span>
                    <span className="font-serif font-bold text-base text-ink-charcoal">5.0 ★</span>
                  </div>
                  <div className="p-3 rounded-xl bg-white/25 border border-white/60">
                    <span className="block text-[11px] text-white/90 font-medium">평균 응답</span>
                    <span className="font-serif font-bold text-base text-white">5분 내</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Scroll Indicator */}
          <div className="hidden sm:flex flex-col items-center gap-2 absolute bottom-6 left-1/2 -translate-x-1/2 text-white/85">
            <span className="text-[10px] font-bold tracking-[0.25em] uppercase">Scroll</span>
            <div className="w-[1px] h-10 bg-white/40 overflow-hidden relative">
              <div className="scroll-line-dot w-full h-4 bg-white" />
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 2. INFINITE KINETIC MARQUEE STRIP                                 */}
      {/* ================================================================= */}
      <div className="marquee-wrapper bg-amber-dark border-y-2 border-white/80 py-5 sm:py-7 overflow-hidden select-none">
        <div className="marquee-track flex items-center gap-10">
          {[0, 1].map((idx) => (
            <div
              key={idx}
              aria-hidden={idx === 1}
              className="flex items-center gap-10 font-serif font-extrabold text-2xl sm:text-4xl tracking-wide whitespace-nowrap"
            >
              <span className="text-cream-ivory">HORANG FILM</span>
              <span className="text-cream-muzzle">·</span>
              <span className="text-outline-ivory">PREMIUM INTERIOR FILM</span>
              <span className="text-cream-muzzle">·</span>
              <span className="text-cream-ivory">1MM DETAIL</span>
              <span className="text-cream-muzzle">·</span>
              <span className="text-outline-ivory">RESIDENTIAL &amp; COMMERCIAL</span>
              <span className="text-cream-muzzle">·</span>
            </div>
          ))}
        </div>
      </div>

      {/* ================================================================= */}
      {/* 3. 공간별 맞춤 필름 솔루션                                          */}
      {/* ================================================================= */}
      <section className="py-20 sm:py-28 bg-cream-paper">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-12">
            <div>
              <p className="font-serif text-amber-dark text-sm font-bold tracking-[0.16em] uppercase mb-2.5">
                Space Solutions
              </p>
              <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-ink-charcoal leading-[1.3] break-keep">
                공간별 맞춤 필름 솔루션
              </h2>
            </div>
            <p className="text-sm sm:text-base text-ink-slate max-w-md break-keep">
              주방·방문·가구 부분 리폼부터 상업 공간 전체 시공까지,
              KCC 정품 친환경·방염 필름과 정교한 밑작업으로 완성합니다.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {SPACE_SOLUTIONS.map((item) => (
              <article
                key={item.key}
                className="group bg-white rounded-3xl overflow-hidden border border-ink-line hover:border-amber-horang shadow-sm hover:shadow-xl transition-all duration-500 flex flex-col"
              >
                <div className="relative h-52 sm:h-60 overflow-hidden bg-cream-muzzle/50">
                  {item.key === 'kitchen' && (
                    <svg viewBox="0 0 600 320" preserveAspectRatio="xMidYMid slice" className="w-full h-full group-hover:scale-105 transition-transform duration-700">
                      <rect width="600" height="320" fill="#F4F0E8" />
                      <rect x="45" y="32" width="165" height="92" fill="#F9F7F2" stroke="#DCD5C7" strokeWidth="2" />
                      <rect x="214" y="32" width="165" height="92" fill="#F9F7F2" stroke="#DCD5C7" strokeWidth="2" />
                      <rect x="383" y="32" width="165" height="92" fill="#F9F7F2" stroke="#DCD5C7" strokeWidth="2" />
                      <rect x="45" y="124" width="503" height="62" fill="#E3DDD0" />
                      <rect x="40" y="186" width="513" height="12" fill="#FFFFFF" stroke="#D8D1C3" strokeWidth="1.5" />
                      <rect x="45" y="198" width="165" height="96" fill="#D9BA8C" stroke="#C09F70" strokeWidth="1.5" />
                      <rect x="214" y="198" width="165" height="96" fill="#D9BA8C" stroke="#C09F70" strokeWidth="1.5" />
                      <rect x="383" y="198" width="165" height="96" fill="#D9BA8C" stroke="#C09F70" strokeWidth="1.5" />
                    </svg>
                  )}
                  {item.key === 'door' && (
                    <svg viewBox="0 0 600 320" preserveAspectRatio="xMidYMid slice" className="w-full h-full group-hover:scale-105 transition-transform duration-700">
                      <rect width="600" height="320" fill="#F2EFE8" />
                      <rect x="0" y="0" width="600" height="16" fill="#E3DDD0" />
                      <rect x="195" y="36" width="210" height="284" fill="#DED7C8" />
                      <rect x="206" y="47" width="188" height="273" fill="#F9F7F2" stroke="#D5CEBF" strokeWidth="2" />
                      <circle cx="364" cy="186" r="6" fill="#18181B" />
                      <rect x="336" y="183" width="30" height="5" rx="2.5" fill="#18181B" />
                      <rect x="0" y="304" width="195" height="16" fill="#DED7C8" />
                      <rect x="405" y="304" width="195" height="16" fill="#DED7C8" />
                    </svg>
                  )}
                  {item.key === 'furniture' && (
                    <svg viewBox="0 0 600 320" preserveAspectRatio="xMidYMid slice" className="w-full h-full group-hover:scale-105 transition-transform duration-700">
                      <rect width="600" height="320" fill="#EFEAE0" />
                      <rect x="85" y="30" width="140" height="260" fill="#FAF7F0" stroke="#D5CCB9" strokeWidth="2" />
                      <rect x="229" y="30" width="140" height="260" fill="#FAF7F0" stroke="#D5CCB9" strokeWidth="2" />
                      <rect x="373" y="30" width="140" height="260" fill="#E6D5BE" stroke="#CDB89C" strokeWidth="2" />
                      <rect x="210" y="140" width="6" height="44" rx="3" fill="#DC993B" />
                      <rect x="242" y="140" width="6" height="44" rx="3" fill="#DC993B" />
                      <rect x="386" y="140" width="6" height="44" rx="3" fill="#18181B" />
                    </svg>
                  )}
                  {item.key === 'commercial' && (
                    <svg viewBox="0 0 600 320" preserveAspectRatio="xMidYMid slice" className="w-full h-full group-hover:scale-105 transition-transform duration-700">
                      <rect width="600" height="320" fill="#F2EDD5" />
                      <g fill="#DC993B" opacity="0.9">
                        <rect x="60" y="36" width="14" height="248" />
                        <rect x="86" y="36" width="14" height="248" />
                        <rect x="112" y="36" width="14" height="248" />
                        <rect x="138" y="36" width="14" height="248" />
                        <rect x="164" y="36" width="14" height="248" />
                      </g>
                      <rect x="215" y="168" width="325" height="116" rx="4" fill="#FFFFFF" stroke="#D8CEBA" strokeWidth="2" />
                      <rect x="215" y="168" width="325" height="12" fill="#DC993B" opacity="0.85" />
                      <circle cx="378" cy="100" r="24" fill="#DC993B" opacity="0.22" />
                    </svg>
                  )}
                  <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-amber-horang text-white border border-white/70 font-serif font-bold text-xs">
                    {item.num}
                  </span>
                  <span className="absolute top-4 right-4 px-3 py-1 rounded-full bg-white/95 text-ink-charcoal text-xs font-semibold border border-ink-line">
                    {item.duration}
                  </span>
                </div>

                <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xl sm:text-2xl font-bold text-ink-charcoal mb-2">{item.title}</h3>
                    <p className="text-sm text-ink-slate leading-relaxed mb-5 break-keep">{item.shortDesc}</p>
                  </div>
                  <div className="flex items-center justify-between pt-4 border-t border-ink-line">
                    <span className="text-xs font-semibold text-amber-dark">{item.tag}</span>
                    <button
                      type="button"
                      onClick={() => setSelectedSpace(item)}
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-ink-charcoal group-hover:text-amber-dark transition-colors"
                    >
                      <span>자세히 보기</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 4. LIVE MOOD PREVIEW + SELF-STYLING BRIDGE                        */}
      {/* ================================================================= */}
      <section className="py-20 sm:py-28 bg-cream-ivory border-y border-ink-line">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="font-serif text-amber-dark text-sm font-bold tracking-[0.16em] uppercase mb-2.5">
              Color Curation &amp; Self Styling
            </p>
            <h2 className="text-2xl sm:text-4xl font-bold text-ink-charcoal mb-3 break-keep">
              인기 필름 컬러를 지금 바로 입혀보세요
            </h2>
            <p className="text-sm sm:text-base text-ink-slate break-keep">
              베스트 5가지 무드를 먼저 체험해보고, <strong className="text-ink-charcoal">내 공간 사진을 직접 촬영·첨부</strong>해
              원하는 KCC 필름을 입혀 오픈카톡으로 바로 상담해보세요.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
            <div className="lg:col-span-8 rounded-3xl overflow-hidden border-2 border-white shadow-lg bg-cream-paper">
              <div className="relative aspect-[16/10] w-full">
                <svg viewBox="0 0 960 600" className="w-full h-full block">
                  <rect className="sim-transition" width="960" height="480" fill={activeTheme.wall} />
                  <rect className="sim-transition" y="480" width="960" height="120" fill="#DDD4C3" />
                  <rect
                    className="sim-transition"
                    x="70"
                    y="64"
                    width="490"
                    height="150"
                    fill={activeTheme.upper}
                    stroke="#DDD7CB"
                    strokeWidth="2"
                  />
                  <line x1="233" y1="64" x2="233" y2="214" stroke="#000000" strokeOpacity="0.08" strokeWidth="2" />
                  <line x1="396" y1="64" x2="396" y2="214" stroke="#000000" strokeOpacity="0.08" strokeWidth="2" />
                  <rect className="sim-transition" x="70" y="214" width="490" height="106" fill={activeTheme.backsplash} />
                  <rect x="64" y="320" width="502" height="16" fill="#FFFFFF" stroke="#DCD7CE" strokeWidth="1.5" />
                  <rect
                    className="sim-transition"
                    x="70"
                    y="336"
                    width="490"
                    height="144"
                    fill={activeTheme.lower}
                    stroke="#D5CFC3"
                    strokeWidth="2"
                  />
                  <line x1="233" y1="336" x2="233" y2="480" stroke="#000000" strokeOpacity="0.08" strokeWidth="2" />
                  <line x1="396" y1="336" x2="396" y2="480" stroke="#000000" strokeOpacity="0.08" strokeWidth="2" />
                  <rect className="sim-transition" x="640" y="64" width="240" height="416" fill={activeTheme.doorFrame} />
                  <rect
                    className="sim-transition"
                    x="652"
                    y="76"
                    width="216"
                    height="404"
                    fill={activeTheme.door}
                    stroke="#D8D2C5"
                    strokeWidth="2"
                  />
                  <circle cx="834" cy="285" r="6" fill="#18181B" />
                  <rect x="802" y="282" width="34" height="5" rx="2.5" fill="#18181B" />
                  <rect x="74" y="214" width="482" height="7" fill="#DC993B" opacity="0.24" />
                </svg>

                <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-auto bg-amber-horang/95 backdrop-blur-md text-white px-4 py-2.5 sm:px-5 sm:py-3 rounded-2xl flex items-center gap-3 shadow-lg border border-white/70">
                  <span
                    className="w-5 h-5 rounded-full border-2 border-white shrink-0"
                    style={{ backgroundColor: activeTheme.dot }}
                  />
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-bold leading-tight truncate">{activeTheme.name}</p>
                    <p className="text-[11px] text-cream-muzzle font-medium mt-0.5 truncate">{activeTheme.code}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 flex flex-col gap-2.5">
              {FILM_THEMES.map((theme) => {
                const isSelected = activeTheme.key === theme.key;
                return (
                  <button
                    key={theme.key}
                    type="button"
                    onClick={() => setActiveTheme(theme)}
                    className={`text-left p-3.5 rounded-2xl transition-all flex items-center gap-3.5 ${
                      isSelected
                        ? 'border-2 border-amber-horang bg-amber-soft/80 shadow-sm'
                        : 'border border-ink-line hover:border-amber-horang bg-white'
                    }`}
                  >
                    <span
                      className="w-11 h-11 rounded-xl border border-black/10 shrink-0"
                      style={{ backgroundColor: theme.dot }}
                    />
                    <div className="min-w-0">
                      <span className="block font-bold text-sm text-ink-charcoal">{theme.shortName}</span>
                      <span className="block text-xs text-ink-slate mt-0.5 truncate">{theme.summary}</span>
                    </div>
                  </button>
                );
              })}

              <Link
                to="/styling"
                className="mt-2 w-full py-3.5 px-5 rounded-2xl bg-ink-charcoal hover:bg-amber-dark text-white font-bold text-sm transition-all shadow-md flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-amber-horang" />
                <span>내 공간 사진으로 셀프 스타일링 하기</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 5. 실제 시공사례 하이라이트 (SOOMGO REAL CASES)                     */}
      {/* ================================================================= */}
      <section className="py-20 sm:py-28 bg-cream-paper">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-10">
            <div>
              <p className="font-serif text-amber-dark text-sm font-bold tracking-[0.16em] uppercase mb-2.5">
                Selected Works
              </p>
              <h2 className="text-2xl sm:text-4xl font-bold text-ink-charcoal">호랑필름 실제 시공사례</h2>
            </div>
            <Link
              to="/portfolio"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-amber-dark hover:text-ink-charcoal transition-colors"
            >
              <span>전체 시공사례 · 현장 사진 보기</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PORTFOLIO_CASES.map((item) => (
              <Link
                key={item.id}
                to={`/portfolio?case=${item.id}`}
                className="group bg-white rounded-3xl overflow-hidden border border-ink-line hover:border-amber-horang shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col"
              >
                <div className="relative h-60 overflow-hidden bg-cream-muzzle">
                  <img
                    src={item.coverImage}
                    alt={item.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink-charcoal/70 via-transparent to-transparent" />
                  <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-cream-ivory/95 text-ink-charcoal text-[11px] font-bold border border-white">
                    {item.categoryLabel}
                  </span>
                  <span className="absolute top-4 right-4 px-2.5 py-1 rounded-full bg-ink-charcoal/75 text-white text-[11px] font-semibold backdrop-blur-sm">
                    사진 {item.images.length}장
                  </span>
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <p className="text-[11px] text-cream-muzzle font-semibold flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {item.region} · {item.duration}
                    </p>
                    <h3 className="text-lg font-bold leading-snug line-clamp-1 mt-0.5">{item.title}</h3>
                  </div>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <p className="text-xs sm:text-sm text-ink-slate leading-relaxed line-clamp-2 break-keep mb-4">
                    {item.subtitle}
                  </p>
                  <div className="flex items-center justify-between text-xs font-bold text-amber-dark pt-3 border-t border-ink-line">
                    <span>{item.date}</span>
                    <span className="inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                      상세 보기 <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 6. WHY HORANG FILM (VERIFIED TRUST METRICS)                       */}
      {/* ================================================================= */}
      <section className="py-20 sm:py-28 bg-white border-t border-ink-line">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="font-serif text-amber-dark text-sm font-bold tracking-[0.16em] uppercase mb-2.5">
              Why Horang Film
            </p>
            <h2 className="text-2xl sm:text-4xl font-bold text-ink-charcoal break-keep">
              신뢰와 디테일로 증명하는 호랑필름
            </h2>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-12">
            <div className="p-6 sm:p-7 rounded-2xl bg-cream-paper border border-ink-line text-center">
              <p className="font-serif text-3xl sm:text-5xl font-extrabold text-ink-charcoal mb-1.5">
                10<span className="text-amber-horang">년+</span>
              </p>
              <p className="text-xs sm:text-sm font-medium text-ink-slate">필름 시공 전문 경력</p>
            </div>
            <div className="p-6 sm:p-7 rounded-2xl bg-cream-paper border border-ink-line text-center">
              <p className="font-serif text-3xl sm:text-5xl font-extrabold text-ink-charcoal mb-1.5">
                5.0<span className="text-amber-horang">★</span>
              </p>
              <p className="text-xs sm:text-sm font-medium text-ink-slate">숨고 고객 만점 평점</p>
            </div>
            <div className="p-6 sm:p-7 rounded-2xl bg-cream-paper border border-ink-line text-center">
              <p className="font-serif text-3xl sm:text-5xl font-extrabold text-ink-charcoal mb-1.5">
                5<span className="font-sans text-xl sm:text-2xl font-bold text-amber-dark ml-0.5">분</span>
              </p>
              <p className="text-xs sm:text-sm font-medium text-ink-slate">평균 로켓응답 속도</p>
            </div>
            <div className="p-6 sm:p-7 rounded-2xl bg-cream-paper border border-ink-line text-center">
              <p className="font-serif text-3xl sm:text-5xl font-extrabold text-ink-charcoal mb-1.5">
                1<span className="font-sans text-xl sm:text-2xl font-bold text-amber-dark ml-0.5">년</span>
              </p>
              <p className="text-xs sm:text-sm font-medium text-ink-slate">빠른 책임 A/S 보증</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {COMPANY_INFO.highlights.map((text, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-amber-soft/60 border border-amber-horang/25 flex items-start gap-3"
              >
                <CheckCircle2 className="w-5 h-5 text-amber-dark shrink-0 mt-0.5" />
                <p className="text-sm font-semibold text-ink-charcoal leading-relaxed break-keep">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 7. BOTTOM CTA BANNER                                              */}
      {/* ================================================================= */}
      <section className="py-20 sm:py-24 hero-amber-bg text-white relative overflow-hidden border-t-2 border-white">
        <div className="absolute inset-0 hero-grid-bg pointer-events-none" />
        <div className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8 text-center">
          <div className="w-16 h-16 rounded-2xl bg-cream-ivory border-2 border-white flex items-center justify-center mx-auto mb-6 shadow-lg">
            <TigerLogo className="w-12 h-11" />
          </div>
          <p className="font-serif text-cream-muzzle text-xs sm:text-sm font-bold tracking-[0.18em] uppercase mb-3">
            Fast &amp; Transparent Estimate
          </p>
          <h2 className="text-2xl sm:text-4xl font-bold leading-[1.3] mb-4 break-keep drop-shadow-sm">
            사진 몇 장으로 5분 만에 오픈카톡 무료 견적 받기
          </h2>
          <p className="text-sm sm:text-base text-white/95 max-w-xl mx-auto mb-9 break-keep">
            시공하실 주방·방문·가구 사진만 보내주시면 합리적인 정찰 견적과
            공간에 딱 맞는 KCC 정품 필름 컬러를 친절하게 추천해 드립니다.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={() => onOpenQuote()}
              className="w-full sm:w-auto px-8 py-4 rounded-full bg-[#FEE500] hover:bg-cream-ivory text-[#181600] font-extrabold text-sm transition-all shadow-lg flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4 fill-current" />
              <span>오픈카톡 간편 견적 문의</span>
            </button>
            <Link
              to="/styling"
              className="w-full sm:w-auto px-8 py-4 rounded-full border-2 border-white/85 hover:bg-white hover:text-amber-deep text-white text-sm font-bold transition-all text-center"
            >
              셀프 스타일링 바로 체험하기
            </Link>
          </div>
          <div className="mt-6 flex items-center justify-center gap-4 text-xs text-cream-muzzle font-medium">
            <span className="inline-flex items-center gap-1">
              <Star className="w-3.5 h-3.5 fill-current" /> 숨고 평점 5.0
            </span>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> 1년 책임 A/S
            </span>
            <span>·</span>
            <a href={SOCIAL_LINKS.soomgo} target="_blank" rel="noopener noreferrer" className="underline hover:text-white">
              숨고 후기 보기
            </a>
          </div>
        </div>
      </section>

      {/* Space Solution Detail Modal */}
      {selectedSpace && (
        <div
          className="fixed inset-0 z-[75] flex items-center justify-center p-4 bg-ink-charcoal/55 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedSpace(null);
          }}
        >
          <div className="bg-cream-ivory border-2 border-white rounded-3xl max-w-lg w-full p-7 sm:p-9 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setSelectedSpace(null)}
              aria-label="닫기"
              className="absolute top-5 right-5 p-2 rounded-full text-ink-muted hover:bg-cream-muzzle hover:text-ink-charcoal"
            >
              <X className="w-5 h-5" />
            </button>
            <span className="inline-block px-3 py-1 rounded-full bg-amber-soft text-amber-dark text-xs font-bold mb-3">
              SPACE {selectedSpace.num}
            </span>
            <h3 className="text-2xl font-bold text-ink-charcoal mb-2">{selectedSpace.title}</h3>
            <p className="text-sm text-ink-slate leading-relaxed mb-6 break-keep">{selectedSpace.shortDesc}</p>

            <div className="space-y-3 bg-white rounded-2xl p-5 border border-ink-line mb-7 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-ink-muted shrink-0">주요 시공 범위</span>
                <span className="font-semibold text-ink-charcoal text-right">{selectedSpace.scope}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-ink-muted shrink-0">추천 정품 필름</span>
                <span className="font-semibold text-ink-charcoal text-right">{selectedSpace.film}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-ink-muted shrink-0">예상 소요 기간</span>
                <span className="font-semibold text-amber-dark text-right">{selectedSpace.detailDuration}</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() => {
                  const targetPart = selectedSpace.partName;
                  setSelectedSpace(null);
                  onOpenQuote(targetPart);
                }}
                className="flex-1 py-3.5 rounded-xl bg-amber-horang hover:bg-amber-dark text-white font-bold text-sm transition-all"
              >
                오픈카톡 맞춤 견적 문의
              </button>
              <Link
                to="/styling"
                onClick={() => setSelectedSpace(null)}
                className="px-5 py-3.5 rounded-xl border border-ink-line bg-white hover:border-amber-horang text-ink-charcoal font-bold text-sm text-center transition-all"
              >
                셀프 스타일링
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
