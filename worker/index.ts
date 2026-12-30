interface Env {
  ASSETS: Fetcher;
  CONSULT_KV: KVNamespace;
}

interface AppliedFilmInfo {
  label: string;
  code: string;
  nameKo?: string;
  series?: string;
}

interface ConsultRecord {
  id: string;
  type: 'styling' | 'quote';
  createdAt: string;
  spaceType?: string;
  parts: string[];
  area?: string;
  name?: string;
  memo?: string;
  appliedFilms?: AppliedFilmInfo[];
  hasImage: boolean;
  imageContentType?: string;
}

const TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days

function generateShortId(): string {
  const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789';
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  let id = '';
  for (let i = 0; i < bytes.length; i++) {
    id += alphabet[bytes[i] % alphabet.length];
  }
  return id;
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function decodeBase64DataUrl(dataUrl: string): { contentType: string; bytes: Uint8Array } | null {
  const match = dataUrl.match(/^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
  if (!match) return null;
  const contentType = match[1] === 'image/jpg' ? 'image/jpeg' : match[1];
  const binary = atob(match[2]);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return { contentType, bytes };
}

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const { pathname } = url;

    // 1. Create consultation handoff card (POST /api/consult)
    if (pathname === '/api/consult' && request.method === 'POST') {
      try {
        const body = (await request.json()) as {
          type?: 'styling' | 'quote';
          spaceType?: string;
          parts?: string[];
          area?: string;
          name?: string;
          memo?: string;
          appliedFilms?: AppliedFilmInfo[];
          imageDataUrl?: string;
        };

        const id = generateShortId();
        let hasImage = false;
        let imageContentType: string | undefined;

        if (body.imageDataUrl && typeof body.imageDataUrl === 'string') {
          const decoded = decodeBase64DataUrl(body.imageDataUrl);
          if (decoded && decoded.bytes.byteLength <= 4 * 1024 * 1024) {
            hasImage = true;
            imageContentType = decoded.contentType;
            await env.CONSULT_KV.put(`consult_img:${id}`, decoded.bytes, {
              expirationTtl: TTL_SECONDS,
              metadata: { contentType: decoded.contentType },
            });
          }
        }

        const record: ConsultRecord = {
          id,
          type: body.type === 'styling' ? 'styling' : 'quote',
          createdAt: new Date().toISOString(),
          spaceType: body.spaceType?.slice(0, 80),
          parts: Array.isArray(body.parts) ? body.parts.slice(0, 10) : [],
          area: body.area?.slice(0, 120),
          name: body.name?.slice(0, 80),
          memo: body.memo?.slice(0, 600),
          appliedFilms: Array.isArray(body.appliedFilms) ? body.appliedFilms.slice(0, 12) : [],
          hasImage,
          imageContentType,
        };

        await env.CONSULT_KV.put(`consult:${id}`, JSON.stringify(record), {
          expirationTtl: TTL_SECONDS,
        });

        return jsonResponse({
          id,
          sharePath: `/share/${id}`,
          imagePath: hasImage ? `/api/consult/${id}/image` : null,
          expiresDays: 30,
        });
      } catch {
        return jsonResponse({ error: '상담 시안 저장 중 오류가 발생했습니다.' }, 400);
      }
    }

    // 2. Fetch consultation metadata (GET /api/consult/:id)
    const metaMatch = pathname.match(/^\/api\/consult\/([a-z0-9]{6,16})$/);
    if (metaMatch && request.method === 'GET') {
      const id = metaMatch[1];
      const raw = await env.CONSULT_KV.get(`consult:${id}`);
      if (!raw) {
        return jsonResponse({ error: '보관 기간이 만료되었거나 존재하지 않는 시안입니다.' }, 404);
      }
      const record = JSON.parse(raw) as ConsultRecord;
      return jsonResponse({
        ...record,
        imagePath: record.hasImage ? `/api/consult/${id}/image` : null,
      });
    }

    // 3. Serve styled consultation image (GET /api/consult/:id/image)
    const imgMatch = pathname.match(/^\/api\/consult\/([a-z0-9]{6,16})\/image$/);
    if (imgMatch && request.method === 'GET') {
      const id = imgMatch[1];
      const { value, metadata } = await env.CONSULT_KV.getWithMetadata<{ contentType?: string }>(
        `consult_img:${id}`,
        'arrayBuffer'
      );
      if (!value) {
        return new Response('Image not found', { status: 404 });
      }
      return new Response(value, {
        status: 200,
        headers: {
          'Content-Type': metadata?.contentType || 'image/jpeg',
          'Cache-Control': 'public, max-age=86400',
        },
      });
    }

    // 4. Share / Handoff page with dynamic Open Graph meta tags for KakaoTalk preview (GET /share/:id)
    const shareMatch = pathname.match(/^\/share\/([a-z0-9]{6,16})$/);
    if (shareMatch && request.method === 'GET') {
      const id = shareMatch[1];
      const indexReq = new Request(new URL('/index.html', url.origin).toString(), {
        method: 'GET',
        headers: request.headers,
      });
      const indexRes = await env.ASSETS.fetch(indexReq);
      if (!indexRes.ok) return indexRes;

      const raw = await env.CONSULT_KV.get(`consult:${id}`);
      if (!raw) {
        return indexRes;
      }

      const record = JSON.parse(raw) as ConsultRecord;
      let html = await indexRes.text();

      const filmCodes = (record.appliedFilms || []).map((f) => f.code).filter(Boolean);
      const ogTitle =
        record.type === 'styling'
          ? `[호랑필름 셀프 스타일링 시안] ${filmCodes.length ? filmCodes.join(' · ') : '맞춤 시안'}`
          : `[호랑필름 간편 견적 문의] ${record.parts.join(', ') || '인테리어 필름 시공'}`;

      const descParts = [
        record.parts.length ? `시공부위: ${record.parts.join(', ')}` : null,
        record.area ? `지역/평형: ${record.area}` : null,
        record.memo ? `메모: ${record.memo}` : null,
      ].filter(Boolean);
      const ogDesc = descParts.join(' | ') || '호랑필름 인테리어 필름 맞춤 상담 시안입니다.';
      const ogImage = record.hasImage ? `${url.origin}/api/consult/${id}/image` : '';

      const injectedMeta = [
        `<meta property="og:title" content="${escapeHtmlAttr(ogTitle)}" />`,
        `<meta property="og:description" content="${escapeHtmlAttr(ogDesc)}" />`,
        ogImage ? `<meta property="og:image" content="${escapeHtmlAttr(ogImage)}" />` : '',
        `<meta property="og:url" content="${escapeHtmlAttr(url.href)}" />`,
      ]
        .filter(Boolean)
        .join('\n    ');

      // Replace existing static og:title/og:description or inject right before </head>
      html = html
        .replace(/<meta\s+property="og:title"[^>]*>/gi, '')
        .replace(/<meta\s+property="og:description"[^>]*>/gi, '')
        .replace('</head>', `    ${injectedMeta}\n  </head>`);

      return new Response(html, {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-cache',
        },
      });
    }

    // 5. All other requests -> Static SPA Assets
    return env.ASSETS.fetch(request);
  },
};
