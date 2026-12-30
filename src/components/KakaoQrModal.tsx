import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  MessageCircle,
  Smartphone,
  X,
} from 'lucide-react';
import { SOCIAL_LINKS } from '../data/brand';
import { copyToClipboardSafe } from '../utils/consultHandoff';
import { TigerLogo } from './TigerLogo';

export interface KakaoQrModalData {
  title: string;
  subtitle: string;
  qrUrl: string;
  sharePath?: string | null;
  message?: string;
  previewImageUrl?: string | null;
  downloadFileName?: string;
}

interface KakaoQrModalProps {
  data: KakaoQrModalData | null;
  onClose: () => void;
  onToast: (msg: string) => void;
}

export const KakaoQrModal: React.FC<KakaoQrModalProps> = ({ data, onClose, onToast }) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  useEffect(() => {
    if (!data) return;
    let active = true;
    QRCode.toDataURL(data.qrUrl, {
      width: 240,
      margin: 2,
      color: {
        dark: '#18181B',
        light: '#FFFDF8',
      },
      errorCorrectionLevel: 'M',
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      active = false;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [data, onClose]);

  if (!data) return null;

  const isLocalhost =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

  const isHandoffPage = Boolean(data.sharePath);

  const handleDownload = () => {
    if (!data.previewImageUrl) return;
    const link = document.createElement('a');
    link.download = data.downloadFileName || 'horang-styling.png';
    link.href = data.previewImageUrl;
    link.click();
    onToast('스타일링 이미지를 PC에 저장했습니다!');
  };

  return (
    <div
      className="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-ink-charcoal/70 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={data.title}
    >
      <div className="bg-cream-ivory border-2 border-white rounded-3xl max-w-xl w-full max-h-[92vh] overflow-y-auto horang-scroll p-6 sm:p-7 shadow-2xl relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="닫기"
          className="absolute top-5 right-5 p-2 rounded-full text-ink-muted hover:bg-cream-muzzle hover:text-ink-charcoal transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-4 pr-8">
          <div className="w-11 h-11 rounded-2xl bg-[#FEE500] border border-[#E5CC00] flex items-center justify-center shrink-0 shadow-sm">
            <Smartphone className="w-5 h-5 text-[#181600]" />
          </div>
          <div>
            <p className="font-serif text-amber-dark text-[11px] font-bold tracking-[0.16em] uppercase">
              PC → Mobile QR Handoff
            </p>
            <h3 className="text-lg sm:text-xl font-bold text-ink-charcoal leading-snug">{data.title}</h3>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-ink-slate leading-relaxed mb-5 break-keep">{data.subtitle}</p>

        {/* Center QR Stage */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center bg-white rounded-2xl p-5 border border-ink-line mb-5 shadow-inner">
          <div className="sm:col-span-5 flex flex-col items-center">
            <div className="relative p-3 rounded-2xl bg-cream-ivory border-2 border-amber-horang shadow-md">
              {qrDataUrl ? (
                <img src={qrDataUrl} alt="모바일 오픈카톡 이어받기 QR코드" className="w-40 h-40 block rounded-lg" />
              ) : (
                <div className="w-40 h-40 flex items-center justify-center text-xs text-ink-muted">QR 생성 중...</div>
              )}
              <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-amber-horang text-white text-[10px] font-bold whitespace-nowrap shadow flex items-center gap-1">
                <TigerLogo className="w-3.5 h-3" />
                <span>휴대폰 카메라 스캔</span>
              </div>
            </div>
          </div>

          <div className="sm:col-span-7 space-y-3 text-xs">
            <div className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-amber-horang text-white font-bold flex items-center justify-center shrink-0 mt-0.5">
                1
              </span>
              <p className="text-ink-charcoal leading-relaxed break-keep">
                <strong>휴대폰 카메라로 왼쪽 QR코드를 비춰주세요.</strong>
                {isHandoffPage
                  ? ' 방금 작성한 문의 내용과 스타일링 이미지가 휴대폰에 그대로 열립니다.'
                  : ' 호랑필름 오픈카톡 채팅방으로 바로 이동합니다.'}
              </p>
            </div>
            <div className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-amber-horang text-white font-bold flex items-center justify-center shrink-0 mt-0.5">
                2
              </span>
              <p className="text-ink-charcoal leading-relaxed break-keep">
                {isHandoffPage ? (
                  <>
                    휴대폰 화면에서 <strong>[오픈카톡 바로 열기]</strong>를 누르면 내용과 시안 링크가 자동 복사되어
                    카톡 채팅창에 붙여넣기만 하면 끝!
                  </>
                ) : (
                  <>
                    카카오톡 앱에서 <strong>호랑필름 1:1 오픈채팅</strong>으로 바로 무료 견적 상담을 시작하세요.
                  </>
                )}
              </p>
            </div>

            {data.previewImageUrl && (
              <div className="pt-2 border-t border-ink-line flex items-center gap-2.5">
                <img
                  src={data.previewImageUrl}
                  alt="저장된 스타일링 시안"
                  className="w-14 h-12 rounded-lg object-cover border border-ink-line shrink-0"
                />
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                    <CheckCircle2 className="w-3.5 h-3.5" /> 스타일링 이미지 연동 완료
                  </span>
                  <p className="text-[11px] text-ink-muted truncate">휴대폰 QR 페이지에 그대로 담겼습니다</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Localhost helpful note */}
        {isLocalhost && isHandoffPage && (
          <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-amber-soft border border-amber-horang/40 text-[11px] text-ink-warm leading-relaxed break-keep">
            <strong>로컬 테스트 안내:</strong> 현재 <code className="font-mono font-bold">localhost</code> 주소라
            외부 휴대폰에서는 스캔이 안 되지만, Cloudflare 배포 후에는 실제 도메인으로 QR이 자동 생성됩니다. 지금
            테스트하시려면 아래 <strong>[모바일 이어받기 화면 미리보기]</strong> 버튼을 눌러 확인해보세요!
          </div>
        )}

        {/* Copied Message Preview */}
        {data.message && (
          <div className="mb-4 p-3.5 rounded-2xl bg-cream-paper border border-ink-line">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-bold text-amber-dark">자동 복사된 상담 메시지 (PC 카톡용)</span>
              <button
                type="button"
                onClick={async () => {
                  await copyToClipboardSafe(data.message!);
                  onToast('상담 내용과 시안 링크를 복사했습니다!');
                }}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-ink-charcoal hover:text-amber-dark"
              >
                <Copy className="w-3 h-3" />
                <span>다시 복사</span>
              </button>
            </div>
            <pre className="text-[11px] text-ink-slate whitespace-pre-wrap font-sans leading-relaxed max-h-28 overflow-y-auto horang-scroll">
              {data.message}
            </pre>
          </div>
        )}

        {/* Secondary Actions for PC KakaoTalk users / Preview */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <a
            href={SOCIAL_LINKS.kakao}
            target="_blank"
            rel="noopener noreferrer"
            onClick={async () => {
              if (data.message) await copyToClipboardSafe(data.message);
            }}
            className="py-3 px-4 rounded-xl bg-[#FEE500] hover:bg-[#F5DC00] text-[#181600] font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 border border-[#E5CC00] transition-all"
          >
            <MessageCircle className="w-4 h-4 fill-current" />
            <span>PC 카톡이 있다면 바로 열기</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          {data.sharePath ? (
            <a
              href={data.sharePath}
              target="_blank"
              rel="noopener noreferrer"
              className="py-3 px-4 rounded-xl bg-ink-charcoal hover:bg-amber-dark text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all"
            >
              <Smartphone className="w-4 h-4 text-amber-horang" />
              <span>모바일 이어받기 화면 미리보기</span>
            </a>
          ) : (
            <button
              type="button"
              onClick={async () => {
                await copyToClipboardSafe(SOCIAL_LINKS.kakao);
                onToast('오픈카톡 주소(open.kakao.com/me/horang_film)를 복사했습니다!');
              }}
              className="py-3 px-4 rounded-xl bg-white border border-ink-line hover:border-amber-horang text-ink-charcoal font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all"
            >
              <Copy className="w-4 h-4 text-amber-dark" />
              <span>오픈카톡 주소 복사</span>
            </button>
          )}
        </div>

        {data.previewImageUrl && (
          <button
            type="button"
            onClick={handleDownload}
            className="mt-2.5 w-full py-2.5 rounded-xl bg-white border border-ink-line hover:border-amber-horang text-ink-slate hover:text-ink-charcoal text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
          >
            <Download className="w-3.5 h-3.5 text-amber-dark" />
            <span>스타일링 이미지 PC에도 별도 저장</span>
          </button>
        )}
      </div>
    </div>
  );
};
