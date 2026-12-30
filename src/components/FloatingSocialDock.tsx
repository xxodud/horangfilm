import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { SOCIAL_LINKS } from '../data/brand';
import { ChevronDown, Share2 } from 'lucide-react';
import { isMobileDevice } from '../utils/consultHandoff';
import { KakaoQrModalData } from './KakaoQrModal';

interface FloatingSocialDockProps {
  onOpenKakaoQr: (data: KakaoQrModalData) => void;
}

export const FloatingSocialDock: React.FC<FloatingSocialDockProps> = ({ onOpenKakaoQr }) => {
  const { pathname } = useLocation();
  const [expandedMobile, setExpandedMobile] = useState(pathname === '/');

  useEffect(() => {
    setExpandedMobile(pathname === '/');
  }, [pathname]);

  const items = [
    {
      key: 'kakao',
      label: '카카오톡 상담',
      href: SOCIAL_LINKS.kakao,
      bg: 'bg-[#FEE500] text-[#181600] border-[#E8D000]',
      icon: (
        <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
          <path d="M12 3C6.48 3 2 6.48 2 10.77c0 2.75 1.82 5.17 4.56 6.53-.2.74-.73 2.68-.84 3.1-.13.52.19.51.4.37.17-.11 2.64-1.79 3.71-2.51.7.1 1.43.16 2.17.16 5.52 0 10-3.48 10-7.77S17.52 3 12 3z" />
        </svg>
      ),
    },
    {
      key: 'youtube',
      label: '유튜브 채널',
      href: SOCIAL_LINKS.youtube,
      bg: 'bg-[#FF0000] text-white border-[#D90000]',
      icon: (
        <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
          <path d="M23.5 6.2a3.01 3.01 0 0 0-2.12-2.13C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.52A3.01 3.01 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3.01 3.01 0 0 0 2.12 2.13c1.88.52 9.38.52 9.38.52s7.5 0 9.38-.52a3.01 3.01 0 0 0 2.12-2.13A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8zM9.6 15.6V8.4L15.9 12l-6.3 3.6z" />
        </svg>
      ),
    },
    {
      key: 'instagram',
      label: '인스타그램',
      href: SOCIAL_LINKS.instagram,
      bg: 'bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white border-white/40',
      icon: (
        <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-current" strokeWidth="2" aria-hidden="true">
          <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
          <circle cx="12" cy="12" r="4.2" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      ),
    },
    {
      key: 'soomgo',
      label: '숨고 프로필',
      href: SOCIAL_LINKS.soomgo,
      bg: 'bg-[#00C7AE] text-white border-[#00AE98]',
      icon: <span className="font-sans font-black text-[13px] tracking-tighter leading-none">숨고</span>,
    },
  ];

  const handleKakaoClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!isMobileDevice()) {
      e.preventDefault();
      onOpenKakaoQr({
        title: '호랑필름 오픈카톡 QR 연결',
        subtitle:
          'PC에서는 카카오톡 앱이 없을 경우 오픈채팅이 열리지 않을 수 있습니다. 휴대폰으로 QR코드를 스캔하면 1초 만에 호랑필름 1:1 오픈카톡으로 바로 연결됩니다!',
        qrUrl: SOCIAL_LINKS.kakao,
      });
    }
  };

  return (
    <aside
      aria-label="호랑필름 공식 연락처 및 SNS 채널"
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end gap-2.5"
    >
      <button
        type="button"
        onClick={() => setExpandedMobile((prev) => !prev)}
        className="sm:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-ink-charcoal/90 text-cream-ivory text-[11px] font-bold shadow-lg border border-amber-horang/60 backdrop-blur-md"
        aria-expanded={expandedMobile}
      >
        {expandedMobile ? (
          <>
            <ChevronDown className="w-3.5 h-3.5" />
            <span>SNS 접기</span>
          </>
        ) : (
          <>
            <Share2 className="w-3.5 h-3.5 text-amber-horang" />
            <span>문의 · SNS</span>
          </>
        )}
      </button>

      <div
        className={`flex flex-col items-end gap-2.5 transition-all duration-300 ${
          expandedMobile ? 'opacity-100 translate-y-0' : 'hidden sm:flex'
        }`}
      >
        {items.map((item) => (
          <a
            key={item.key}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={item.key === 'kakao' ? handleKakaoClick : undefined}
            aria-label={item.label}
            className="group relative flex items-center"
          >
            <span className="pointer-events-none hidden sm:inline-block mr-2.5 px-3 py-1.5 rounded-full bg-ink-charcoal text-cream-ivory text-xs font-bold shadow-lg border border-amber-horang/40 opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all whitespace-nowrap">
              {item.label}
            </span>
            <span
              className={`w-12 h-12 sm:w-13 sm:h-13 rounded-2xl border shadow-lg flex items-center justify-center transition-all duration-200 group-hover:scale-110 group-hover:-translate-y-0.5 ${item.bg}`}
            >
              {item.icon}
            </span>
          </a>
        ))}
      </div>
    </aside>
  );
};
