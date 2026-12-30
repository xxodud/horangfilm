import React, { useEffect, useState } from 'react';
import { Check, Loader2, MessageCircle, QrCode, X } from 'lucide-react';
import { CONSTRUCTION_PARTS, SOCIAL_LINKS, SPACE_TYPES } from '../data/brand';
import {
  buildConsultKakaoMessage,
  ConsultPayload,
  copyToClipboardSafe,
  createConsultShare,
  isMobileDevice,
} from '../utils/consultHandoff';
import { KakaoQrModalData } from './KakaoQrModal';

interface QuoteModalProps {
  open: boolean;
  onClose: () => void;
  onToast: (msg: string) => void;
  onOpenKakaoQr: (data: KakaoQrModalData) => void;
  initialPart?: string;
}

export const QuoteModal: React.FC<QuoteModalProps> = ({
  open,
  onClose,
  onToast,
  onOpenKakaoQr,
  initialPart,
}) => {
  const [spaceType, setSpaceType] = useState<string>(SPACE_TYPES[0]);
  const [parts, setParts] = useState<string[]>(['주방 · 싱크대']);
  const [area, setArea] = useState('');
  const [name, setName] = useState('');
  const [memo, setMemo] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialPart && CONSTRUCTION_PARTS.includes(initialPart as (typeof CONSTRUCTION_PARTS)[number])) {
      setParts([initialPart]);
    }
  }, [initialPart]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const isMobile = isMobileDevice();

  const togglePart = (part: string) => {
    setParts((prev) =>
      prev.includes(part) ? (prev.length > 1 ? prev.filter((p) => p !== part) : prev) : [...prev, part]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);

    const payload: ConsultPayload = {
      type: 'quote',
      spaceType,
      parts,
      area: area.trim(),
      name: name.trim(),
      memo: memo.trim(),
    };

    const share = await createConsultShare(payload);
    const message = buildConsultKakaoMessage(payload, share?.shareUrl);
    await copyToClipboardSafe(message);
    setSubmitting(false);

    if (isMobile) {
      onToast('문의 내용이 복사되었습니다! 열리는 오픈카톡에 바로 붙여넣어 주세요.');
      onClose();
      window.open(SOCIAL_LINKS.kakao, '_blank', 'noopener,noreferrer');
    } else {
      onClose();
      onOpenKakaoQr({
        title: '작성한 견적 문의를 휴대폰으로 이어받기',
        subtitle:
          '휴대폰 카메라로 QR코드를 스캔하면 지금 작성하신 공간 유형·시공 부위·지역 정보가 휴대폰에 그대로 열리고, 버튼 한 번으로 오픈카톡에 바로 전송할 수 있습니다.',
        qrUrl: share?.shareUrl || SOCIAL_LINKS.kakao,
        sharePath: share?.sharePath || null,
        message,
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-ink-charcoal/55 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="호랑필름 오픈카톡 간편 견적 문의"
    >
      <div className="bg-cream-ivory border-2 border-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto horang-scroll">
        <button
          type="button"
          onClick={onClose}
          aria-label="닫기"
          className="absolute top-5 right-5 p-2 rounded-full text-ink-muted hover:bg-cream-muzzle hover:text-ink-charcoal transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <p className="font-serif text-amber-dark text-xs font-bold tracking-[0.16em] uppercase mb-1">
          Open KakaoTalk Estimate
        </p>
        <h3 className="text-xl sm:text-2xl font-bold text-ink-charcoal mb-1.5">
          호랑필름 오픈카톡 간편 견적
        </h3>
        <p className="text-xs sm:text-sm text-ink-slate mb-6 break-keep">
          {isMobile
            ? '선택하신 내용을 자동으로 정리해 오픈카톡으로 바로 연결해 드립니다. (평균 5분 내 응답)'
            : '작성하신 문의 내용을 QR코드로 휴대폰에 그대로 이어받아 오픈카톡으로 바로 전송할 수 있습니다.'}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-ink-charcoal mb-1.5">공간 유형</label>
            <div className="flex flex-wrap gap-2">
              {SPACE_TYPES.map((type) => {
                const active = spaceType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setSpaceType(type)}
                    className={`px-3.5 py-2 rounded-full text-xs font-semibold border transition-all ${
                      active
                        ? 'border-amber-horang bg-amber-horang text-white shadow-sm'
                        : 'border-ink-line bg-white text-ink-slate hover:border-amber-horang'
                    }`}
                  >
                    {type}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-ink-charcoal mb-1.5">
              시공 희망 부위 <span className="text-ink-muted font-normal">(중복 선택)</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {CONSTRUCTION_PARTS.map((part) => {
                const active = parts.includes(part);
                return (
                  <button
                    key={part}
                    type="button"
                    onClick={() => togglePart(part)}
                    className={`px-3.5 py-2 rounded-full text-xs font-semibold border transition-all ${
                      active
                        ? 'border-amber-horang bg-amber-horang text-white shadow-sm'
                        : 'border-ink-line bg-white text-ink-slate hover:border-amber-horang'
                    }`}
                  >
                    {active && <Check className="w-3 h-3 inline mr-1 -mt-0.5" />}
                    {part}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="qm-area" className="block text-xs font-bold text-ink-charcoal mb-1.5">
              지역 및 평형대
            </label>
            <input
              id="qm-area"
              type="text"
              required
              value={area}
              onChange={(e) => setArea(e.target.value)}
              placeholder="예: 서울 송파구 34평 아파트 / 강남구 상가"
              className="w-full px-4 py-2.5 rounded-xl border border-ink-line text-sm bg-white focus:outline-none focus:border-amber-horang"
            />
          </div>

          <div>
            <label htmlFor="qm-name" className="block text-xs font-bold text-ink-charcoal mb-1.5">
              성함 (또는 닉네임)
            </label>
            <input
              id="qm-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="예: 김호랑"
              className="w-full px-4 py-2.5 rounded-xl border border-ink-line text-sm bg-white focus:outline-none focus:border-amber-horang"
            />
          </div>

          <div>
            <label htmlFor="qm-memo" className="block text-xs font-bold text-ink-charcoal mb-1.5">
              희망 일정 · 컬러 · 가구 상세 (선택)
            </label>
            <textarea
              id="qm-memo"
              rows={2}
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              placeholder="예: 붙박이장 + 주방 하부장 우드톤 희망, 이번 주 시공 가능할까요?"
              className="w-full px-4 py-2.5 rounded-xl border border-ink-line text-sm bg-white focus:outline-none focus:border-amber-horang resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-xl bg-[#FEE500] hover:bg-[#F5DC00] disabled:opacity-60 text-[#181600] font-extrabold text-sm transition-all shadow-md flex items-center justify-center gap-2 border border-[#E5CC00]"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>상담 시안 생성 중...</span>
              </>
            ) : isMobile ? (
              <>
                <MessageCircle className="w-4 h-4 fill-current" />
                <span>내용 복사 후 오픈카톡 바로 열기</span>
              </>
            ) : (
              <>
                <QrCode className="w-4 h-4" />
                <span>QR코드로 휴대폰 오픈카톡 이어받기</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
