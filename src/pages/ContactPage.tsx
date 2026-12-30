import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Camera,
  Check,
  Clock,
  CreditCard,
  ExternalLink,
  Loader2,
  MapPin,
  MessageCircle,
  QrCode,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { COMPANY_INFO, CONSTRUCTION_PARTS, SOCIAL_LINKS, SPACE_TYPES } from '../data/brand';
import {
  buildConsultKakaoMessage,
  ConsultPayload,
  copyToClipboardSafe,
  createConsultShare,
  isMobileDevice,
} from '../utils/consultHandoff';
import { KakaoQrModalData } from '../components/KakaoQrModal';

interface ContactPageProps {
  onToast: (msg: string) => void;
  onOpenKakaoQr: (data: KakaoQrModalData) => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({ onToast, onOpenKakaoQr }) => {
  const [spaceType, setSpaceType] = useState<string>(SPACE_TYPES[0]);
  const [parts, setParts] = useState<string[]>(['주방 · 싱크대']);
  const [area, setArea] = useState('');
  const [name, setName] = useState('');
  const [memo, setMemo] = useState('');
  const [submitting, setSubmitting] = useState(false);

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
    const msg = buildConsultKakaoMessage(payload, share?.shareUrl);
    await copyToClipboardSafe(msg);
    setSubmitting(false);

    if (isMobile) {
      onToast('문의 내용이 복사되었습니다! 열리는 오픈카톡에 바로 붙여넣기 해주세요.');
      window.open(SOCIAL_LINKS.kakao, '_blank', 'noopener,noreferrer');
    } else {
      onOpenKakaoQr({
        title: '작성한 상담 문의를 휴대폰으로 이어받기',
        subtitle:
          '휴대폰 카메라로 QR코드를 스캔하면 방금 작성하신 시공 희망 부위·지역·요청사항이 휴대폰에 그대로 열리며, 버튼 한 번으로 오픈카톡에 바로 전송됩니다.',
        qrUrl: share?.shareUrl || SOCIAL_LINKS.kakao,
        sharePath: share?.sharePath || null,
        message: msg,
      });
    }
  };

