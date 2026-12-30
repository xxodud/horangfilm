import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, RotateCcw, X, ArrowRight } from 'lucide-react';
import { TigerLogo } from './TigerLogo';
import { NAV_ITEMS } from '../data/brand';

interface HeaderProps {
  onReplayIntro: () => void;
  onOpenQuote: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onReplayIntro, onOpenQuote }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      setScrollPct(pct);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [location.pathname]);

  return (
    <>
      <div className="scroll-progress" style={{ width: `${scrollPct}%` }} aria-hidden="true" />

      <header className="fixed top-0 left-0 right-0 z-50 transition-all duration-300 bg-amber-horang/90 backdrop-blur-md border-b border-white/45 text-ink-charcoal shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 sm:h-20 flex items-center justify-between">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5 sm:gap-3 group shrink-0" aria-label="호랑필름 메인">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-cream-ivory border border-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
              <TigerLogo className="w-8 h-7 sm:w-9 sm:h-8" />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="font-serif font-extrabold text-base sm:text-lg tracking-tight text-white drop-shadow-sm">
                Horang Film
              </span>
              <span className="text-[10px] sm:text-[11px] font-semibold text-cream-muzzle tracking-wider">
                호랑필름 인테리어
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-7 lg:gap-9 text-sm font-semibold" aria-label="메인 네비게이션">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `relative py-1 transition-colors ${
                    isActive
                      ? 'text-ink-charcoal font-bold'
                      : 'text-white/95 hover:text-ink-charcoal'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    {isActive && (
                      <span className="absolute -bottom-1 left-0 right-0 h-0.5 rounded-full bg-cream-ivory" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onReplayIntro}
              className="hidden xl:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border border-white/60 text-white hover:bg-white hover:text-amber-dark transition-all"
              title="인트로 애니메이션 다시보기"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>인트로 다시보기</span>
            </button>

            <button
              type="button"
              onClick={onOpenQuote}
              className="hidden sm:inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-bold bg-cream-ivory text-amber-deep border border-white hover:bg-ink-charcoal hover:text-cream-ivory hover:border-ink-charcoal transition-all shadow-sm hover:-translate-y-0.5"
            >
              <span>오픈카톡 견적</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="md:hidden p-2 rounded-xl text-white hover:bg-white/20 transition-colors"
              aria-label={mobileOpen ? '모바일 메뉴 닫기' : '모바일 메뉴 열기'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="md:hidden bg-cream-ivory border-b border-ink-line px-6 py-6 shadow-xl">
            <nav className="flex flex-col gap-3 text-base font-semibold text-ink-charcoal">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `py-2 border-b border-ink-line/60 ${isActive ? 'text-amber-dark font-bold' : ''}`
                }
              >
                홈 (메인)
              </NavLink>
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `py-2 border-b border-ink-line/60 ${isActive ? 'text-amber-dark font-bold' : ''}`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onReplayIntro();
                }}
                className="text-left py-2 text-sm text-amber-dark hover:text-ink-charcoal flex items-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                <span>인트로 다시보기</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenQuote();
                }}
                className="mt-2 w-full py-3.5 rounded-xl bg-amber-horang hover:bg-amber-dark text-white font-bold text-sm shadow-sm transition-colors"
              >
                오픈카톡 5분 무료 견적 받기
              </button>
            </nav>
          </div>
        )}
      </header>
    </>
  );
};
