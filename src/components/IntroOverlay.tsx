import React, { useEffect, useState } from 'react';

interface IntroOverlayProps {
  playTrigger: number;
  onFinish: () => void;
}

export const IntroOverlay: React.FC<IntroOverlayProps> = ({ playTrigger, onFinish }) => {
  const [phase, setPhase] = useState<'playing' | 'lifting' | 'hidden'>('hidden');

  useEffect(() => {
    if (playTrigger === 0) return;

    setPhase('playing');
    document.body.style.overflow = 'hidden';

    const liftTimer = window.setTimeout(() => {
      setPhase('lifting');
      document.body.style.overflow = '';
      onFinish();
    }, 2650);

    const hideTimer = window.setTimeout(() => {
      setPhase('hidden');
    }, 3550);

    return () => {
      window.clearTimeout(liftTimer);
      window.clearTimeout(hideTimer);
      document.body.style.overflow = '';
    };
  }, [playTrigger, onFinish]);

  const handleSkip = () => {
    setPhase('lifting');
    document.body.style.overflow = '';
    onFinish();
    window.setTimeout(() => setPhase('hidden'), 850);
  };

  if (phase === 'hidden') return null;

  return (
    <div
      key={playTrigger}
      role="dialog"
      aria-label="호랑필름 인트로 애니메이션"
      className={`intro-overlay ${phase === 'playing' ? 'is-playing' : ''} ${
        phase === 'lifting' ? 'is-playing is-lifting' : ''
      }`}
    >
      <div className="absolute w-[480px] h-[480px] rounded-full bg-white/25 blur-[120px] pointer-events-none" />

      <div className="relative z-10 flex flex-col items-center text-center px-6">
        <div className="relative w-52 h-52 sm:w-64 sm:h-64 flex items-center justify-center mb-7">
          <div className="intro-badge-glow opacity-0 absolute inset-0 rounded-[36px] bg-cream-ivory/90 border-2 border-white" />

          <svg viewBox="0 0 200 180" className="w-44 h-40 sm:w-52 sm:h-48 relative z-10 overflow-visible">
            {/* Stage 2: Original Tiger Color Fill */}
            <g className="intro-fill-layer">
              <circle cx="52" cy="48" r="24" fill="#DC993B" stroke="#18181B" strokeWidth="7" />
              <circle cx="54" cy="50" r="13" fill="#18181B" />
              <circle cx="148" cy="48" r="24" fill="#DC993B" stroke="#18181B" strokeWidth="7" />
              <circle cx="146" cy="50" r="13" fill="#18181B" />
              <ellipse cx="100" cy="100" rx="68" ry="60" fill="#DC993B" stroke="#18181B" strokeWidth="7" />
              <line x1="100" y1="42" x2="100" y2="82" stroke="#18181B" strokeWidth="6.5" strokeLinecap="round" />
              <path d="M78 52 Q100 46 122 52" fill="none" stroke="#18181B" strokeWidth="6" strokeLinecap="round" />
              <path d="M82 64 Q100 59 118 64" fill="none" stroke="#18181B" strokeWidth="6" strokeLinecap="round" />
              <path d="M86 75 Q100 71 114 75" fill="none" stroke="#18181B" strokeWidth="5.5" strokeLinecap="round" />
              <ellipse cx="74" cy="96" rx="7.5" ry="10.5" fill="#18181B" />
              <ellipse cx="126" cy="96" rx="7.5" ry="10.5" fill="#18181B" />
              <ellipse cx="100" cy="128" rx="30" ry="22" fill="#F2EDD5" />
              <path d="M72 122 L62 119 M73 130 L64 134" stroke="#F2EDD5" strokeWidth="4" strokeLinecap="round" />
              <path d="M128 122 L138 119 M127 130 L136 134" stroke="#F2EDD5" strokeWidth="4" strokeLinecap="round" />
              <path d="M88 114 Q100 109 112 114 Q109 124 100 126 Q91 124 88 114 Z" fill="#18181B" />
              <path d="M100 124 L85 132 M100 124 L115 132" stroke="#18181B" strokeWidth="5.5" strokeLinecap="round" />
              <line x1="36" y1="99" x2="60" y2="99" stroke="#18181B" strokeWidth="6" strokeLinecap="round" />
              <line x1="16" y1="112" x2="57" y2="112" stroke="#18181B" strokeWidth="6" strokeLinecap="round" />
              <line x1="18" y1="128" x2="58" y2="122" stroke="#18181B" strokeWidth="6" strokeLinecap="round" />
              <line x1="140" y1="99" x2="164" y2="99" stroke="#18181B" strokeWidth="6" strokeLinecap="round" />
              <line x1="143" y1="112" x2="184" y2="112" stroke="#18181B" strokeWidth="6" strokeLinecap="round" />
              <line x1="142" y1="122" x2="182" y2="128" stroke="#18181B" strokeWidth="6" strokeLinecap="round" />
            </g>

            {/* Stage 1: Stroke Drawing */}
            <g>
              <circle cx="52" cy="48" r="24" className="intro-stroke draw-ears" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />
              <circle cx="148" cy="48" r="24" className="intro-stroke draw-ears" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />
              <ellipse cx="100" cy="100" rx="68" ry="60" className="intro-stroke draw-head" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
              <line x1="100" y1="42" x2="100" y2="82" className="intro-stroke draw-wang" stroke="#F2EDD5" strokeWidth="4.5" strokeLinecap="round" />
              <path d="M78 52 Q100 46 122 52" className="intro-stroke draw-wang" stroke="#F2EDD5" strokeWidth="4.2" strokeLinecap="round" />
              <path d="M82 64 Q100 59 118 64" className="intro-stroke draw-wang" stroke="#F2EDD5" strokeWidth="4.2" strokeLinecap="round" />
              <path d="M86 75 Q100 71 114 75" className="intro-stroke draw-wang" stroke="#F2EDD5" strokeWidth="4" strokeLinecap="round" />
              <ellipse cx="74" cy="96" rx="7.5" ry="10.5" className="intro-stroke draw-face" stroke="#18181B" strokeWidth="3.5" />
              <ellipse cx="126" cy="96" rx="7.5" ry="10.5" className="intro-stroke draw-face" stroke="#18181B" strokeWidth="3.5" />
              <ellipse cx="100" cy="128" rx="30" ry="22" className="intro-stroke draw-face" stroke="#F2EDD5" strokeWidth="3.5" />
              <path d="M88 114 Q100 109 112 114 Q109 124 100 126 Q91 124 88 114 Z" className="intro-stroke draw-face" stroke="#18181B" strokeWidth="3.5" />
              <path d="M100 124 L85 132 M100 124 L115 132" className="intro-stroke draw-face" stroke="#18181B" strokeWidth="3.5" strokeLinecap="round" />
              <line x1="36" y1="99" x2="60" y2="99" className="intro-stroke draw-whiskers" stroke="#FFFFFF" strokeWidth="4.2" strokeLinecap="round" />
              <line x1="16" y1="112" x2="57" y2="112" className="intro-stroke draw-whiskers" stroke="#FFFFFF" strokeWidth="4.2" strokeLinecap="round" />
              <line x1="18" y1="128" x2="58" y2="122" className="intro-stroke draw-whiskers" stroke="#FFFFFF" strokeWidth="4.2" strokeLinecap="round" />
              <line x1="140" y1="99" x2="164" y2="99" className="intro-stroke draw-whiskers" stroke="#FFFFFF" strokeWidth="4.2" strokeLinecap="round" />
              <line x1="143" y1="112" x2="184" y2="112" className="intro-stroke draw-whiskers" stroke="#FFFFFF" strokeWidth="4.2" strokeLinecap="round" />
              <line x1="142" y1="122" x2="182" y2="128" className="intro-stroke draw-whiskers" stroke="#FFFFFF" strokeWidth="4.2" strokeLinecap="round" />
            </g>
          </svg>
        </div>

        <div className="intro-word-mask mb-2">
          <span className="intro-word-inner intro-word-1 font-serif font-extrabold text-3xl sm:text-5xl tracking-tight text-white drop-shadow-sm">
            Horang Film
          </span>
        </div>
        <div className="intro-word-mask">
          <span className="intro-word-inner intro-word-2 text-xs sm:text-sm font-semibold tracking-[0.16em] text-cream-muzzle">
            강렬함과 아름다움의 조화, 공간에 진심을 입히다
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={handleSkip}
        className="absolute bottom-7 right-7 sm:bottom-10 sm:right-10 px-4 py-2 rounded-full border border-white/60 hover:bg-white hover:text-amber-dark text-white text-xs font-semibold tracking-widest uppercase transition-all"
      >
        SKIP INTRO →
      </button>
    </div>
  );
};
