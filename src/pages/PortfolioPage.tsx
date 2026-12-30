import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Calendar,
  Camera,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Images,
  MapPin,
  MessageCircle,
  Sparkles,
  X,
  ZoomIn,
} from 'lucide-react';
import { GALLERY_PHOTOS, PORTFOLIO_CASES, PortfolioCase } from '../data/portfolio';
import { SOCIAL_LINKS } from '../data/brand';

interface PortfolioPageProps {
  onOpenQuote: (initialPart?: string) => void;
}

export const PortfolioPage: React.FC<PortfolioPageProps> = ({ onOpenQuote }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeCategory, setActiveCategory] = useState<'all' | 'kitchen' | 'living' | 'total'>('all');
  const [selectedCase, setSelectedCase] = useState<PortfolioCase | null>(null);
  const [casePhotoIdx, setCasePhotoIdx] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    const caseId = searchParams.get('case');
    if (caseId) {
      const found = PORTFOLIO_CASES.find((c) => c.id === caseId);
      if (found) {
        setSelectedCase(found);
        setCasePhotoIdx(0);
      }
    }
  }, [searchParams]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (selectedCase) {
        if (e.key === 'Escape') closeCaseModal();
        if (e.key === 'ArrowRight') {
          setCasePhotoIdx((prev) => (prev + 1) % selectedCase.images.length);
        }
        if (e.key === 'ArrowLeft') {
          setCasePhotoIdx((prev) => (prev - 1 + selectedCase.images.length) % selectedCase.images.length);
        }
      } else if (lightboxIdx !== null) {
        if (e.key === 'Escape') setLightboxIdx(null);
        if (e.key === 'ArrowRight') {
          setLightboxIdx((prev) => (prev === null ? null : (prev + 1) % GALLERY_PHOTOS.length));
        }
        if (e.key === 'ArrowLeft') {
          setLightboxIdx((prev) =>
            prev === null ? null : (prev - 1 + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length
          );
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedCase, lightboxIdx]);

  const filteredCases = useMemo(() => {
    if (activeCategory === 'all') return PORTFOLIO_CASES;
    if (activeCategory === 'total') return PORTFOLIO_CASES.filter((c) => c.category === 'all');
    return PORTFOLIO_CASES.filter((c) => c.category === activeCategory);
  }, [activeCategory]);

  const openCaseModal = (item: PortfolioCase) => {
    setSelectedCase(item);
    setCasePhotoIdx(0);
    setSearchParams({ case: item.id }, { replace: true });
  };

  const closeCaseModal = () => {
    setSelectedCase(null);
    setSearchParams({}, { replace: true });
  };

  return (
    <div className="pt-16 sm:pt-20">
      {/* ================================================================= */}
      {/* 1. SUBPAGE HERO                                                   */}
      {/* ================================================================= */}
      <section className="relative py-16 sm:py-22 hero-amber-bg text-white overflow-hidden border-b-2 border-white">
        <div className="absolute inset-0 hero-grid-bg pointer-events-none" />
        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div>
            <p className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/20 border border-white/60 text-xs font-bold tracking-widest uppercase mb-4">
              REAL PORTFOLIO ARCHIVE
            </p>
            <h1 className="text-3xl sm:text-5xl font-bold leading-tight tracking-tight mb-4 break-keep drop-shadow-sm">
              호랑필름 실제 시공사례
            </h1>
            <p className="text-sm sm:text-base text-white/95 max-w-2xl leading-relaxed break-keep">
              호랑필름이 직접 시공하고 기록한 실제 포트폴리오와 현장 스냅 사진입니다.
              보정 없는 생생한 시공 전후와 1mm 모서리 마감 퀄리티를 직접 확인해보세요.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <a
              href={SOCIAL_LINKS.soomgo}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 rounded-full bg-white/20 hover:bg-cream-ivory hover:text-amber-deep border border-white/70 text-white text-xs sm:text-sm font-bold transition-all inline-flex items-center gap-1.5 backdrop-blur-sm"
            >
              <span>숨고 공식 프로필 보기</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <Link
              to="/styling"
              className="px-5 py-3 rounded-full bg-ink-charcoal hover:bg-white text-cream-ivory hover:text-amber-deep text-xs sm:text-sm font-bold transition-all inline-flex items-center gap-1.5 shadow-md"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-horang" />
              <span>내 공간 셀프 스타일링</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 2. PORTFOLIO CASE POSTS (3 REAL SOOMGO PORTFOLIO CASES)           */}
      {/* ================================================================= */}
      <section className="py-16 sm:py-24 bg-cream-paper">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-10">
            <div>
              <p className="font-serif text-amber-dark text-sm font-bold tracking-[0.16em] uppercase mb-2">
                Featured Projects
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-ink-charcoal">
                대표 시공 포트폴리오 <span className="text-amber-dark font-serif">({PORTFOLIO_CASES.length})</span>
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'all', label: '전체' },
                  { id: 'kitchen', label: '주방 · 싱크대' },
                  { id: 'living', label: '도어 · 복원 시공' },
                  { id: 'total', label: '주거 · 상업 전체' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveCategory(tab.id)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all ${
                    activeCategory === tab.id
                      ? 'bg-amber-horang text-white shadow-sm'
                      : 'bg-white border border-ink-line text-ink-slate hover:border-amber-horang'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-8">
            {filteredCases.map((item, idx) => (
              <article
                key={item.id}
                className="group bg-white rounded-3xl overflow-hidden border border-ink-line hover:border-amber-horang shadow-sm hover:shadow-xl transition-all duration-300 grid grid-cols-1 lg:grid-cols-12"
              >
                {/* Left Photo Preview + Mini Thumbs */}
                <div className="lg:col-span-6 p-4 sm:p-5 bg-cream-ivory/80 flex flex-col gap-3">
                  <button
                    type="button"
                    onClick={() => openCaseModal(item)}
                    className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-cream-muzzle text-left"
                  >
                    <img
                      src={item.coverImage}
                      alt={item.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-amber-horang text-white text-xs font-bold shadow">
                      CASE 0{idx + 1}
                    </span>
                    <span className="absolute bottom-3 right-3 px-3 py-1.5 rounded-full bg-ink-charcoal/80 text-white text-xs font-semibold inline-flex items-center gap-1.5 backdrop-blur-sm">
                      <Images className="w-3.5 h-3.5 text-amber-light" />
                      <span>전체 {item.images.length}장 보기</span>
                    </span>
                  </button>

                  {/* Preview Strip of up to 4 additional photos */}
                  <div className="grid grid-cols-4 gap-2">
                    {item.images.slice(1, 5).map((img, i) => (
                      <button
                        key={img}
                        type="button"
                        onClick={() => {
                          setSelectedCase(item);
                          setCasePhotoIdx(i + 1);
                          setSearchParams({ case: item.id }, { replace: true });
                        }}
                        className="relative aspect-square rounded-xl overflow-hidden border border-ink-line hover:border-amber-horang transition-all"
                      >
                        <img
                          src={img}
                          alt={`${item.title} 시공 사진 ${i + 2}`}
                          loading="lazy"
                          className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
                        />
                        {i === 3 && item.images.length > 5 && (
                          <div className="absolute inset-0 bg-ink-charcoal/60 text-white font-bold text-xs flex items-center justify-center">
                            +{item.images.length - 5}
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Right Details */}
                <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-ink-slate mb-3">
                      <span className="px-2.5 py-1 rounded-full bg-amber-soft text-amber-dark font-bold">
                        {item.categoryLabel}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-amber-dark" />
                        {item.region}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-amber-dark" />
                        {item.duration}
                      </span>
                      <span className="inline-flex items-center gap-1 text-ink-muted">
                        <Calendar className="w-3.5 h-3.5" />
                        {item.date}
                      </span>
                    </div>

                    <h3 className="text-xl sm:text-2xl font-bold text-ink-charcoal mb-2 break-keep">
                      {item.title}
                    </h3>
                    <p className="text-sm font-semibold text-amber-dark mb-4 break-keep">{item.subtitle}</p>

                    <div className="space-y-2.5 text-sm text-ink-slate leading-relaxed mb-5 break-keep">
                      {item.description.map((paragraph, pIdx) => (
                        <p key={pIdx} className={pIdx > 1 ? 'hidden sm:block' : ''}>
                          {paragraph}
                        </p>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-1.5 mb-6">
                      {item.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2.5 py-1 rounded-lg bg-cream-paper border border-ink-line text-xs font-medium text-ink-slate"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2.5 pt-5 border-t border-ink-line">
                    <button
                      type="button"
                      onClick={() => openCaseModal(item)}
                      className="flex-1 py-3 px-4 rounded-xl bg-amber-horang hover:bg-amber-dark text-white font-bold text-sm transition-all flex items-center justify-center gap-1.5"
                    >
                      <Images className="w-4 h-4" />
                      <span>시공 사진 전체 ({item.images.length}장) 크게 보기</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenQuote(item.category === 'kitchen' ? '주방 · 싱크대' : '전체 시공')
                      }
                      className="py-3 px-4 rounded-xl bg-[#FEE500] hover:bg-[#F5DC00] text-[#181600] font-extrabold text-sm transition-all flex items-center justify-center gap-1.5 border border-[#E5CC00]"
                    >
                      <MessageCircle className="w-4 h-4 fill-current" />
                      <span>비슷한 시공 문의</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 3. 현장 시공 스냅 사진 갤러리 (사진 6장, 동영상 제외)                */}
      {/* ================================================================= */}
      <section className="py-16 sm:py-24 bg-cream-ivory border-t border-ink-line">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="font-serif text-amber-dark text-sm font-bold tracking-[0.16em] uppercase mb-2">
                Field Photo Gallery
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-ink-charcoal">
                현장 시공 스냅 사진 <span className="text-amber-dark font-serif">({GALLERY_PHOTOS.length})</span>
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-ink-slate flex items-center gap-1.5">
              <Camera className="w-4 h-4 text-amber-dark" />
              <span>사진을 클릭하면 고화질로 크게 감상하실 수 있습니다.</span>
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
            {GALLERY_PHOTOS.map((photo, idx) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => setLightboxIdx(idx)}
                className="group relative aspect-[4/3] rounded-2xl overflow-hidden border border-ink-line hover:border-amber-horang bg-cream-muzzle shadow-sm hover:shadow-xl transition-all text-left"
              >
                <img
                  src={photo.image}
                  alt={photo.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-charcoal/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-4">
                  <span className="self-end w-9 h-9 rounded-full bg-white/90 text-ink-charcoal flex items-center justify-center shadow">
                    <ZoomIn className="w-4 h-4" />
                  </span>
                  <div className="text-white">
                    <span className="text-[11px] text-cream-muzzle font-semibold block">{photo.tag}</span>
                    <span className="text-xs sm:text-sm font-bold">{photo.title}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* MODAL: PORTFOLIO CASE MULTI-PHOTO VIEWER                          */}
      {/* ================================================================= */}
      {selectedCase && (
        <div
          className="fixed inset-0 z-[85] flex items-center justify-center p-3 sm:p-6 bg-ink-charcoal/80 backdrop-blur-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeCaseModal();
          }}
          role="dialog"
          aria-modal="true"
          aria-label={selectedCase.title}
        >
          <div className="bg-cream-ivory border-2 border-white rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-y-auto horang-scroll shadow-2xl">
            <div className="sticky top-0 z-10 bg-cream-ivory/95 backdrop-blur-md px-5 sm:px-7 py-4 border-b border-ink-line flex items-center justify-between gap-4">
              <div className="min-w-0">
                <span className="text-[11px] font-bold text-amber-dark block">
                  {selectedCase.categoryLabel} · {selectedCase.region} · {selectedCase.duration}
                </span>
                <h3 className="text-base sm:text-xl font-bold text-ink-charcoal truncate">
                  {selectedCase.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeCaseModal}
                aria-label="닫기"
                className="p-2 rounded-full bg-cream-paper border border-ink-line hover:bg-amber-horang hover:text-white transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-7">
              {/* Main Image Stage */}
              <div className="relative rounded-2xl overflow-hidden bg-ink-deep aspect-[16/10] sm:aspect-[16/9] mb-4 flex items-center justify-center">
                <img
                  src={selectedCase.images[casePhotoIdx]}
                  alt={`${selectedCase.title} 사진 ${casePhotoIdx + 1}`}
                  className="max-w-full max-h-full object-contain"
                />

                {selectedCase.images.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setCasePhotoIdx(
                          (prev) => (prev - 1 + selectedCase.images.length) % selectedCase.images.length
                        )
                      }
                      aria-label="이전 사진"
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-amber-horang text-ink-charcoal hover:text-white flex items-center justify-center shadow-lg transition-colors"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setCasePhotoIdx((prev) => (prev + 1) % selectedCase.images.length)
                      }
                      aria-label="다음 사진"
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-amber-horang text-ink-charcoal hover:text-white flex items-center justify-center shadow-lg transition-colors"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}

                <span className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-ink-charcoal/80 text-white text-xs font-bold">
                  {casePhotoIdx + 1} / {selectedCase.images.length}
                </span>
              </div>

              {/* Thumbnail Strip */}
              <div className="flex gap-2 overflow-x-auto pb-2 mb-6 horang-scroll">
                {selectedCase.images.map((img, i) => (
                  <button
                    key={img}
                    type="button"
                    onClick={() => setCasePhotoIdx(i)}
                    className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                      casePhotoIdx === i
                        ? 'border-amber-horang scale-105 shadow-md'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>

              {/* Full Description */}
              <div className="bg-white rounded-2xl p-5 sm:p-6 border border-ink-line mb-6">
                <h4 className="text-sm font-bold text-amber-dark mb-2.5">시공 상세 이야기</h4>
                <div className="space-y-2.5 text-sm text-ink-slate leading-relaxed break-keep">
                  {selectedCase.description.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>
                {selectedCase.budget && (
                  <p className="mt-4 pt-3 border-t border-ink-line text-xs font-bold text-ink-charcoal">
                    참고 예산: <span className="text-amber-dark">{selectedCase.budget}</span>
                  </p>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const part = selectedCase.category === 'kitchen' ? '주방 · 싱크대' : '전체 시공';
                    closeCaseModal();
                    onOpenQuote(part);
                  }}
                  className="flex-1 py-3.5 rounded-xl bg-[#FEE500] hover:bg-[#F5DC00] text-[#181600] font-extrabold text-sm flex items-center justify-center gap-2 border border-[#E5CC00] transition-colors"
                >
                  <MessageCircle className="w-4 h-4 fill-current" />
                  <span>이 시공사례로 오픈카톡 견적 문의하기</span>
                </button>
                <Link
                  to="/styling"
                  onClick={closeCaseModal}
                  className="px-6 py-3.5 rounded-xl bg-ink-charcoal hover:bg-amber-dark text-white font-bold text-sm text-center transition-colors"
                >
                  셀프 스타일링 해보기
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL: SNAP GALLERY LIGHTBOX                                      */}
      {/* ================================================================= */}
      {lightboxIdx !== null && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-ink-deep/90 backdrop-blur-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxIdx(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            aria-label="닫기"
            className="absolute top-5 right-5 w-11 h-11 rounded-full bg-white/15 hover:bg-amber-horang text-white flex items-center justify-center transition-colors"
          >
            <X className="w-6 h-6" />
          </button>

          <button
            type="button"
            onClick={() =>
              setLightboxIdx((prev) =>
                prev === null ? null : (prev - 1 + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length
              )
            }
            aria-label="이전 사진"
            className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/15 hover:bg-amber-horang text-white flex items-center justify-center transition-colors"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <div className="max-w-4xl w-full flex flex-col items-center">
            <img
              src={GALLERY_PHOTOS[lightboxIdx].image}
              alt={GALLERY_PHOTOS[lightboxIdx].title}
              className="max-h-[78vh] max-w-full rounded-2xl object-contain shadow-2xl border border-white/20"
            />
            <div className="mt-4 text-center text-white">
              <p className="text-sm font-bold">{GALLERY_PHOTOS[lightboxIdx].title}</p>
              <p className="text-xs text-cream-muzzle mt-0.5">
                {lightboxIdx + 1} / {GALLERY_PHOTOS.length}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              setLightboxIdx((prev) => (prev === null ? null : (prev + 1) % GALLERY_PHOTOS.length))
            }
            aria-label="다음 사진"
            className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/15 hover:bg-amber-horang text-white flex items-center justify-center transition-colors"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      )}
    </div>
  );
};
