import React from 'react';
import { Link } from 'react-router-dom';
import { TigerLogo } from './TigerLogo';
import { COMPANY_INFO, NAV_ITEMS, SOCIAL_LINKS } from '../data/brand';

interface FooterProps {
  onReplayIntro: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onReplayIntro }) => {
  return (
    <footer className="bg-cream-muzzle text-ink-slate text-xs sm:text-sm py-14 border-t-2 border-white">
      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-ink-line">
          {/* Brand & Info */}
          <div className="md:col-span-6">
            <Link to="/" className="inline-flex items-center gap-3 mb-4 group">
              <div className="w-10 h-10 rounded-xl bg-cream-ivory border border-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                <TigerLogo className="w-8 h-7" />
              </div>
              <div>
                <span className="font-serif font-extrabold text-ink-charcoal text-lg block leading-none">
                  {COMPANY_INFO.brandEn}
                </span>
                <span className="text-amber-dark text-xs font-bold">{COMPANY_INFO.brandKo} 인테리어</span>
              </div>
            </Link>
            <p className="text-ink-charcoal font-semibold mb-2 break-keep">
              {COMPANY_INFO.shortHeadline}
            </p>
            <p className="leading-relaxed text-ink-slate break-keep">
              활동 지역: {COMPANY_INFO.location}
              <br />
              경력 및 인증: {COMPANY_INFO.career} · 숨고 평점 {COMPANY_INFO.rating} · {COMPANY_INFO.asWarranty}
              <br />
              결제 안내: {COMPANY_INFO.paymentMethods}
            </p>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3">
            <p className="text-ink-charcoal font-bold mb-3">바로가기</p>
            <ul className="space-y-2">
              {NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="hover:text-amber-dark font-medium transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Hours & Channels */}
          <div className="md:col-span-3 md:text-right flex flex-col justify-between gap-4">
            <div>
              <p className="text-ink-charcoal font-bold mb-1.5">상담 운영시간</p>
              <p className="break-keep">{COMPANY_INFO.hours}</p>
              <p className="text-amber-dark font-semibold mt-1">{COMPANY_INFO.responseSpeed}</p>
            </div>
            <div className="flex flex-wrap md:justify-end gap-2">
              <a
                href={SOCIAL_LINKS.kakao}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-full bg-[#FEE500] text-[#181600] text-xs font-bold hover:opacity-90 transition-opacity"
              >
                카카오톡
              </a>
              <a
                href={SOCIAL_LINKS.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-full bg-white text-ink-charcoal border border-ink-line text-xs font-semibold hover:border-amber-horang transition-colors"
              >
                유튜브
              </a>
              <a
                href={SOCIAL_LINKS.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-full bg-white text-ink-charcoal border border-ink-line text-xs font-semibold hover:border-amber-horang transition-colors"
              >
                인스타그램
              </a>
              <a
                href={SOCIAL_LINKS.soomgo}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-full bg-white text-ink-charcoal border border-ink-line text-xs font-semibold hover:border-amber-horang transition-colors"
              >
                숨고
              </a>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <button
            type="button"
            onClick={onReplayIntro}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-dark hover:text-ink-charcoal transition-colors"
          >
            <span>↻ 인트로 로고 애니메이션 다시보기</span>
          </button>
          <p className="text-ink-muted text-xs">© 2026 HORANG FILM. ALL RIGHTS RESERVED.</p>
        </div>
      </div>
    </footer>
  );
};
