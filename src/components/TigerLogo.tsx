import React from 'react';

interface TigerLogoProps {
  className?: string;
}

export const TigerLogo: React.FC<TigerLogoProps> = ({ className = 'w-9 h-8' }) => (
  <svg viewBox="0 0 200 180" className={className} aria-hidden="true">
    <circle cx="52" cy="48" r="24" fill="#DC993B" stroke="#18181B" strokeWidth="7" />
    <circle cx="54" cy="50" r="13" fill="#18181B" />
    <circle cx="148" cy="48" r="24" fill="#DC993B" stroke="#18181B" strokeWidth="7" />
    <circle cx="146" cy="50" r="13" fill="#18181B" />
    <ellipse cx="100" cy="100" rx="68" ry="60" fill="#DC993B" stroke="#18181B" strokeWidth="7" />
    {/* Forehead '王' */}
    <line x1="100" y1="42" x2="100" y2="82" stroke="#18181B" strokeWidth="6.5" strokeLinecap="round" />
    <path d="M78 52 Q100 46 122 52" fill="none" stroke="#18181B" strokeWidth="6" strokeLinecap="round" />
    <path d="M82 64 Q100 59 118 64" fill="none" stroke="#18181B" strokeWidth="6" strokeLinecap="round" />
    <path d="M86 75 Q100 71 114 75" fill="none" stroke="#18181B" strokeWidth="5.5" strokeLinecap="round" />
    {/* Eyes */}
    <ellipse cx="74" cy="96" rx="7.5" ry="10.5" fill="#18181B" />
    <ellipse cx="126" cy="96" rx="7.5" ry="10.5" fill="#18181B" />
    {/* Cream Muzzle & Cheek Tufts */}
    <ellipse cx="100" cy="128" rx="30" ry="22" fill="#F2EDD5" />
    <path d="M72 122 L62 119 M73 130 L64 134" stroke="#F2EDD5" strokeWidth="4" strokeLinecap="round" />
    <path d="M128 122 L138 119 M127 130 L136 134" stroke="#F2EDD5" strokeWidth="4" strokeLinecap="round" />
    {/* Nose & Mouth */}
    <path d="M88 114 Q100 109 112 114 Q109 124 100 126 Q91 124 88 114 Z" fill="#18181B" />
    <path d="M100 124 L85 132 M100 124 L115 132" stroke="#18181B" strokeWidth="5.5" strokeLinecap="round" />
    {/* Whiskers */}
    <line x1="36" y1="99" x2="60" y2="99" stroke="#18181B" strokeWidth="6" strokeLinecap="round" />
    <line x1="16" y1="112" x2="57" y2="112" stroke="#18181B" strokeWidth="6" strokeLinecap="round" />
    <line x1="18" y1="128" x2="58" y2="122" stroke="#18181B" strokeWidth="6" strokeLinecap="round" />
    <line x1="140" y1="99" x2="164" y2="99" stroke="#18181B" strokeWidth="6" strokeLinecap="round" />
    <line x1="143" y1="112" x2="184" y2="112" stroke="#18181B" strokeWidth="6" strokeLinecap="round" />
    <line x1="142" y1="122" x2="182" y2="128" stroke="#18181B" strokeWidth="6" strokeLinecap="round" />
  </svg>
);
