import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Flame,
  Layers,
  Leaf,
  MapPin,
  Search,
  Sparkles,
  Wind,
} from 'lucide-react';
import { COMPANY_INFO } from '../data/brand';
import { FilmCategory, FilmItem, KCC_FILMS, KCC_PILLARS, KCC_TRENDS } from '../data/films';
import { TigerLogo } from '../components/TigerLogo';

interface StoryPageProps {
  onOpenQuote: (initialPart?: string) => void;
}

export const StoryPage: React.FC<StoryPageProps> = ({ onOpenQuote }) => {
  const [category, setCategory] = useState<'all' | FilmCategory>('all');
  const [flameOnly, setFlameOnly] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedFilm, setSelectedFilm] = useState<FilmItem | null>(null);

  const filteredFilms = useMemo(() => {
    const q = query.trim().toLowerCase();
    return KCC_FILMS.filter((f) => {
      if (category !== 'all' && f.category !== category) return false;
      if (flameOnly && f.flameRetardant !== 'only') return false;
      if (
        q &&
        !f.code.toLowerCase().includes(q) &&
        !f.nameKo.toLowerCase().includes(q) &&
        !f.series.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [category, flameOnly, query]);

  const pillarIcons = [Leaf, Flame, Wind];

  return (
    <div className="pt-16 sm:pt-20">
      {/* ================================================================= */}
      {/* 1. EDITORIAL SUBPAGE HERO: 회사 스토리 (IMPACTFUL & CONCISE)       */}
      {/* ================================================================= */}
      <section className="relative py-16 sm:py-24 hero-amber-bg text-white overflow-hidden border-b-2 border-white">
        <div className="absolute inset-0 hero-grid-bg pointer-events-none" />
        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <p className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/20 border border-white/60 text-xs font-bold tracking-widest uppercase mb-5">
                BRAND &amp; PRODUCT STORY
              </p>
              <h1 className="text-3xl sm:text-5xl font-bold leading-[1.22] tracking-tight mb-5 break-keep drop-shadow-sm">
                강렬함과 아름다움의 조화,
                <br />
                <span className="text-ink-charcoal">호랑필름</span>입니다.
              </h1>
              <p className="text-base sm:text-lg text-cream-muzzle font-semibold leading-relaxed mb-5 break-keep">
                트렌디한 감각과 섬세함으로 필름 시공에 진심을 담습니다.
              </p>
              <p className="text-sm sm:text-base text-white/95 leading-[1.85] max-w-2xl break-keep">
                거주공간부터 상업공간까지, 10년 이상의 현장 노하우로
                철거 없는 프리미엄 공간 리뉴얼을 완성합니다. 눈에 잘 띄지 않는 모서리와 밑작업까지
                타협 없는 1mm 디테일, 그것이 호랑필름이 지켜온 기준입니다.
              </p>
            </div>

            {/* Concise Company Fact Card */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl p-6 sm:p-7 bg-cream-ivory text-ink-charcoal border-2 border-white shadow-2xl">
                <div className="flex items-center gap-3.5 pb-5 border-b border-ink-line mb-5">
                  <div className="w-14 h-14 rounded-2xl bg-amber-soft border border-amber-horang/40 flex items-center justify-center shrink-0">
                    <TigerLogo className="w-11 h-10" />
                  </div>
                  <div>
                    <p className="font-serif font-extrabold text-xl text-ink-charcoal leading-tight">
                      Horang Film
                    </p>
                    <p className="text-xs font-bold text-amber-dark mt-0.5">
                      거주공간 · 상업공간 인테리어 필름 전문
                    </p>
                  </div>
                </div>

                <ul className="space-y-2.5 text-sm mb-6">
                  {COMPANY_INFO.highlights.map((item, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-amber-horang shrink-0 mt-0.5" />
                      <span className="font-medium text-ink-charcoal break-keep">{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="grid grid-cols-2 gap-2.5 pt-4 border-t border-ink-line text-xs">
                  <div className="p-3 rounded-xl bg-cream-paper border border-ink-line">
                    <span className="text-ink-muted block mb-0.5">활동 지역</span>
                    <span className="font-bold text-ink-charcoal inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-amber-dark shrink-0" />
                      송파 · 수도권/전국
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-cream-paper border border-ink-line">
                    <span className="text-ink-muted block mb-0.5">전문 경력 · 평점</span>
                    <span className="font-bold text-ink-charcoal inline-flex items-center gap-1">
                      <Award className="w-3.5 h-3.5 text-amber-dark shrink-0" />
                      10년+ · 숨고 5.0★
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 2. 제품 스토리: KCC GLASS HOMECC VICENTI 필름 기술력               */}
      {/* ================================================================= */}
      <section className="py-20 sm:py-28 bg-cream-paper">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div>
              <p className="font-serif text-amber-dark text-sm font-bold tracking-[0.16em] uppercase mb-2.5">
                Product Story · KCC Interior Film
              </p>
              <h2 className="text-2xl sm:text-4xl font-bold text-ink-charcoal leading-[1.3] break-keep">
                공간을 완성하는 정품 필름의 기준,
                <br className="hidden sm:block" /> KCC 글라스 비센티(VICENTI)
              </h2>
            </div>
            <p className="text-sm sm:text-base text-ink-slate max-w-md break-keep">
              호랑필름은 천연 소재의 깊이 있는 색감과 탁월한 내구성을 갖춘
              KCC 인테리어 필름 등 검증된 국내외 정품 자재만을 고집합니다.
            </p>
          </div>

          {/* 3 Core Technical Pillars */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
            {KCC_PILLARS.map((pillar, index) => {
              const Icon = pillarIcons[index];
              return (
                <div
                  key={pillar.badge}
                  className="bg-white rounded-3xl p-7 border border-ink-line hover:border-amber-horang shadow-sm hover:shadow-xl transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <span className="px-3 py-1 rounded-full bg-amber-soft text-amber-dark font-serif text-[11px] font-bold tracking-wider">
                        {pillar.badge}
                      </span>
                      <div className="w-11 h-11 rounded-2xl bg-cream-paper border border-ink-line flex items-center justify-center text-amber-dark">
                        <Icon className="w-5 h-5" />
                      </div>
                    </div>
                    <h3 className="text-lg sm:text-xl font-bold text-ink-charcoal mb-3 break-keep">
                      {pillar.title}
                    </h3>
                    <p className="text-sm text-ink-slate leading-relaxed mb-6 break-keep">
                      {pillar.desc}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-4 border-t border-ink-line">
                    {pillar.specs.map((spec) => (
                      <span
                        key={spec}
                        className="px-2.5 py-1 rounded-lg bg-cream-paper text-ink-charcoal text-xs font-semibold border border-ink-line/80"
                      >
                        {spec}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Standard Film Specifications Strip */}
          <div className="rounded-3xl bg-ink-charcoal text-cream-ivory p-7 sm:p-9 border-2 border-amber-horang/40 shadow-xl">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-5">
                <p className="font-serif text-amber-horang text-xs font-bold tracking-[0.2em] uppercase mb-2">
                  AUTHENTIC SPECIFICATION
                </p>
                <h3 className="text-xl sm:text-2xl font-bold text-white mb-2 break-keep">
                  정품 필름 표준 규격 &amp; 3대 컬렉션
                </h3>
                <p className="text-xs sm:text-sm text-cream-muzzle/85 break-keep">
                  단색(Solid) · 우드(Wood) · 패턴(Stone·Stucco·Metal·Fabric·Leather)
                  400여 종의 방대한 아카이브에서 공간에 가장 완벽한 결을 큐레이션합니다.
                </p>
              </div>
              <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-4 rounded-2xl bg-white/10 border border-white/15 text-center">
                  <span className="text-[11px] text-cream-muzzle block mb-1">표준 원단 폭</span>
                  <span className="font-serif font-bold text-lg text-white">1,220mm</span>
                </div>
                <div className="p-4 rounded-2xl bg-white/10 border border-white/15 text-center">
                  <span className="text-[11px] text-cream-muzzle block mb-1">비방염 롤 길이</span>
                  <span className="font-serif font-bold text-lg text-white">50m</span>
                </div>
                <div className="p-4 rounded-2xl bg-white/10 border border-white/15 text-center">
                  <span className="text-[11px] text-cream-muzzle block mb-1">방염 롤 길이</span>
                  <span className="font-serif font-bold text-lg text-amber-light">30m</span>
                </div>
                <div className="p-4 rounded-2xl bg-white/10 border border-white/15 text-center">
                  <span className="text-[11px] text-cream-muzzle block mb-1">표면 기술</span>
                  <span className="font-sans font-bold text-base text-white">에어프리</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 3. 26-27 DESIGN TREND: STILL IN FLUX                              */}
      {/* ================================================================= */}
      <section className="py-20 sm:py-24 bg-cream-ivory border-y border-ink-line">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="font-serif text-amber-dark text-sm font-bold tracking-[0.18em] uppercase mb-2.5">
              26–27 Design Trend · STILL IN FLUX
            </p>
            <h2 className="text-2xl sm:text-4xl font-bold text-ink-charcoal mb-3 break-keep">
              최신 인테리어 필름 디자인 트렌드
            </h2>
            <p className="text-sm sm:text-base text-ink-slate break-keep">
              마음에 드는 트렌드 필름 칩을 클릭하면 셀프 스타일링에서 바로 내 공간에 입혀볼 수 있습니다.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {KCC_TRENDS.map((trend) => (
              <div
                key={trend.theme}
                className="bg-white rounded-3xl p-7 border border-ink-line flex flex-col justify-between shadow-sm"
              >
                <div>
                  <span className="font-serif text-xs font-bold tracking-widest text-amber-dark uppercase block mb-2">
                    {trend.theme}
                  </span>
                  <h3 className="text-xl font-bold text-ink-charcoal mb-3">{trend.title}</h3>
                  <p className="text-sm text-ink-slate leading-relaxed mb-6 break-keep">{trend.desc}</p>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-4 border-t border-ink-line">
                  {trend.codes.map((code) => {
                    const film = KCC_FILMS.find((f) => f.code === code);
                    if (!film) return null;
                    return (
                      <Link
                        key={code}
                        to={`/styling?film=${code}`}
                        className="group flex items-center gap-2.5 p-2 rounded-xl bg-cream-paper hover:bg-amber-soft border border-ink-line hover:border-amber-horang transition-all"
                      >
                        <span
                          className="w-8 h-8 rounded-lg border border-black/10 shrink-0 bg-cover bg-center"
                          style={{
                            backgroundColor: film.hex,
                            backgroundImage: film.swatchUrl ? `url(${film.swatchUrl})` : undefined,
                          }}
                        />
                        <div className="min-w-0">
                          <span className="block text-xs font-bold text-ink-charcoal group-hover:text-amber-deep">
                            {film.code}
                          </span>
                          <span className="block text-[10px] text-ink-muted truncate">{film.series}</span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 4. INTERACTIVE KCC FILM ARCHIVE EXPLORER                          */}
      {/* ================================================================= */}
      <section className="py-20 sm:py-28 bg-cream-paper">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
            <div>
              <p className="font-serif text-amber-dark text-sm font-bold tracking-[0.16em] uppercase mb-2">
                Curated Film Archive
              </p>
              <h2 className="text-2xl sm:text-4xl font-bold text-ink-charcoal">
                호랑필름 추천 KCC 필름 컬렉션
              </h2>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-2.5">
              {(
                [
                  { id: 'all', label: '전체' },
                  { id: 'solid', label: '단색 (Solid)' },
                  { id: 'wood', label: '우드 (Wood)' },
                  { id: 'pattern', label: '패턴 (Stone·Metal·Fabric)' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategory(tab.id)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all ${
                    category === tab.id
                      ? 'bg-amber-horang text-white shadow-sm'
                      : 'bg-white border border-ink-line text-ink-slate hover:border-amber-horang'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Search + Flame Retardant Toggle */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-8 bg-white p-4 rounded-2xl border border-ink-line">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="품번(예: KS517, OW782, ST702) 또는 질감 검색..."
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-cream-paper border border-ink-line text-sm focus:outline-none focus:border-amber-horang"
              />
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-4">
              <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-ink-charcoal cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={flameOnly}
                  onChange={(e) => setFlameOnly(e.target.checked)}
                  className="w-4 h-4 accent-amber-horang rounded"
                />
                <span>방염 전용만 보기</span>
              </label>
              <span className="text-xs font-bold text-amber-dark bg-amber-soft px-3 py-1.5 rounded-full">
                {filteredFilms.length}종 표시
              </span>
            </div>
          </div>

          {/* Swatch Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {filteredFilms.map((film) => (
              <button
                key={film.code}
                type="button"
                onClick={() => setSelectedFilm(film)}
                className="group text-left bg-white rounded-2xl overflow-hidden border border-ink-line hover:border-amber-horang shadow-sm hover:shadow-lg transition-all flex flex-col"
              >
                <div
                  className="relative h-32 sm:h-36 w-full bg-cover bg-center overflow-hidden"
                  style={{
                    backgroundColor: film.hex,
                    backgroundImage: film.swatchUrl ? `url(${film.swatchUrl})` : undefined,
                  }}
                >
                  {film.flameRetardant === 'only' && (
                    <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-ink-charcoal/85 text-amber-light text-[10px] font-bold">
                      방염
                    </span>
                  )}
                  <span className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded-md bg-white/90 text-ink-charcoal text-[10px] font-bold">
                    {film.categoryKo}
                  </span>
                </div>
                <div className="p-3.5">
                  <p className="font-serif font-extrabold text-sm text-ink-charcoal group-hover:text-amber-dark transition-colors">
                    {film.code}
                  </p>
                  <p className="text-xs font-semibold text-ink-slate truncate mt-0.5">{film.nameKo}</p>
                  <p className="text-[11px] text-ink-muted truncate mt-0.5">{film.series}</p>
                </div>
              </button>
            ))}
          </div>

          {filteredFilms.length === 0 && (
            <div className="text-center py-16 bg-white rounded-3xl border border-ink-line">
              <Layers className="w-8 h-8 text-ink-muted mx-auto mb-3" />
              <p className="text-sm font-semibold text-ink-slate">검색 조건에 맞는 필름이 없습니다.</p>
            </div>
          )}
        </div>
      </section>

      {/* Film Detail Modal */}
      {selectedFilm && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-ink-charcoal/55 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedFilm(null);
          }}
        >
          <div className="bg-cream-ivory border-2 border-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl">
            <div
              className="h-52 w-full bg-cover bg-center relative"
              style={{
                backgroundColor: selectedFilm.hex,
                backgroundImage: selectedFilm.swatchUrl ? `url(${selectedFilm.swatchUrl})` : undefined,
              }}
            >
              <button
                type="button"
                onClick={() => setSelectedFilm(null)}
                className="absolute top-4 right-4 px-3 py-1.5 rounded-full bg-ink-charcoal/80 text-white text-xs font-bold hover:bg-ink-charcoal"
              >
                닫기 ✕
              </button>
              <span className="absolute bottom-4 left-4 px-3 py-1 rounded-full bg-white/95 text-ink-charcoal text-xs font-bold shadow">
                {selectedFilm.series}
              </span>
            </div>
            <div className="p-6">
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-serif text-2xl font-extrabold text-ink-charcoal">{selectedFilm.code}</h3>
                <span className="px-2.5 py-1 rounded-full bg-amber-soft text-amber-dark text-xs font-bold">
                  {selectedFilm.flameRetardant === 'only' ? 'KFI 방염 전용' : '비방염 · 방염 가능'}
                </span>
              </div>
              <p className="text-sm font-bold text-ink-slate mb-4">{selectedFilm.nameKo}</p>

              <div className="space-y-2.5 bg-white p-4 rounded-2xl border border-ink-line text-xs sm:text-sm mb-6">
                <div className="flex justify-between">
                  <span className="text-ink-muted">분류</span>
                  <span className="font-semibold text-ink-charcoal">{selectedFilm.categoryKo}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-muted">표준 규격</span>
                  <span className="font-semibold text-ink-charcoal">폭 1,220mm 정품</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-ink-muted shrink-0">추천 시공 부위</span>
                  <span className="font-semibold text-amber-dark text-right">{selectedFilm.recommendedFor}</span>
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <Link
                  to={`/styling?film=${selectedFilm.code}`}
                  onClick={() => setSelectedFilm(null)}
                  className="w-full py-3.5 rounded-xl bg-amber-horang hover:bg-amber-dark text-white font-bold text-sm flex items-center justify-center gap-2 transition-all"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>이 필름으로 내 공간 셀프 스타일링 하기</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFilm(null);
                    onOpenQuote();
                  }}
                  className="w-full py-3 rounded-xl bg-white border border-ink-line hover:border-amber-horang text-ink-charcoal font-bold text-sm transition-all"
                >
                  오픈카톡으로 시공 견적 문의
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
