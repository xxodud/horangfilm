import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Layers,
  MessageCircle,
  Share2,
  Sparkles,
} from 'lucide-react';
import { SOCIAL_LINKS } from '../data/brand';
import {
  buildConsultKakaoMessage,
  copyToClipboardSafe,
  StoredConsultRecord,
} from '../utils/consultHandoff';
import { TigerLogo } from '../components/TigerLogo';

interface SharePageProps {
  onToast: (msg: string) => void;
}

export const SharePage: React.FC<SharePageProps> = ({ onToast }) => {
  const { id } = useParams<{ id: string }>();
  const [record, setRecord] = useState<StoredConsultRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setError('올바르지 않은 시안 주소입니다.');
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    fetch(`/api/consult/${id}`)
      .then(async (res) => {
        if (!res.ok) {
          throw new Error('보관 기간(30일)이 만료되었거나 존재하지 않는 시안입니다.');
        }
        return (await res.json()) as StoredConsultRecord;
      })
      .then((data) => {
        if (!cancelled) {
          setRecord(data);
          setError(null);
        }
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';

  const kakaoMessage = record
    ? buildConsultKakaoMessage(
        {
          type: record.type,
          spaceType: record.spaceType,
          parts: record.parts,
          area: record.area,
          name: record.name,
          memo: record.memo,
          appliedFilms: record.appliedFilms,
        },
        currentUrl
      )
    : '';

  const handleOpenKakaoWithCopy = async () => {
    if (!record) return;
    await copyToClipboardSafe(kakaoMessage);
    onToast('상담 내용과 시안 링크가 복사되었습니다! 열리는 오픈카톡에 바로 붙여넣기 해주세요.');
    window.location.href = SOCIAL_LINKS.kakao;
  };

  const handleSaveImage = async () => {
    if (!record?.imagePath) return;
    try {
      const res = await fetch(record.imagePath);
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = `horang-styling-${record.id}.jpg`;
      a.click();
      URL.revokeObjectURL(blobUrl);
      onToast('스타일링 이미지를 저장했습니다!');
    } catch {
      window.open(record.imagePath, '_blank', 'noopener,noreferrer');
    }
  };

  const handleNativeShare = async () => {
    if (!record || !navigator.share) return;
    try {
      if (record.imagePath) {
        const res = await fetch(record.imagePath);
        const blob = await res.blob();
        const file = new File([blob], `horang-styling-${record.id}.jpg`, { type: blob.type || 'image/jpeg' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: '호랑필름 셀프 스타일링 시안',
            text: kakaoMessage,
            files: [file],
          });
          return;
        }
      }
      await navigator.share({
        title: '호랑필름 맞춤 견적 시안',
        text: kakaoMessage,
        url: currentUrl,
      });
    } catch {
      // user cancelled
    }
  };

  return (
    <div className="pt-16 sm:pt-20 min-h-screen bg-cream-paper">
      {/* Header Banner */}
      <section className="relative py-10 sm:py-14 hero-amber-bg text-white overflow-hidden border-b-2 border-white">
        <div className="absolute inset-0 hero-grid-bg pointer-events-none" />
        <div className="relative z-10 max-w-3xl mx-auto px-5 text-center">
          <div className="w-12 h-12 rounded-2xl bg-cream-ivory border border-white flex items-center justify-center mx-auto mb-3 shadow-md">
            <TigerLogo className="w-9 h-8" />
          </div>
          <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-cream-muzzle mb-1.5">
            HORANG FILM CONSULTATION CARD
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold drop-shadow-sm break-keep">
            호랑필름 맞춤 상담 시안
          </h1>
          <p className="text-xs sm:text-sm text-white/95 mt-2 break-keep">
            PC에서 작성하신 스타일링 시안과 문의 내용이 그대로 도착했습니다!
            <br className="hidden sm:inline" /> 아래 버튼을 눌러 호랑필름 오픈카톡으로 바로 전송해주세요.
          </p>
        </div>
      </section>

      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {loading ? (
          <div className="bg-white rounded-3xl p-12 border border-ink-line text-center">
            <div className="w-10 h-10 rounded-full border-4 border-amber-horang/30 border-t-amber-horang animate-spin mx-auto mb-4" />
            <p className="text-sm font-semibold text-ink-slate">시안 정보를 불러오고 있습니다...</p>
          </div>
        ) : error || !record ? (
          <div className="bg-white rounded-3xl p-10 border border-ink-line text-center space-y-4">
            <AlertCircle className="w-10 h-10 text-amber-dark mx-auto" />
            <h2 className="text-lg font-bold text-ink-charcoal">{error || '시안을 찾을 수 없습니다.'}</h2>
            <p className="text-xs sm:text-sm text-ink-slate break-keep">
              셀프 스타일링이나 상담문의 페이지에서 새로운 시안을 바로 만드실 수 있습니다.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                to="/styling"
                className="px-5 py-3 rounded-xl bg-amber-horang text-white font-bold text-sm"
              >
                셀프 스타일링 하러 가기
              </Link>
              <a
                href={SOCIAL_LINKS.kakao}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3 rounded-xl bg-[#FEE500] text-[#181600] font-extrabold text-sm"
              >
                오픈카톡 바로 열기
              </a>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Primary Mobile 1-Tap Action Card */}
            <div className="bg-white rounded-3xl p-5 sm:p-6 border-2 border-amber-horang shadow-lg space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-deep">
                <CheckCircle2 className="w-4 h-4 text-amber-horang" />
                <span>문의 내용 + 시안 링크가 준비되었습니다!</span>
              </div>

              <button
                type="button"
                onClick={handleOpenKakaoWithCopy}
                className="w-full py-4 px-5 rounded-2xl bg-[#FEE500] hover:bg-[#F5DC00] text-[#181600] font-extrabold text-sm sm:text-base shadow-md flex items-center justify-center gap-2 border border-[#E5CC00] transition-all"
              >
                <MessageCircle className="w-5 h-5 fill-current" />
                <span>내용·링크 복사 후 오픈카톡 바로 열기</span>
                <ExternalLink className="w-4 h-4" />
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {record.imagePath && (
                  <button
                    type="button"
                    onClick={handleSaveImage}
                    className="py-3 px-4 rounded-xl bg-cream-paper hover:bg-amber-soft border border-ink-line text-ink-charcoal font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all"
                  >
                    <Download className="w-4 h-4 text-amber-dark" />
                    <span>스타일링 이미지 휴대폰 저장</span>
                  </button>
                )}

                {typeof navigator !== 'undefined' && 'share' in navigator ? (
                  <button
                    type="button"
                    onClick={handleNativeShare}
                    className="py-3 px-4 rounded-xl bg-ink-charcoal hover:bg-amber-dark text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all"
                  >
                    <Share2 className="w-4 h-4 text-amber-horang" />
                    <span>사진+내용 바로 공유하기</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={async () => {
                      await copyToClipboardSafe(kakaoMessage);
                      onToast('상담 내용과 링크를 복사했습니다!');
                    }}
                    className="py-3 px-4 rounded-xl bg-ink-charcoal hover:bg-amber-dark text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all"
                  >
                    <Copy className="w-4 h-4 text-amber-horang" />
                    <span>상담 내용 + 링크 복사</span>
                  </button>
                )}
              </div>

              <p className="text-[11px] text-ink-muted text-center break-keep">
                오픈카톡 채팅창에 <strong>붙여넣기</strong>만 하시면 호랑필름이 스타일링 사진과 문의 내용을 바로 확인합니다!
              </p>
            </div>

            {/* Styled Photo Preview */}
            {record.imagePath && (
              <div className="bg-white rounded-3xl overflow-hidden border border-ink-line shadow-sm">
                <div className="px-5 py-3.5 border-b border-ink-line flex items-center justify-between">
                  <span className="text-xs font-bold text-ink-charcoal flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-dark" />
                    <span>셀프 스타일링 완성 이미지</span>
                  </span>
                  <button
                    type="button"
                    onClick={handleSaveImage}
                    className="text-xs font-bold text-amber-dark hover:text-ink-charcoal inline-flex items-center gap-1"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>저장</span>
                  </button>
                </div>
                <div className="bg-ink-charcoal p-2 sm:p-3">
                  <img
                    src={record.imagePath}
                    alt="고객 셀프 스타일링 시안"
                    className="w-full h-auto rounded-2xl object-contain max-h-[560px] mx-auto"
                  />
                </div>
              </div>
            )}

            {/* Applied Films & Inquiry Details */}
            <div className="bg-white rounded-3xl p-5 sm:p-7 border border-ink-line shadow-sm space-y-5">
              {record.appliedFilms && record.appliedFilms.length > 0 && (
                <div>
                  <h2 className="text-sm font-bold text-ink-charcoal mb-3 flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-amber-dark" />
                    <span>적용한 KCC 필름 품번</span>
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {record.appliedFilms.map((f, idx) => (
                      <div
                        key={`${f.code}-${idx}`}
                        className="p-3 rounded-xl bg-amber-soft/70 border border-amber-horang/30 flex items-center justify-between gap-2"
                      >
                        <div>
                          <span className="block text-[11px] font-semibold text-ink-slate">{f.label}</span>
                          <span className="font-serif font-extrabold text-sm text-ink-charcoal">{f.code}</span>
                          {f.nameKo && <span className="text-xs text-ink-slate ml-1.5">{f.nameKo}</span>}
                        </div>
                        {f.series && (
                          <span className="px-2 py-0.5 rounded-full bg-white text-[10px] font-bold text-amber-dark border border-ink-line shrink-0">
                            {f.series}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h2 className="text-sm font-bold text-ink-charcoal mb-3">문의 상세 정보</h2>
                <dl className="space-y-2.5 text-sm bg-cream-paper rounded-2xl p-4 border border-ink-line">
                  {record.spaceType && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-ink-muted shrink-0">공간 유형</dt>
                      <dd className="font-semibold text-ink-charcoal text-right">{record.spaceType}</dd>
                    </div>
                  )}
                  {record.parts.length > 0 && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-ink-muted shrink-0">시공 희망 부위</dt>
                      <dd className="font-semibold text-amber-dark text-right">{record.parts.join(', ')}</dd>
                    </div>
                  )}
                  {record.area && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-ink-muted shrink-0">지역 및 평형대</dt>
                      <dd className="font-semibold text-ink-charcoal text-right">{record.area}</dd>
                    </div>
                  )}
                  {record.name && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-ink-muted shrink-0">성함</dt>
                      <dd className="font-semibold text-ink-charcoal text-right">{record.name}</dd>
                    </div>
                  )}
                  {record.memo && (
                    <div className="pt-2 border-t border-ink-line">
                      <dt className="text-ink-muted text-xs mb-1">추가 요청사항</dt>
                      <dd className="text-ink-charcoal whitespace-pre-wrap leading-relaxed break-keep">
                        {record.memo}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