  const handleDirectKakaoClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!isMobile) {
      e.preventDefault();
      onOpenKakaoQr({
        title: '호랑필름 오픈카톡 QR 연결',
        subtitle:
          'PC에서는 휴대폰 카메라로 QR코드를 스캔하시면 카카오톡 앱에서 호랑필름 1:1 오픈채팅이 바로 열립니다.',
        qrUrl: SOCIAL_LINKS.kakao,
      });
    }
  };

  return (
    <div className="pt-16 sm:pt-20">
      {/* Subpage Hero */}
      <section className="relative py-16 sm:py-22 hero-amber-bg text-white overflow-hidden border-b-2 border-white">
        <div className="absolute inset-0 hero-grid-bg pointer-events-none" />
        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
          <p className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/20 border border-white/60 text-xs font-bold tracking-widest uppercase mb-4">
            OPEN KAKAOTALK CONSULTATION
          </p>
          <h1 className="text-3xl sm:text-5xl font-bold leading-tight tracking-tight mb-4 break-keep drop-shadow-sm">
            오픈카톡 1:1 빠른 상담문의
          </h1>
          <p className="text-sm sm:text-base text-white/95 max-w-2xl leading-relaxed break-keep">
            복잡한 절차 없이 카카오톡 오픈채팅으로 가장 빠르게 상담해 드립니다.
            모바일에서는 오픈카톡이 바로 열리고, PC에서는 작성한 문의 내용을 QR코드로 휴대폰에 그대로 이어받을 수 있습니다.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-16 sm:py-24 bg-cream-paper">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Open KakaoTalk Quote Form */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-9 border border-ink-line shadow-sm">
            <div className="flex items-center justify-between gap-4 pb-5 mb-6 border-b border-ink-line">
              <div>
                <p className="font-serif text-amber-dark text-xs font-bold tracking-[0.16em] uppercase mb-1">
                  Quick Estimate Form
                </p>
                <h2 className="text-xl sm:text-2xl font-bold text-ink-charcoal">
                  시공 정보 선택 후 오픈카톡 연결
                </h2>
              </div>
              <span className="shrink-0 px-3 py-1.5 rounded-full bg-[#FEE500] text-[#181600] text-xs font-extrabold">
                오픈카톡 전용
              </span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-ink-charcoal mb-2.5">1. 공간 유형</label>
                <div className="flex flex-wrap gap-2.5">
                  {SPACE_TYPES.map((type) => {
                    const active = spaceType === type;
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setSpaceType(type)}
                        className={`px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold border transition-all ${
                          active
                            ? 'border-amber-horang bg-amber-horang text-white shadow-sm'
                            : 'border-ink-line bg-cream-paper text-ink-slate hover:border-amber-horang'
                        }`}
                      >
                        {type}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-ink-charcoal mb-2.5">
                  2. 시공 희망 부위 <span className="text-xs font-normal text-ink-muted">(중복 선택 가능)</span>
                </label>
                <div className="flex flex-wrap gap-2.5">
                  {CONSTRUCTION_PARTS.map((part) => {
                    const active = parts.includes(part);
                    return (
                      <button
                        key={part}
                        type="button"
                        onClick={() => togglePart(part)}
                        className={`px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold border transition-all ${
                          active
                            ? 'border-amber-horang bg-amber-horang text-white shadow-sm'
                            : 'border-ink-line bg-cream-paper text-ink-slate hover:border-amber-horang'
                        }`}
                      >
                        {active && <Check className="w-3.5 h-3.5 inline mr-1 -mt-0.5" />}
                        {part}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label htmlFor="contact-area" className="block text-sm font-bold text-ink-charcoal mb-2">
                  3. 지역 및 평형대
                </label>
                <input
                  id="contact-area"
                  type="text"
                  required
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="예: 서울 송파구 34평 아파트 / 경기 분당 25평"
                  className="w-full px-4 py-3 rounded-xl border border-ink-line bg-cream-paper/60 text-sm focus:outline-none focus:bg-white focus:border-amber-horang"
                />
              </div>

              <div>
                <label htmlFor="contact-name" className="block text-sm font-bold text-ink-charcoal mb-2">
                  4. 성함 (또는 닉네임)
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="예: 김호랑"
                  className="w-full px-4 py-3 rounded-xl border border-ink-line bg-cream-paper/60 text-sm focus:outline-none focus:bg-white focus:border-amber-horang"
                />
              </div>

              <div>
                <label htmlFor="contact-memo" className="block text-sm font-bold text-ink-charcoal mb-2">
                  5. 희망 컬러 · 가구 상세 · 시공 희망일 <span className="text-xs font-normal text-ink-muted">(선택)</span>
                </label>
                <textarea
                  id="contact-memo"
                  rows={3}
                  value={memo}
                  onChange={(e) => setMemo(e.target.value)}
                  placeholder="예: 주방 상하부장 + 안방 붙박이장 가구 리폼 원합니다. KCC OW782 우드톤 관심 있어요!"
                  className="w-full px-4 py-3 rounded-xl border border-ink-line bg-cream-paper/60 text-sm focus:outline-none focus:bg-white focus:border-amber-horang resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 rounded-2xl bg-[#FEE500] hover:bg-[#F5DC00] disabled:opacity-60 text-[#181600] font-extrabold text-sm sm:text-base transition-all shadow-md hover:-translate-y-0.5 flex items-center justify-center gap-2 border border-[#E5CC00]"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>상담 시안 생성 중...</span>
                  </>
                ) : isMobile ? (
                  <>
                    <MessageCircle className="w-5 h-5 fill-current" />
                    <span>작성 내용 복사 &amp; 오픈카톡 바로 상담하기</span>
                    <ExternalLink className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    <QrCode className="w-5 h-5" />
                    <span>QR코드로 휴대폰 오픈카톡에 그대로 전송하기</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Right: Consultation Info & Self-Styling Shortcut */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-3xl p-6 sm:p-7 bg-ink-charcoal text-cream-ivory border-2 border-amber-horang/40 shadow-xl">
              <span className="inline-block px-3 py-1 rounded-full bg-[#FEE500] text-[#181600] text-xs font-extrabold mb-3">
                평균 5분 내 로켓응답
              </span>
              <h3 className="text-xl font-bold text-white mb-2">
                양식 없이 바로 오픈카톡으로 물어보셔도 됩니다!
              </h3>
              <p className="text-xs sm:text-sm text-cream-muzzle/90 leading-relaxed mb-5 break-keep">
                시공할 부위(주방, 방문, 샷시, 가구 등) 사진 2~3장만 찍어서 보내주시면
                가장 정확하고 합리적인 무료 견적을 안내해 드립니다.
              </p>
              <a
                href={SOCIAL_LINKS.kakao}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleDirectKakaoClick}
                className="w-full py-3.5 rounded-xl bg-[#FEE500] hover:bg-white text-[#181600] font-extrabold text-sm flex items-center justify-center gap-2 transition-colors"
              >
                {isMobile ? (
                  <>
                    <MessageCircle className="w-4 h-4 fill-current" />
                    <span>호랑필름 오픈카톡 바로 열기</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </>
                ) : (
                  <>
                    <QrCode className="w-4 h-4" />
                    <span>오픈카톡 QR코드 띄우기</span>
                  </>
                )}
              </a>
            </div>

            <div className="rounded-3xl p-6 bg-amber-soft border border-amber-horang/40">
              <div className="flex items-start gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-amber-horang text-white flex items-center justify-center shrink-0">
                  <Camera className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-ink-charcoal">
                    미리 필름을 입혀보고 문의하면 더 정확해요!
                  </h3>
                  <p className="text-xs text-ink-slate mt-1 leading-relaxed break-keep">
                    셀프 스타일링에서 내 공간 사진을 찍고 원하는 KCC 필름을 적용한 뒤,
                    PC에서는 QR코드로, 모바일에서는 바로 오픈카톡으로 전송하실 수 있습니다.
                  </p>
                </div>
              </div>
              <Link
                to="/styling"
                className="mt-2 w-full py-3 rounded-xl bg-white hover:bg-amber-horang text-ink-charcoal hover:text-white border border-amber-horang/50 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all"
              >
                <Sparkles className="w-4 h-4" />
                <span>셀프 스타일링 하러 가기 →</span>
              </Link>
            </div>

            <div className="rounded-3xl p-6 bg-white border border-ink-line space-y-4 text-sm">
              <h3 className="font-bold text-ink-charcoal pb-3 border-b border-ink-line">호랑필름 상담 안내</h3>
              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-amber-dark shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-ink-charcoal text-xs">상담 가능 시간</p>
                  <p className="text-xs text-ink-slate mt-0.5">{COMPANY_INFO.hours}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-amber-dark shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-ink-charcoal text-xs">출장 시공 지역</p>
                  <p className="text-xs text-ink-slate mt-0.5">{COMPANY_INFO.location}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-4 h-4 text-amber-dark shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-ink-charcoal text-xs">사후 관리 &amp; 서비스</p>
                  <p className="text-xs text-ink-slate mt-0.5">1년 빠른 책임 A/S · 실리콘 코킹 서비스 · 무료 견적</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CreditCard className="w-4 h-4 text-amber-dark shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-ink-charcoal text-xs">결제 및 증빙</p>
                  <p className="text-xs text-ink-slate mt-0.5">{COMPANY_INFO.paymentMethods}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
