export interface AppliedFilmPayload {
  label: string;
  code: string;
  nameKo?: string;
  series?: string;
}

export interface ConsultPayload {
  type: 'styling' | 'quote';
  spaceType?: string;
  parts: string[];
  area?: string;
  name?: string;
  memo?: string;
  appliedFilms?: AppliedFilmPayload[];
  imageDataUrl?: string | null;
}

export interface ConsultShareResult {
  id: string;
  sharePath: string;
  shareUrl: string;
  imagePath: string | null;
  imageUrl: string | null;
}

export interface StoredConsultRecord {
  id: string;
  type: 'styling' | 'quote';
  createdAt: string;
  spaceType?: string;
  parts: string[];
  area?: string;
  name?: string;
  memo?: string;
  appliedFilms?: AppliedFilmPayload[];
  hasImage: boolean;
  imagePath: string | null;
}

export function isMobileDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
}

// Convert PNG dataURL to compact high-quality JPEG (~150-300KB) for fast KV upload & mobile QR handoff
export async function compressImageDataUrl(dataUrl: string, maxWidth = 1200): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const scale = img.width > maxWidth ? maxWidth / img.width : 1;
      const w = Math.round(img.width * scale);
      const h = Math.round(img.height * scale);
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      ctx.fillStyle = '#18181B';
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      resolve(c.toDataURL('image/jpeg', 0.86));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

export async function createConsultShare(payload: ConsultPayload): Promise<ConsultShareResult | null> {
  try {
    let compressedImage: string | undefined;
    if (payload.imageDataUrl) {
      compressedImage = await compressImageDataUrl(payload.imageDataUrl);
    }

    const res = await fetch('/api/consult', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...payload,
        imageDataUrl: compressedImage,
      }),
    });

    if (!res.ok) return null;
    const data = (await res.json()) as {
      id: string;
      sharePath: string;
      imagePath: string | null;
    };

    const origin = window.location.origin;
    return {
      id: data.id,
      sharePath: data.sharePath,
      shareUrl: `${origin}${data.sharePath}`,
      imagePath: data.imagePath,
      imageUrl: data.imagePath ? `${origin}${data.imagePath}` : null,
    };
  } catch {
    return null;
  }
}

export function buildConsultKakaoMessage(payload: ConsultPayload, shareUrl?: string | null): string {
  const lines: string[] = [];

  if (payload.type === 'styling') {
    lines.push('[호랑필름 셀프 스타일링 오픈카톡 상담]');
  } else {
    lines.push('[호랑필름 오픈카톡 간편 견적 문의]');
  }

  if (payload.spaceType) lines.push(`• 공간 유형: ${payload.spaceType}`);
  if (payload.parts.length > 0) lines.push(`• 시공 희망 부위: ${payload.parts.join(', ')}`);
  if (payload.area?.trim()) lines.push(`• 지역 및 평형대: ${payload.area.trim()}`);
  if (payload.name?.trim()) lines.push(`• 성함: ${payload.name.trim()}`);

  if (payload.appliedFilms && payload.appliedFilms.length > 0) {
    lines.push('• 셀프 스타일링 적용 필름:');
    payload.appliedFilms.forEach((f) => {
      lines.push(`  - ${f.label}: ${f.code}${f.nameKo ? ` (${f.nameKo}${f.series ? ` / ${f.series}` : ''})` : ''}`);
    });
  }

  if (payload.memo?.trim()) {
    lines.push(`• 추가 요청사항: ${payload.memo.trim()}`);
  }

  if (shareUrl) {
    lines.push('');
    lines.push(`▶ 내 스타일링 시안 및 상세 내용 보기:`);
    lines.push(shareUrl);
  }

  lines.push('');
  lines.push('안녕하세요! 위 내용으로 호랑필름 무료 견적 상담 부탁드립니다.');

  return lines.join('\n');
}

export async function copyToClipboardSafe(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
