import React, { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, MessageCircle, X } from 'lucide-react';
import { CONSTRUCTION_PARTS, SOCIAL_LINKS, SPACE_TYPES } from '../data/brand';

interface QuoteModalProps {
  open: boolean;
  onClose: () => void;
  onToast: (msg: string) => void;
  initialPart?: string;
}

export const QuoteModal: React.FC<QuoteModalProps> = ({ open, onClose, onToast, initialPart }) => {
  const [spaceType, setSpaceType] = useState<string>(SPACE_TYPES[0]);
  const [parts, setParts] = useState<string[]>(['주방 · 싱크대']);
  const [area, setArea] = useState('');
  const [name, setName] = useState('');
  const [memo, setMemo] = useState('');
  const [sentMessage, setSentMessage] = useState<string | null>(null);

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

  const togglePart = (part: string) => {
    setParts((prev) =>
      prev.includes(part) ? (prev.length > 1 ? prev.filter((p) => p !== part) : prev) : [...prev, part]
    );
  };

  const buildKakaoText = () => {
    return [
      '[호랑필름 오픈카톡 간편 견적 문의]',
      `• 공간 유형: ${spaceType}`,
      `• 시공 희망 부위: ${parts.join(', ')}`,
      `• 지역 및 평형대: ${area.trim() || '미입력'}`,
      `• 성함: ${name.trim() || '고객님'}`,
      memo.trim() ? `• 추가 요청사항: ${memo.trim()}` : null,
      '',
      '안녕하세요! 위 내용으로 인테리어 필름 시공 견적 상담 부탁드립니다.',
    ]
      .filter(Boolean)
      .join('\n');
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const message = buildKakaoText();
    setSentMessage(message);
    await copyToClipboard(message);
    onToast('상담 내용이 복사되었습니다! 오픈카톡 채팅방에 바로 붙여넣어 주세요.');
    window.open(SOCIAL_LINKS.kakao, '_blank', 'noopener,noreferrer');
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
          선택하신 내용을 자동으로 정리해 오픈카톡으로 바로 연결해 드립니다. (평균 5분 내 응답)
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Space Type */}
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

          {/* Construction Parts (includes 가구!) */}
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

          {/* Area */}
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

          {/* Name */}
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

          {/* Memo */}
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
            className="w-full py-3.5 rounded-xl bg-[#FEE500] hover:bg-[#F5DC00] text-[#181600] font-extrabold text-sm transition-all shadow-md flex items-center justify-center gap-2 border border-[#E5CC00]"
          >
            <MessageCircle className="w-4 h-4 fill-current" />
            <span>내용 복사 후 오픈카톡으로 바로 문의하기</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </form>

        {sentMessage && (
          <div className="mt-5 p-4 rounded-2xl bg-amber-soft border border-amber-horang/40">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-amber-deep">복사된 오픈카톡 상담 메시지</span>
              <button
                type="button"
                onClick={async () => {
                  await copyToClipboard(sentMessage);
                  onToast('상담 메시지를 다시 복사했습니다!');
                }}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-dark hover:text-ink-charcoal"
              >
                <Copy className="w-3 h-3" />
                <span>다시 복사</span>
              </button>
            </div>
            <pre className="text-xs text-ink-charcoal whitespace-pre-wrap font-sans leading-relaxed bg-white/80 rounded-xl p-3 border border-ink-line">
              {sentMessage}
            </pre>
            <a
              href={SOCIAL_LINKS.kakao}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 w-full py-2.5 rounded-xl bg-ink-charcoal hover:bg-amber-dark text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
            >
              <span>오픈카톡 채팅방 다시 열기</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        )}
      </div>
    </div>
  );
};
