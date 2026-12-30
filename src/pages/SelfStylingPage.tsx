import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Camera,
  Check,
  Copy,
  Download,
  Eraser,
  ExternalLink,
  ImagePlus,
  Layers,
  Loader2,
  MessageCircle,
  Paintbrush,
  Pentagon,
  Plus,
  QrCode,
  RefreshCw,
  RotateCw,
  Search,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Square,
  Trash2,
  Undo2,
  Wand2,
  X,
} from 'lucide-react';
import { FilmCategory, FilmItem, KCC_FILMS } from '../data/films';
import { SOCIAL_LINKS } from '../data/brand';
import {
  buildConsultKakaoMessage,
  ConsultPayload,
  copyToClipboardSafe,
  createConsultShare,
  isMobileDevice,
} from '../utils/consultHandoff';
import { KakaoQrModalData } from '../components/KakaoQrModal';

interface SelfStylingPageProps {
  onToast: (msg: string) => void;
  onOpenKakaoQr: (data: KakaoQrModalData) => void;
}

type ToolMode = 'magic' | 'polygon' | 'rect' | 'brush' | 'eraser';

interface Point {
  x: number; // normalized 0..1
  y: number; // normalized 0..1
}

interface BrushStroke {
  points: Point[];
  radius: number; // normalized relative to canvas width
}

interface MagicMaskData {
  width: number;
  height: number;
  data: Uint8Array; // 0 or 255 per pixel
}

interface StylingZone {
  id: string;
  label: string;
  filmCode: string;
  polygons: Point[][]; // one or more polygons/rects
  brushStrokes: BrushStroke[]; // additive brush strokes
  magicMasks: MagicMaskData[]; // smart click-to-wrap masks
  eraseStrokes: BrushStroke[]; // subtractive eraser strokes (e.g. door handles)
  scale: number; // 0.5..2.5
  rotation: number; // 0 or 90
  shading: number; // 0..0.75 (normalized relative 3D shading over 100% opaque film)
  opacity: number; // 0.85..1.0 (default 1.0 = 100% solid opaque wrap!)
}

interface SamplePreset {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  defaultZones: StylingZone[];
}

const SAMPLE_PRESETS: SamplePreset[] = [
  {
    id: 'kitchen',
    title: '샘플 1 · 주방 상하부장',
    subtitle: '상·하부장에 다른 필름을 조합해보세요',
    image: '/images/portfolio/case2/02.webp',
    defaultZones: [
      {
        id: 'zone-sample-1',
        label: '주방 상부장',
        filmCode: 'KS401',
        polygons: [
          [
            { x: 0.14, y: 0.14 },
            { x: 0.84, y: 0.14 },
            { x: 0.84, y: 0.39 },
            { x: 0.14, y: 0.39 },
          ],
        ],
        brushStrokes: [],
        magicMasks: [],
        eraseStrokes: [],
        scale: 1,
        rotation: 0,
        shading: 0.32,
        opacity: 1,
      },
      {
        id: 'zone-sample-2',
        label: '주방 하부장',
        filmCode: 'OW782',
        polygons: [
          [
            { x: 0.14, y: 0.56 },
            { x: 0.84, y: 0.56 },
            { x: 0.84, y: 0.88 },
            { x: 0.14, y: 0.88 },
          ],
        ],
        brushStrokes: [],
        magicMasks: [],
        eraseStrokes: [],
        scale: 1.1,
        rotation: 0,
        shading: 0.32,
        opacity: 1,
      },
    ],
  },
  {
    id: 'door',
    title: '샘플 2 · 방문 · 도어',
    subtitle: '방문·문틀에 우드·솔리드 톤을 입혀보세요',
    image: '/images/portfolio/case1/02.webp',
    defaultZones: [
      {
        id: 'zone-door-1',
        label: '도어 메인',
        filmCode: 'LW004',
        polygons: [
          [
            { x: 0.25, y: 0.1 },
            { x: 0.74, y: 0.1 },
            { x: 0.74, y: 0.9 },
            { x: 0.25, y: 0.9 },
          ],
        ],
        brushStrokes: [],
        magicMasks: [],
        eraseStrokes: [],
        scale: 1.0,
        rotation: 0,
        shading: 0.32,
        opacity: 1,
      },
    ],
  },
  {
    id: 'furniture',
    title: '샘플 3 · 가구 · 공간 전체',
    subtitle: '붙박이장·수납가구 톤 변경 미리보기',
    image: '/images/portfolio/case3/02.webp',
    defaultZones: [
      {
        id: 'zone-furn-1',
        label: '메인 가구면',
        filmCode: 'ST702',
        polygons: [
          [
            { x: 0.18, y: 0.18 },
            { x: 0.82, y: 0.18 },
            { x: 0.82, y: 0.82 },
            { x: 0.18, y: 0.82 },
          ],
        ],
        brushStrokes: [],
        magicMasks: [],
        eraseStrokes: [],
        scale: 1.0,
        rotation: 0,
        shading: 0.32,
        opacity: 1,
      },
    ],
  },
];

// High-definition procedural tile generator for hex-only films (Super Matt, Metal, Fabric, Leather)
function createProceduralTile(film: FilmItem): HTMLCanvasElement {
  const tile = document.createElement('canvas');
  tile.width = 256;
  tile.height = 256;
  const tctx = tile.getContext('2d');
  if (!tctx) return tile;

  tctx.fillStyle = film.hex;
  tctx.fillRect(0, 0, 256, 256);

  if (film.textureType === 'wood') {
    for (let y = 0; y < 256; y += 3) {
      tctx.fillStyle = y % 6 === 0 ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.03)';
      tctx.fillRect(0, y, 256, 1.5);
    }
    for (let i = 0; i < 20; i++) {
      tctx.strokeStyle = 'rgba(60, 40, 20, 0.09)';
      tctx.lineWidth = 1.5;
      tctx.beginPath();
      const x = (i * 15) % 256;
      tctx.moveTo(x, 0);
      tctx.bezierCurveTo(x + 9, 85, x - 9, 170, x, 256);
      tctx.stroke();
    }
  } else if (film.textureType === 'metal') {
    for (let y = 0; y < 256; y += 2) {
      tctx.fillStyle = y % 4 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)';
      tctx.fillRect(0, y, 256, 1);
    }
  } else if (film.textureType === 'fabric') {
    for (let i = 0; i < 256; i += 4) {
      tctx.fillStyle = 'rgba(0,0,0,0.04)';
      tctx.fillRect(i, 0, 1, 256);
      tctx.fillStyle = 'rgba(255,255,255,0.05)';
      tctx.fillRect(0, i, 256, 1);
    }
  } else if (film.textureType === 'leather' || film.textureType === 'stucco' || film.textureType === 'stone') {
    for (let i = 0; i < 950; i++) {
      const rx = (i * 73) % 256;
      const ry = (i * 137) % 256;
      tctx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.04)' : 'rgba(255,255,255,0.045)';
      tctx.fillRect(rx, ry, 3, 2);
    }
  } else {
    // Super-fine matte film surface texture
    for (let i = 0; i < 400; i++) {
      const rx = (i * 59) % 256;
      const ry = (i * 101) % 256;
      tctx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.014)' : 'rgba(255,255,255,0.018)';
      tctx.fillRect(rx, ry, 2, 2);
    }
  }

  return tile;
}

// Architectural edge-locked BFS flood fill for Smart Click-to-Wrap
// Uses Sobel edge barriers + perceptual color/chroma distance so doors never bleed into adjacent walls
function computeSmartMask(
  srcImage: HTMLImageElement,
  normX: number,
  normY: number,
  tolerance: number
): MagicMaskData {
  const maxDim = 480;
  const scale = Math.min(1, maxDim / Math.max(srcImage.naturalWidth, srcImage.naturalHeight));
  const w = Math.max(16, Math.round(srcImage.naturalWidth * scale));
  const h = Math.max(16, Math.round(srcImage.naturalHeight * scale));

  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const octx = off.getContext('2d', { willReadFrequently: true });
  const mask = new Uint8Array(w * h);
  if (!octx) return { width: w, height: h, data: mask };

  octx.drawImage(srcImage, 0, 0, w, h);
  const pixels = octx.getImageData(0, 0, w, h).data;
  const total = w * h;

  // 1. Light 3x3 smoothing to suppress camera ISO noise while preserving door frames & wall seams
  const smoothR = new Float32Array(total);
  const smoothG = new Float32Array(total);
  const smoothB = new Float32Array(total);
  for (let y = 0; y < h; y++) {
    const ym1 = y > 0 ? y - 1 : 0;
    const yp1 = y < h - 1 ? y + 1 : h - 1;
    for (let x = 0; x < w; x++) {
      const xm1 = x > 0 ? x - 1 : 0;
      const xp1 = x < w - 1 ? x + 1 : w - 1;
      const p = y * w + x;
      const c = p * 4;
      const l = (y * w + xm1) * 4;
      const r = (y * w + xp1) * 4;
      const t = (ym1 * w + x) * 4;
      const b = (yp1 * w + x) * 4;
      // 4-weighted center + 4 cardinal neighbors (sharp-edge preserving)
      smoothR[p] = (pixels[c] * 4 + pixels[l] + pixels[r] + pixels[t] + pixels[b]) / 8;
      smoothG[p] = (pixels[c + 1] * 4 + pixels[l + 1] + pixels[r + 1] + pixels[t + 1] + pixels[b + 1]) / 8;
      smoothB[p] = (pixels[c + 2] * 4 + pixels[l + 2] + pixels[r + 2] + pixels[t + 2] + pixels[b + 2]) / 8;
    }
  }

  // 2. Compute multi-channel Sobel edge magnitude map (catches door frames, moldings, shadow gaps)
  const edgeMag = new Float32Array(total);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const p = y * w + x;
      const tl = p - w - 1;
      const t = p - w;
      const tr = p - w + 1;
      const l = p - 1;
      const r = p + 1;
      const bl = p + w - 1;
      const b = p + w;
      const br = p + w + 1;

      const gxR = (-smoothR[tl] + smoothR[tr] - 2 * smoothR[l] + 2 * smoothR[r] - smoothR[bl] + smoothR[br]) * 0.25;
      const gyR = (-smoothR[tl] - 2 * smoothR[t] - smoothR[tr] + smoothR[bl] + 2 * smoothR[b] + smoothR[br]) * 0.25;

      const gxG = (-smoothG[tl] + smoothG[tr] - 2 * smoothG[l] + 2 * smoothG[r] - smoothG[bl] + smoothG[br]) * 0.25;
      const gyG = (-smoothG[tl] - 2 * smoothG[t] - smoothG[tr] + smoothG[bl] + 2 * smoothG[b] + smoothG[br]) * 0.25;

      const gxB = (-smoothB[tl] + smoothB[tr] - 2 * smoothB[l] + 2 * smoothB[r] - smoothB[bl] + smoothB[br]) * 0.25;
      const gyB = (-smoothB[tl] - 2 * smoothB[t] - smoothB[tr] + smoothB[bl] + 2 * smoothB[b] + smoothB[br]) * 0.25;

      const mR = Math.hypot(gxR, gyR);
      const mG = Math.hypot(gxG, gyG);
      const mB = Math.hypot(gxB, gyB);
      edgeMag[p] = Math.max(mR, mG, mB);
    }
  }

  // Edge barrier threshold scales strictly with tolerance (tight default prevents wall bleed!)
  const edgeCutoff = Math.max(8, Math.min(34, 7 + tolerance * 0.42));
  const rawBarrier = new Uint8Array(total);
  for (let i = 0; i < total; i++) {
    if (edgeMag[i] >= edgeCutoff) rawBarrier[i] = 1;
  }

  // Seal 1-pixel diagonal/pinhole leaks along door frame seams
  const barrier = new Uint8Array(rawBarrier);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const p = y * w + x;
      if (rawBarrier[p]) continue;
      if (
        (rawBarrier[p - 1] && rawBarrier[p + 1]) ||
        (rawBarrier[p - w] && rawBarrier[p + w]) ||
        (rawBarrier[p - w - 1] && rawBarrier[p + w + 1]) ||
        (rawBarrier[p - w + 1] && rawBarrier[p + w - 1])
      ) {
        barrier[p] = 1;
      }
    }
  }

  const sx = Math.min(w - 1, Math.max(0, Math.round(normX * (w - 1))));
  const sy = Math.min(h - 1, Math.max(0, Math.round(normY * (h - 1))));

  // Clear barrier right at click center so user click always starts cleanly
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const nx = Math.min(w - 1, Math.max(0, sx + dx));
      const ny = Math.min(h - 1, Math.max(0, sy + dy));
      barrier[ny * w + nx] = 0;
    }
  }

  // Average 3x3 seed patch
  let sr = 0;
  let sg = 0;
  let sb = 0;
  let sc = 0;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const nx = Math.min(w - 1, Math.max(0, sx + dx));
      const ny = Math.min(h - 1, Math.max(0, sy + dy));
      const p = ny * w + nx;
      sr += smoothR[p];
      sg += smoothG[p];
      sb += smoothB[p];
      sc++;
    }
  }
  sr /= sc;
  sg /= sc;
  sb /= sc;

  // Perceptual luminance + chroma distance (separates warm door from cool wall even at equal brightness)
  const colorDist = (r1: number, g1: number, b1: number, r2: number, g2: number, b2: number) => {
    const dr = r1 - r2;
    const dg = g1 - g2;
    const db = b1 - b2;
    const lumaDiff = Math.sqrt(0.3 * dr * dr + 0.59 * dg * dg + 0.11 * db * db);
    const chromaDiff =
      (Math.abs(r1 - g1 - (r2 - g2)) + Math.abs(g1 - b1 - (g2 - b2))) * 0.28;
    return lumaDiff + chromaDiff;
  };

  const maxSeedDist = tolerance;
  const maxStepDist = Math.max(4.5, tolerance * 0.38);

  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const startPos = sy * w + sx;
  visited[startPos] = 1;
  mask[startPos] = 255;
  queue[tail++] = startPos;

  while (head < tail) {
    const pos = queue[head++];
    const cx = pos % w;
    const cy = (pos - cx) / w;
    const cr = smoothR[pos];
    const cg = smoothG[pos];
    const cb = smoothB[pos];

    const neighbors = [
      cx > 0 ? pos - 1 : -1,
      cx < w - 1 ? pos + 1 : -1,
      cy > 0 ? pos - w : -1,
      cy < h - 1 ? pos + w : -1,
    ];

    for (let i = 0; i < 4; i++) {
      const npos = neighbors[i];
      if (npos < 0 || visited[npos] || barrier[npos]) continue;

      const nr = smoothR[npos];
      const ng = smoothG[npos];
      const nb = smoothB[npos];

      if (
        colorDist(nr, ng, nb, sr, sg, sb) <= maxSeedDist &&
        colorDist(nr, ng, nb, cr, cg, cb) <= maxStepDist
      ) {
        visited[npos] = 1;
        mask[npos] = 255;
        queue[tail++] = npos;
      }
    }
  }

  // Fill tiny interior specks (wood grain / reflection dots) without crossing outside borders
  const closed = new Uint8Array(mask);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const p = y * w + x;
      if (mask[p] === 0) {
        let count = 0;
        if (mask[p - 1]) count++;
        if (mask[p + 1]) count++;
        if (mask[p - w]) count++;
        if (mask[p + w]) count++;
        if (count >= 3) closed[p] = 255;
      }
    }
  }

  // Gentle 1px snap right up to the inner side of the door seam (only if color still matches closely)
  const snapped = new Uint8Array(closed);
  const snapDist = maxSeedDist * 1.15;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const p = y * w + x;
      if (closed[p] === 0) {
        if (
          (closed[p - 1] || closed[p + 1] || closed[p - w] || closed[p + w]) &&
          colorDist(smoothR[p], smoothG[p], smoothB[p], sr, sg, sb) <= snapDist
        ) {
          snapped[p] = 255;
        }
      }
    }
  }

  return { width: w, height: h, data: snapped };
}

export const SelfStylingPage: React.FC<SelfStylingPageProps> = ({ onToast, onOpenKakaoQr }) => {
  const [searchParams] = useSearchParams();
  const initialFilmCode = searchParams.get('film');

  // Swatch browser state
  const [category, setCategory] = useState<'all' | FilmCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilmCode, setActiveFilmCode] = useState<string>(() => {
    if (initialFilmCode && KCC_FILMS.some((f) => f.code === initialFilmCode)) {
      return initialFilmCode;
    }
    return 'OW782';
  });

  // Image & Canvas state
  const [sourceImageUrl, setSourceImageUrl] = useState<string>(SAMPLE_PRESETS[0].image);
  const [sourceLabel, setSourceLabel] = useState<string>(SAMPLE_PRESETS[0].title);
  const [loadedImage, setLoadedImage] = useState<HTMLImageElement | null>(null);
  const [canvasDims, setCanvasDims] = useState({ width: 1200, height: 840 });
  const baseLumaRef = useRef<Uint8Array | null>(null);

  // Zones & Tools
  const [zones, setZones] = useState<StylingZone[]>(() => {
    if (initialFilmCode && KCC_FILMS.some((f) => f.code === initialFilmCode)) {
      return SAMPLE_PRESETS[0].defaultZones.map((z, idx) =>
        idx === 1 ? { ...z, filmCode: initialFilmCode } : z
      );
    }
    return SAMPLE_PRESETS[0].defaultZones;
  });
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(SAMPLE_PRESETS[0].defaultZones[1].id);
  const [toolMode, setToolMode] = useState<ToolMode>('magic');
  const [magicTolerance, setMagicTolerance] = useState<number>(18);
  const lastMagicSeedRef = useRef<{ zoneId: string; maskIndex: number; x: number; y: number } | null>(null);
  const [draftPolygon, setDraftPolygon] = useState<Point[]>([]);
  const [rectStart, setRectStart] = useState<Point | null>(null);
  const [rectCurrent, setRectCurrent] = useState<Point | null>(null);
  const [brushSize, setBrushSize] = useState<number>(28);
  const [isDrawingStroke, setIsDrawingStroke] = useState(false);
  const [draggingHandle, setDraggingHandle] = useState<{
    zoneId: string;
    polyIndex: number;
    pointIndex: number;
  } | null>(null);

  // Before/After Compare
  const [compareMode, setCompareMode] = useState(false);
  const [splitPct, setSplitPct] = useState(50);

  // Live Camera Modal
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraFacing, setCameraFacing] = useState<'environment' | 'user'>('environment');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // KakaoTalk Consultation Modal
  const [kakaoModalOpen, setKakaoModalOpen] = useState(false);
  const [exportPreviewUrl, setExportPreviewUrl] = useState<string | null>(null);
  const [consultArea, setConsultArea] = useState('');
  const [consultPart, setConsultPart] = useState('주방 · 싱크대');
  const [consultMemo, setConsultMemo] = useState('');
  const [sendingConsult, setSendingConsult] = useState(false);

  // Refs & caches
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const nativeCameraInputRef = useRef<HTMLInputElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const swatchImageCache = useRef<Map<string, HTMLImageElement | HTMLCanvasElement>>(new Map());
  const [swatchLoadTick, setSwatchLoadTick] = useState(0);

  const selectedZone = useMemo(
    () => zones.find((z) => z.id === selectedZoneId) ?? null,
    [zones, selectedZoneId]
  );

  const filteredFilms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return KCC_FILMS.filter((f) => {
      if (category !== 'all' && f.category !== category) return false;
      if (
        q &&
        !f.code.toLowerCase().includes(q) &&
        !f.nameKo.toLowerCase().includes(q) &&
        !f.series.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [category, searchQuery]);

  // Load main photo & precompute luminance buffer ONCE for ultra-fast opaque normalized shading
  useEffect(() => {
    lastMagicSeedRef.current = null;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const maxW = 1120;
      const scale = img.naturalWidth > maxW ? maxW / img.naturalWidth : 1;
      const w = Math.round(img.naturalWidth * scale);
      const h = Math.round(img.naturalHeight * scale);

      const off = document.createElement('canvas');
      off.width = w;
      off.height = h;
      const octx = off.getContext('2d', { willReadFrequently: true });
      if (octx) {
        octx.drawImage(img, 0, 0, w, h);
        const px = octx.getImageData(0, 0, w, h).data;
        const luma = new Uint8Array(w * h);
        for (let i = 0, p = 0; i < luma.length; i++, p += 4) {
          luma[i] = Math.round(0.299 * px[p] + 0.587 * px[p + 1] + 0.114 * px[p + 2]);
        }
        baseLumaRef.current = luma;
      }

      setCanvasDims({ width: w, height: h });
      setLoadedImage(img);
    };
    img.src = sourceImageUrl;
  }, [sourceImageUrl]);

  // Preload swatch textures
  const ensureSwatchLoaded = useCallback((filmCode: string) => {
    if (swatchImageCache.current.has(filmCode)) return;
    const film = KCC_FILMS.find((f) => f.code === filmCode);
    if (!film) return;

    if (film.swatchUrl) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        swatchImageCache.current.set(filmCode, img);
        setSwatchLoadTick((t) => t + 1);
      };
      img.onerror = () => {
        swatchImageCache.current.set(filmCode, createProceduralTile(film));
        setSwatchLoadTick((t) => t + 1);
      };
      img.src = film.swatchUrl;
    } else {
      swatchImageCache.current.set(filmCode, createProceduralTile(film));
      setSwatchLoadTick((t) => t + 1);
    }
  }, []);

  useEffect(() => {
    zones.forEach((z) => ensureSwatchLoaded(z.filmCode));
    ensureSwatchLoaded(activeFilmCode);
  }, [zones, activeFilmCode, ensureSwatchLoaded]);

  // Render Composite Canvas: 100% OPAQUE TRUE FILM WRAP + RELATIVE 3D LIGHTING NORMALIZATION
  const renderComposite = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number, showGuides: boolean) => {
      ctx.clearRect(0, 0, width, height);

      if (!loadedImage) {
        ctx.fillStyle = '#EAE3D2';
        ctx.fillRect(0, 0, width, height);
        return;
      }

      // 1. Draw base customer photo
      ctx.drawImage(loadedImage, 0, 0, width, height);

      // 2. Render all wrapped film zones onto styledCanvas
      const styledCanvas = document.createElement('canvas');
      styledCanvas.width = width;
      styledCanvas.height = height;
      const sctx = styledCanvas.getContext('2d');
      if (!sctx) return;
      sctx.drawImage(loadedImage, 0, 0, width, height);

      const baseLuma = baseLumaRef.current;

      zones.forEach((zone) => {
        const film = KCC_FILMS.find((f) => f.code === zone.filmCode);
        if (!film) return;
        const hasGeometry =
          zone.polygons.some((p) => p.length >= 3) ||
          zone.brushStrokes.length > 0 ||
          zone.magicMasks.length > 0;
        if (!hasGeometry) return;

        // Step A: Build unified alpha mask for this zone
        const maskCanvas = document.createElement('canvas');
        maskCanvas.width = width;
        maskCanvas.height = height;
        const mctx = maskCanvas.getContext('2d');
        if (!mctx) return;

        mctx.fillStyle = '#FFFFFF';
        mctx.strokeStyle = '#FFFFFF';

        // 1) Polygons / Rects
        zone.polygons.forEach((poly) => {
          if (poly.length < 3) return;
          mctx.beginPath();
          poly.forEach((pt, idx) => {
            const px = pt.x * width;
            const py = pt.y * height;
            if (idx === 0) mctx.moveTo(px, py);
            else mctx.lineTo(px, py);
          });
          mctx.closePath();
          mctx.fill();
        });

        // 2) Smart Click-to-Wrap masks (upscaled smoothly with subtle edge anti-aliasing)
        zone.magicMasks.forEach((mm) => {
          const tmp = document.createElement('canvas');
          tmp.width = mm.width;
          tmp.height = mm.height;
          const tctx = tmp.getContext('2d');
          if (!tctx) return;
          const imgData = tctx.createImageData(mm.width, mm.height);
          for (let i = 0, p = 0; i < mm.data.length; i++, p += 4) {
            const v = mm.data[i];
            imgData.data[p] = 255;
            imgData.data[p + 1] = 255;
            imgData.data[p + 2] = 255;
            imgData.data[p + 3] = v;
          }
          tctx.putImageData(imgData, 0, 0);
          mctx.save();
          mctx.imageSmoothingEnabled = true;
          mctx.imageSmoothingQuality = 'high';
          mctx.filter = 'blur(0.8px)';
          mctx.drawImage(tmp, 0, 0, width, height);
          mctx.restore();
        });

        // 3) Additive Brush Strokes
        mctx.lineCap = 'round';
        mctx.lineJoin = 'round';
        zone.brushStrokes.forEach((stroke) => {
          if (stroke.points.length === 0) return;
          mctx.lineWidth = stroke.radius * width * 2;
          mctx.beginPath();
          stroke.points.forEach((pt, idx) => {
            const px = pt.x * width;
            const py = pt.y * height;
            if (idx === 0) mctx.moveTo(px, py);
            else mctx.lineTo(px, py);
          });
          if (stroke.points.length === 1) {
            const p0 = stroke.points[0];
            mctx.arc(p0.x * width, p0.y * height, stroke.radius * width, 0, Math.PI * 2);
            mctx.fill();
          } else {
            mctx.stroke();
          }
        });

        // 4) Subtractive Eraser Strokes (cut out handles, hinges, edges)
        if (zone.eraseStrokes.length > 0) {
          mctx.save();
          mctx.globalCompositeOperation = 'destination-out';
          mctx.lineCap = 'round';
          mctx.lineJoin = 'round';
          zone.eraseStrokes.forEach((stroke) => {
            if (stroke.points.length === 0) return;
            mctx.lineWidth = stroke.radius * width * 2;
            mctx.beginPath();
            stroke.points.forEach((pt, idx) => {
              const px = pt.x * width;
              const py = pt.y * height;
              if (idx === 0) mctx.moveTo(px, py);
              else mctx.lineTo(px, py);
            });
            if (stroke.points.length === 1) {
              const p0 = stroke.points[0];
              mctx.arc(p0.x * width, p0.y * height, stroke.radius * width, 0, Math.PI * 2);
              mctx.fill();
            } else {
              mctx.stroke();
            }
          });
          mctx.restore();
        }

        // Step B: Fill the mask with 100% OPAQUE KCC film color & texture
        const layerCanvas = document.createElement('canvas');
        layerCanvas.width = width;
        layerCanvas.height = height;
        const lctx = layerCanvas.getContext('2d', { willReadFrequently: true });
        if (!lctx) return;

        lctx.drawImage(maskCanvas, 0, 0);
        lctx.globalCompositeOperation = 'source-in';

        const swatch = swatchImageCache.current.get(film.code);
        if (swatch) {
          const pattern = lctx.createPattern(swatch, 'repeat');
          if (pattern) {
            const matrix = new DOMMatrix();
            const baseTileScale = (width / 1120) * 0.78 * zone.scale;
            matrix.scaleSelf(baseTileScale, baseTileScale);
            if (zone.rotation !== 0) {
              matrix.rotateSelf(zone.rotation);
            }
            pattern.setTransform(matrix);
            lctx.fillStyle = pattern;
            lctx.fillRect(0, 0, width, height);
          } else {
            lctx.fillStyle = film.hex;
            lctx.fillRect(0, 0, width, height);
          }
        } else {
          lctx.fillStyle = film.hex;
          lctx.fillRect(0, 0, width, height);
        }

        // Step C: Apply RELATIVE normalized 3D lighting only (never darkens light films on dark wood!)
        if (zone.shading > 0.01 && baseLuma && baseLuma.length === width * height) {
          const imgData = lctx.getImageData(0, 0, width, height);
          const data = imgData.data;

          // Compute average original luminance inside this zone
          let sumLuma = 0;
          let count = 0;
          for (let i = 0, p = 3; i < baseLuma.length; i++, p += 4) {
            if (data[p] > 128) {
              sumLuma += baseLuma[i];
              count++;
            }
          }

          if (count > 0) {
            const meanLuma = sumLuma / count;
            const gain = zone.shading * 1.35;

            for (let i = 0, p = 0; i < baseLuma.length; i++, p += 4) {
              if (data[p + 3] === 0) continue;
              // Relative lighting offset centered at 0 -> true KCC film color stays 100% accurate!
              const delta = (baseLuma[i] - meanLuma) / 255;
              const factor = Math.min(1.18, Math.max(0.72, 1 + delta * gain));
              data[p] = Math.min(255, Math.max(0, Math.round(data[p] * factor)));
              data[p + 1] = Math.min(255, Math.max(0, Math.round(data[p + 1] * factor)));
              data[p + 2] = Math.min(255, Math.max(0, Math.round(data[p + 2] * factor)));
            }
            lctx.putImageData(imgData, 0, 0);
          }
        }

        // Step D: Composite completely opaque film onto styledCanvas (100% coverage!)
        sctx.save();
        sctx.globalAlpha = zone.opacity;
        sctx.drawImage(layerCanvas, 0, 0);
        sctx.restore();
      });

      // 3. Draw final output (full or split before/after)
      if (compareMode && showGuides) {
        const splitX = Math.round((splitPct / 100) * width);
        ctx.save();
        ctx.beginPath();
        ctx.rect(splitX, 0, width - splitX, height);
        ctx.clip();
        ctx.drawImage(styledCanvas, 0, 0);
        ctx.restore();

        ctx.save();
        ctx.strokeStyle = '#FFFDF8';
        ctx.lineWidth = Math.max(3, width * 0.003);
        ctx.beginPath();
        ctx.moveTo(splitX, 0);
        ctx.lineTo(splitX, height);
        ctx.stroke();

        const fontSize = Math.max(14, Math.round(width * 0.015));
        ctx.font = `700 ${fontSize}px "Noto Sans KR", sans-serif`;
        ctx.fillStyle = 'rgba(24, 24, 27, 0.85)';
        ctx.fillRect(16, 16, fontSize * 4.4, fontSize * 2);
        ctx.fillStyle = '#FFFDF8';
        ctx.fillText('시공 전', 28, 16 + fontSize * 1.35);

        ctx.fillStyle = 'rgba(220, 153, 59, 0.96)';
        ctx.fillRect(width - fontSize * 4.8 - 16, 16, fontSize * 4.8, fontSize * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText('시공 후', width - fontSize * 4.8 - 4, 16 + fontSize * 1.35);
        ctx.restore();
      } else {
        ctx.drawImage(styledCanvas, 0, 0);
      }

      if (!showGuides) return;

      // 4. Draw polygon editing handles ONLY for selected zone when in polygon/rect mode
      zones.forEach((zone) => {
        const isSelected = zone.id === selectedZoneId;
        if (!isSelected) return;
        zone.polygons.forEach((poly) => {
          if (poly.length < 3) return;
          ctx.save();
          ctx.beginPath();
          poly.forEach((pt, idx) => {
            const px = pt.x * width;
            const py = pt.y * height;
            if (idx === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          });
          ctx.closePath();
          ctx.strokeStyle = 'rgba(220, 153, 59, 0.9)';
          ctx.lineWidth = Math.max(2.5, width * 0.0025);
          ctx.setLineDash([7, 5]);
          ctx.stroke();

          if (toolMode === 'polygon' || toolMode === 'rect') {
            const r = Math.max(7, width * 0.008);
            poly.forEach((pt) => {
              ctx.beginPath();
              ctx.arc(pt.x * width, pt.y * height, r, 0, Math.PI * 2);
              ctx.fillStyle = '#FFFDF8';
              ctx.fill();
              ctx.lineWidth = 2.5;
              ctx.strokeStyle = '#DC993B';
              ctx.setLineDash([]);
              ctx.stroke();
            });
          }
          ctx.restore();
        });
      });

      // 5. Draft polygon
      if (draftPolygon.length > 0) {
        ctx.save();
        ctx.beginPath();
        draftPolygon.forEach((pt, idx) => {
          const px = pt.x * width;
          const py = pt.y * height;
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.strokeStyle = '#DC993B';
        ctx.lineWidth = Math.max(3, width * 0.003);
        ctx.stroke();

        const r = Math.max(8, width * 0.009);
        draftPolygon.forEach((pt, idx) => {
          ctx.beginPath();
          ctx.arc(pt.x * width, pt.y * height, r, 0, Math.PI * 2);
          ctx.fillStyle = idx === 0 ? '#DC993B' : '#FFFDF8';
          ctx.fill();
          ctx.lineWidth = 2.5;
          ctx.strokeStyle = '#18181B';
          ctx.stroke();
        });
        ctx.restore();
      }

      // 6. Draft rectangle
      if (rectStart && rectCurrent) {
        ctx.save();
        const x = Math.min(rectStart.x, rectCurrent.x) * width;
        const y = Math.min(rectStart.y, rectCurrent.y) * height;
        const w = Math.abs(rectCurrent.x - rectStart.x) * width;
        const h = Math.abs(rectCurrent.y - rectStart.y) * height;
        ctx.fillStyle = 'rgba(220, 153, 59, 0.22)';
        ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = '#DC993B';
        ctx.lineWidth = Math.max(3, width * 0.003);
        ctx.setLineDash([8, 5]);
        ctx.strokeRect(x, y, w, h);
        ctx.restore();
      }
    },
    [
      loadedImage,
      zones,
      selectedZoneId,
      toolMode,
      draftPolygon,
      rectStart,
      rectCurrent,
      compareMode,
      splitPct,
      swatchLoadTick,
    ]
  );

  // Trigger redraw
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    renderComposite(ctx, canvasDims.width, canvasDims.height, true);
  }, [renderComposite, canvasDims]);

  const getNormalizedPoint = (e: React.PointerEvent<HTMLCanvasElement>): Point => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)),
      y: Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)),
    };
  };

  const isPointInPolygon = (pt: Point, poly: Point[]) => {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i].x;
      const yi = poly[i].y;
      const xj = poly[j].x;
      const yj = poly[j].y;
      const intersect = yi > pt.y !== yj > pt.y && pt.x < ((xj - xi) * (pt.y - yi)) / (yj - yi + 1e-7) + xi;
      if (intersect) inside = !inside;
    }
    return inside;
  };

  const createEmptyZone = (label: string, filmCode: string): StylingZone => ({
    id: `zone-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    label,
    filmCode,
    polygons: [],
    brushStrokes: [],
    magicMasks: [],
    eraseStrokes: [],
    scale: 1,
    rotation: 0,
    shading: 0.32,
    opacity: 1,
  });

  const commitDraftPolygon = useCallback(
    (pointsToCommit: Point[]) => {
      if (pointsToCommit.length < 3) {
        onToast('영역을 만들려면 최소 3개 이상의 꼭짓점을 찍어주세요.');
        return;
      }
      const newZone = createEmptyZone(`시공 영역 ${zones.length + 1}`, activeFilmCode);
      newZone.polygons = [pointsToCommit];
      setZones((prev) => [...prev, newZone]);
      setSelectedZoneId(newZone.id);
      setDraftPolygon([]);
      onToast(`${newZone.label}에 ${activeFilmCode} 필름이 완전히 입혀졌습니다!`);
    },
    [zones.length, activeFilmCode, onToast]
  );

  // Canvas Pointer Handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (compareMode) return;
    const pt = getNormalizedPoint(e);
    e.currentTarget.setPointerCapture(e.pointerId);

    // 1. Grab draggable corner handle of selected zone if in polygon/rect mode
    if (selectedZone && (toolMode === 'polygon' || toolMode === 'rect') && draftPolygon.length === 0) {
      const hitRadius = 0.032;
      for (let pi = 0; pi < selectedZone.polygons.length; pi++) {
        const handleIdx = selectedZone.polygons[pi].findIndex(
          (p) => Math.hypot(p.x - pt.x, p.y - pt.y) < hitRadius
        );
        if (handleIdx !== -1) {
          setDraggingHandle({ zoneId: selectedZone.id, polyIndex: pi, pointIndex: handleIdx });
          return;
        }
      }
    }

    // 2. Smart One-Click Surface Wrap (Architectural Edge-Locked Magic Wand)
    if (toolMode === 'magic') {
      if (!loadedImage) return;
      const magicMask = computeSmartMask(loadedImage, pt.x, pt.y, magicTolerance);
      if (selectedZone) {
        const nextIndex = selectedZone.magicMasks.length;
        setZones((prev) =>
          prev.map((z) =>
            z.id === selectedZone.id ? { ...z, magicMasks: [...z.magicMasks, magicMask] } : z
          )
        );
        lastMagicSeedRef.current = { zoneId: selectedZone.id, maskIndex: nextIndex, x: pt.x, y: pt.y };
        onToast(`[${selectedZone.label}]에 경계선을 맞춰 필름을 입혔습니다! 위 인식 범위 슬라이더로 실시간 미세 조정 가능합니다.`);
      } else {
        const newZone = createEmptyZone(`시공 영역 ${zones.length + 1}`, activeFilmCode);
        newZone.magicMasks = [magicMask];
        setZones((prev) => [...prev, newZone]);
        setSelectedZoneId(newZone.id);
        lastMagicSeedRef.current = { zoneId: newZone.id, maskIndex: 0, x: pt.x, y: pt.y };
        onToast(`클릭한 면의 경계선을 인식해 ${activeFilmCode} 필름을 입혔습니다! 범위가 넓거나 좁으면 위 슬라이더를 움직여 보세요.`);
      }
      return;
    }

    // 3. Polygon Corner Click
    if (toolMode === 'polygon') {
      if (draftPolygon.length >= 3) {
        const first = draftPolygon[0];
        if (Math.hypot(first.x - pt.x, first.y - pt.y) < 0.035) {
          commitDraftPolygon(draftPolygon);
          return;
        }
      }
      setDraftPolygon((prev) => [...prev, pt]);
      return;
    }

    // 4. Rectangle Drag
    if (toolMode === 'rect') {
      setRectStart(pt);
      setRectCurrent(pt);
      return;
    }

    // 5. Brush (Add) or Eraser (Cut out handles/edges)
    if (toolMode === 'brush' || toolMode === 'eraser') {
      const radiusNorm = brushSize / 1000;
      if (toolMode === 'eraser') {
        if (!selectedZone) {
          onToast('지울 영역을 오른쪽 목록에서 먼저 선택해 주세요.');
          return;
        }
        setIsDrawingStroke(true);
        setZones((prev) =>
          prev.map((z) =>
            z.id === selectedZone.id
              ? { ...z, eraseStrokes: [...z.eraseStrokes, { points: [pt], radius: radiusNorm }] }
              : z
          )
        );
      } else {
        setIsDrawingStroke(true);
        if (selectedZone) {
          setZones((prev) =>
            prev.map((z) =>
              z.id === selectedZone.id
                ? { ...z, brushStrokes: [...z.brushStrokes, { points: [pt], radius: radiusNorm }] }
                : z
            )
          );
        } else {
          const newZone = createEmptyZone(`시공 영역 ${zones.length + 1}`, activeFilmCode);
          newZone.brushStrokes = [{ points: [pt], radius: radiusNorm }];
          setZones((prev) => [...prev, newZone]);
          setSelectedZoneId(newZone.id);
        }
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (compareMode) return;
    const pt = getNormalizedPoint(e);

    if (draggingHandle) {
      setZones((prev) =>
        prev.map((z) => {
          if (z.id !== draggingHandle.zoneId) return z;
          const nextPolys = z.polygons.map((poly, pi) =>
            pi === draggingHandle.polyIndex
              ? poly.map((p, idx) => (idx === draggingHandle.pointIndex ? pt : p))
              : poly
          );
          return { ...z, polygons: nextPolys };
        })
      );
      return;
    }

    if (toolMode === 'rect' && rectStart) {
      setRectCurrent(pt);
      return;
    }

    if (isDrawingStroke && selectedZoneId) {
      if (toolMode === 'brush') {
        setZones((prev) =>
          prev.map((z) => {
            if (z.id !== selectedZoneId || z.brushStrokes.length === 0) return z;
            const next = [...z.brushStrokes];
            const last = next[next.length - 1];
            next[next.length - 1] = { ...last, points: [...last.points, pt] };
            return { ...z, brushStrokes: next };
          })
        );
      } else if (toolMode === 'eraser') {
        setZones((prev) =>
          prev.map((z) => {
            if (z.id !== selectedZoneId || z.eraseStrokes.length === 0) return z;
            const next = [...z.eraseStrokes];
            const last = next[next.length - 1];
            next[next.length - 1] = { ...last, points: [...last.points, pt] };
            return { ...z, eraseStrokes: next };
          })
        );
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (draggingHandle) {
      setDraggingHandle(null);
      return;
    }

    if (toolMode === 'rect' && rectStart && rectCurrent) {
      const dx = Math.abs(rectCurrent.x - rectStart.x);
      const dy = Math.abs(rectCurrent.y - rectStart.y);
      if (dx > 0.025 && dy > 0.025) {
        const minX = Math.min(rectStart.x, rectCurrent.x);
        const maxX = Math.max(rectStart.x, rectCurrent.x);
        const minY = Math.min(rectStart.y, rectCurrent.y);
        const maxY = Math.max(rectStart.y, rectCurrent.y);
        commitDraftPolygon([
          { x: minX, y: minY },
          { x: maxX, y: minY },
          { x: maxX, y: maxY },
          { x: minX, y: maxY },
        ]);
      } else {
        const pt = getNormalizedPoint(e);
        const hit = [...zones]
          .reverse()
          .find((z) => z.polygons.some((poly) => isPointInPolygon(pt, poly)));
        if (hit) {
          setSelectedZoneId(hit.id);
          setActiveFilmCode(hit.filmCode);
        }
      }
      setRectStart(null);
      setRectCurrent(null);
      return;
    }

    if (isDrawingStroke) {
      setIsDrawingStroke(false);
    }
  };

  // Undo last action cleanly
  const handleUndo = () => {
    if (draftPolygon.length > 0) {
      setDraftPolygon((prev) => prev.slice(0, -1));
      return;
    }
    if (selectedZone) {
      if (toolMode === 'eraser' && selectedZone.eraseStrokes.length > 0) {
        setZones((prev) =>
          prev.map((z) => (z.id === selectedZone.id ? { ...z, eraseStrokes: z.eraseStrokes.slice(0, -1) } : z))
        );
        return;
      }
      if (toolMode === 'magic' && selectedZone.magicMasks.length > 0) {
        lastMagicSeedRef.current = null;
        setZones((prev) =>
          prev.map((z) => (z.id === selectedZone.id ? { ...z, magicMasks: z.magicMasks.slice(0, -1) } : z))
        );
        return;
      }
      if (toolMode === 'brush' && selectedZone.brushStrokes.length > 0) {
        setZones((prev) =>
          prev.map((z) =>
            z.id === selectedZone.id ? { ...z, brushStrokes: z.brushStrokes.slice(0, -1) } : z
          )
        );
        return;
      }
    }
    if (zones.length > 0) {
      setZones((prev) => prev.slice(0, -1));
    }
  };

  // Select swatch -> immediately updates active zone with 100% opaque film
  const handleSelectSwatch = (code: string) => {
    setActiveFilmCode(code);
    ensureSwatchLoaded(code);
    if (selectedZoneId) {
      setZones((prev) => prev.map((z) => (z.id === selectedZoneId ? { ...z, filmCode: code } : z)));
    }
  };

  // Upload photo
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSourceImageUrl(reader.result);
        setSourceLabel(`내 공간 사진 (${file.name})`);
        setZones([]);
        setSelectedZoneId(null);
        setDraftPolygon([]);
        setCompareMode(false);
        setToolMode('magic');
        onToast('사진이 불러와졌습니다! 필름을 입힐 문·싱크대·가구 면을 클릭하면 바로 입혀집니다.');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Live Camera Modal
  const stopCameraStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  const startCamera = useCallback(
    async (facing: 'environment' | 'user') => {
      stopCameraStream();
      setCameraError(null);
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError(
          '이 브라우저에서는 실시간 카메라 접근이 제한되어 있습니다. 아래 기본 카메라 버튼으로 촬영해 주세요.'
        );
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: facing }, width: { ideal: 1280 }, height: { ideal: 960 } },
          audio: false,
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
      } catch {
        setCameraError(
          '카메라 권한이 거부되었거나 연결된 카메라가 없습니다. 기기 카메라로 직접 촬영하시려면 아래 버튼을 눌러주세요.'
        );
      }
    },
    [stopCameraStream]
  );

  useEffect(() => {
    if (cameraOpen) {
      startCamera(cameraFacing);
    } else {
      stopCameraStream();
    }
    return () => stopCameraStream();
  }, [cameraOpen, cameraFacing, startCamera, stopCameraStream]);

  const handleCaptureCamera = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const cap = document.createElement('canvas');
    cap.width = video.videoWidth;
    cap.height = video.videoHeight;
    const cctx = cap.getContext('2d');
    if (!cctx) return;
    cctx.drawImage(video, 0, 0, cap.width, cap.height);
    const dataUrl = cap.toDataURL('image/jpeg', 0.92);
    setSourceImageUrl(dataUrl);
    setSourceLabel('실시간 카메라 촬영 사진');
    setZones([]);
    setSelectedZoneId(null);
    setDraftPolygon([]);
    setCompareMode(false);
    setToolMode('magic');
    setCameraOpen(false);
    onToast('촬영 완료! 필름을 입힐 면을 한 번 터치해보세요.');
  };

  // Export clean composite PNG with Horang Film footer bar
  const generateExportDataUrl = useCallback((): string | null => {
    if (!loadedImage) return null;
    const footerH = 74;
    const out = document.createElement('canvas');
    out.width = canvasDims.width;
    out.height = canvasDims.height + footerH;
    const octx = out.getContext('2d');
    if (!octx) return null;

    renderComposite(octx, canvasDims.width, canvasDims.height, false);

    octx.fillStyle = '#18181B';
    octx.fillRect(0, canvasDims.height, out.width, footerH);
    octx.fillStyle = '#DC993B';
    octx.fillRect(0, canvasDims.height, out.width, 4);

    const usedCodes = Array.from(new Set(zones.map((z) => z.filmCode)));
    const summaryText =
      usedCodes.length > 0
        ? `적용 필름: ${usedCodes
            .map((code) => {
              const f = KCC_FILMS.find((item) => item.code === code);
              return f ? `${f.code} (${f.series})` : code;
            })
            .join(' · ')}`
        : '호랑필름 셀프 스타일링 시안';

    octx.fillStyle = '#FFFDF8';
    octx.font = '700 22px "Playfair Display", Georgia, serif';
    octx.fillText('Horang Film', 28, canvasDims.height + 34);

    octx.fillStyle = '#F2EDD5';
    octx.font = '600 16px "Noto Sans KR", sans-serif';
    octx.fillText(summaryText, 28, canvasDims.height + 59);

    return out.toDataURL('image/png');
  }, [loadedImage, canvasDims, renderComposite, zones]);

  const handleDownloadImage = () => {
    const dataUrl = generateExportDataUrl();
    if (!dataUrl) return;
    const codes = Array.from(new Set(zones.map((z) => z.filmCode))).join('-') || 'preview';
    const link = document.createElement('a');
    link.download = `horang-styling-${codes}.png`;
    link.href = dataUrl;
    link.click();
    onToast('셀프 스타일링 이미지가 저장되었습니다!');
  };

  const buildStylingPayload = (): ConsultPayload => {
    const appliedFilms =
      zones.length > 0
        ? zones.map((z) => {
            const f = KCC_FILMS.find((item) => item.code === z.filmCode);
            return {
              label: z.label,
              code: z.filmCode,
              nameKo: f?.nameKo,
              series: f?.series,
            };
          })
        : [
            {
              label: '선택 필름',
              code: activeFilmCode,
              nameKo: activeFilm.nameKo,
              series: activeFilm.series,
            },
          ];

    return {
      type: 'styling',
      parts: [consultPart],
      area: consultArea.trim(),
      memo: consultMemo.trim(),
      appliedFilms,
      imageDataUrl: exportPreviewUrl,
    };
  };

  const buildStylingKakaoMessage = (shareUrl?: string | null) =>
    buildConsultKakaoMessage(buildStylingPayload(), shareUrl);

  const openKakaoConsultModal = () => {
    const preview = generateExportDataUrl();
    setExportPreviewUrl(preview);
    setKakaoModalOpen(true);
  };

  const handleSendToKakao = async () => {
    if (sendingConsult) return;
    setSendingConsult(true);

    const payload = buildStylingPayload();
    const share = await createConsultShare(payload);
    const msg = buildConsultKakaoMessage(payload, share?.shareUrl);
    await copyToClipboardSafe(msg);
    setSendingConsult(false);

    const codes = Array.from(new Set(zones.map((z) => z.filmCode))).join('-') || 'preview';

    if (isMobileDevice()) {
      // On mobile: open Open KakaoTalk directly + save image for optional attachment
      if (exportPreviewUrl) {
        const link = document.createElement('a');
        link.download = `horang-styling-${codes}.png`;
        link.href = exportPreviewUrl;
        link.click();
      }
      setKakaoModalOpen(false);
      onToast('스타일링 시안 링크와 상담 내용이 복사되었습니다! 오픈카톡에 바로 붙여넣어 주세요.');
      window.open(SOCIAL_LINKS.kakao, '_blank', 'noopener,noreferrer');
    } else {
      // On PC: show QR handoff modal carrying BOTH styled image AND written inquiry to phone!
      setKakaoModalOpen(false);
      onOpenKakaoQr({
        title: '스타일링 시안 + 문의내용을 휴대폰으로 이어받기',
        subtitle:
          '휴대폰 카메라로 QR코드를 스캔하면 방금 완성한 스타일링 사진과 선택한 KCC 필름 품번·문의 내용이 휴대폰에 그대로 열리고, 1터치로 오픈카톡에 전송할 수 있습니다.',
        qrUrl: share?.shareUrl || SOCIAL_LINKS.kakao,
        sharePath: share?.sharePath || null,
        message: msg,
        previewImageUrl: exportPreviewUrl,
        downloadFileName: `horang-styling-${codes}.png`,
      });
    }
  };

  const handleNativeShare = async () => {
    if (!exportPreviewUrl || !navigator.share) return;
    try {
      const res = await fetch(exportPreviewUrl);
      const blob = await res.blob();
      const file = new File([blob], 'horang-self-styling.png', { type: 'image/png' });
      const msg = buildStylingKakaoMessage();
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: '호랑필름 셀프 스타일링 시안',
          text: msg,
          files: [file],
        });
        onToast('공유 창이 열렸습니다!');
      } else {
        await navigator.share({ title: '호랑필름 셀프 스타일링', text: msg, url: SOCIAL_LINKS.kakao });
      }
    } catch {
      // cancelled
    }
  };

  const activeFilm = useMemo(
    () => KCC_FILMS.find((f) => f.code === activeFilmCode) ?? KCC_FILMS[0],
    [activeFilmCode]
  );

  return (
    <div className="pt-16 sm:pt-20 bg-cream-paper min-h-screen">
      {/* Compact Editorial Subpage Header */}
      <section className="relative py-10 sm:py-14 hero-amber-bg text-white overflow-hidden border-b-2 border-white">
        <div className="absolute inset-0 hero-grid-bg pointer-events-none" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 border border-white/60 text-[11px] font-bold tracking-widest uppercase mb-3">
              INTERACTIVE SELF STYLING STUDIO
            </p>
            <h1 className="text-2xl sm:text-4xl font-bold leading-tight tracking-tight mb-2 break-keep drop-shadow-sm">
              내 공간 사진으로 미리 입혀보는 셀프 스타일링
            </h1>
            <p className="text-xs sm:text-sm text-white/95 max-w-2xl leading-relaxed break-keep">
              시공할 주방·방문·가구 사진을 첨부하거나 카메라로 바로 찍어보세요.
              원하는 면을 터치하면 기존 색을 완벽하게 덮고 선택한 KCC 정품 필름이 실제 시공처럼 입혀집니다.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-4 sm:px-5 py-3 rounded-full bg-cream-ivory hover:bg-ink-charcoal text-amber-deep hover:text-white border border-white text-xs sm:text-sm font-bold transition-all shadow-md inline-flex items-center gap-2"
            >
              <ImagePlus className="w-4 h-4" />
              <span>내 사진 첨부하기</span>
            </button>
            <button
              type="button"
              onClick={() => setCameraOpen(true)}
              className="px-4 sm:px-5 py-3 rounded-full bg-ink-charcoal hover:bg-white text-cream-ivory hover:text-amber-deep border border-ink-charcoal text-xs sm:text-sm font-bold transition-all shadow-md inline-flex items-center gap-2"
            >
              <Camera className="w-4 h-4 text-amber-horang" />
              <span>카메라로 바로 촬영</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <input
              ref={nativeCameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>
        </div>
      </section>

      {/* Main Studio Workspace */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 py-7 sm:py-10">
        {/* Red Reference Notice Banner */}
        <div
          role="note"
          className="mb-4 px-4 py-3 rounded-2xl bg-red-50/90 border border-red-200 text-center"
        >
          <p className="text-xs sm:text-sm font-bold text-red-600 break-keep">
            ※ 해당 스타일링은 실제와 완전히 동일하지 않으니 느낌만 참고해주세요!!!
          </p>
        </div>

        {/* Sample Presets Quick Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5 bg-white p-3 sm:p-4 rounded-2xl border border-ink-line">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-amber-dark mr-1">샘플 공간으로 먼저 체험:</span>
            {SAMPLE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setSourceImageUrl(preset.image);
                  setSourceLabel(preset.title);
                  setZones(preset.defaultZones);
                  setSelectedZoneId(preset.defaultZones[0]?.id ?? null);
                  setDraftPolygon([]);
                  setCompareMode(false);
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                  sourceImageUrl === preset.image
                    ? 'bg-amber-horang text-white border-amber-horang'
                    : 'bg-cream-paper text-ink-slate border-ink-line hover:border-amber-horang'
                }`}
              >
                {preset.title}
              </button>
            ))}
          </div>
          <span className="text-[11px] font-medium text-ink-muted truncate max-w-xs">
            현재 이미지: <strong className="text-ink-charcoal">{sourceLabel}</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN: CANVAS STAGE + TOOLS */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-4">
            {/* Tool Mode Bar */}
            <div className="bg-white rounded-2xl p-3 sm:p-4 border border-ink-line shadow-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setToolMode('magic');
                      setDraftPolygon([]);
                      setCompareMode(false);
                    }}
                    className={`px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-all ${
                      toolMode === 'magic' && !compareMode
                        ? 'bg-amber-horang text-white shadow-sm'
                        : 'bg-cream-paper text-ink-slate hover:text-ink-charcoal'
                    }`}
                  >
                    <Wand2 className="w-3.5 h-3.5" />
                    <span>스마트 원클릭</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setToolMode('polygon');
                      setCompareMode(false);
                    }}
                    className={`px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-all ${
                      toolMode === 'polygon' && !compareMode
                        ? 'bg-amber-horang text-white shadow-sm'
                        : 'bg-cream-paper text-ink-slate hover:text-ink-charcoal'
                    }`}
                  >
                    <Pentagon className="w-3.5 h-3.5" />
                    <span>모서리 지정</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setToolMode('rect');
                      setDraftPolygon([]);
                      setCompareMode(false);
                    }}
                    className={`px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-all ${
                      toolMode === 'rect' && !compareMode
                        ? 'bg-amber-horang text-white shadow-sm'
                        : 'bg-cream-paper text-ink-slate hover:text-ink-charcoal'
                    }`}
                  >
                    <Square className="w-3.5 h-3.5" />
                    <span>사각 드래그</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setToolMode('brush');
                      setDraftPolygon([]);
                      setCompareMode(false);
                    }}
                    className={`px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-all ${
                      toolMode === 'brush' && !compareMode
                        ? 'bg-amber-horang text-white shadow-sm'
                        : 'bg-cream-paper text-ink-slate hover:text-ink-charcoal'
                    }`}
                  >
                    <Paintbrush className="w-3.5 h-3.5" />
                    <span>브러시</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setToolMode('eraser');
                      setDraftPolygon([]);
                      setCompareMode(false);
                    }}
                    className={`px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-all ${
                      toolMode === 'eraser' && !compareMode
                        ? 'bg-ink-charcoal text-white shadow-sm'
                        : 'bg-cream-paper text-ink-slate hover:text-ink-charcoal'
                    }`}
                  >
                    <Eraser className="w-3.5 h-3.5" />
                    <span>지우개</span>
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCompareMode((prev) => !prev)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border transition-all ${
                      compareMode
                        ? 'bg-ink-charcoal text-amber-light border-ink-charcoal'
                        : 'bg-white text-ink-charcoal border-ink-line hover:border-amber-horang'
                    }`}
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>전·후 비교</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleUndo}
                    title="실행 취소"
                    className="p-2 rounded-xl bg-cream-paper hover:bg-amber-soft text-ink-slate hover:text-ink-charcoal border border-ink-line"
                  >
                    <Undo2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setZones([]);
                      setSelectedZoneId(null);
                      setDraftPolygon([]);
                      onToast('적용된 필름 영역을 모두 초기화했습니다.');
                    }}
                    title="전체 초기화"
                    className="p-2 rounded-xl bg-cream-paper hover:bg-red-50 text-ink-slate hover:text-red-600 border border-ink-line"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Contextual Tool Help & Precision Slider */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 text-xs bg-amber-soft/75 text-ink-warm px-3.5 py-2.5 rounded-xl border border-amber-horang/25">
                {compareMode ? (
                  <div className="flex items-center gap-3 w-full">
                    <span className="font-bold shrink-0">전·후 분할 위치:</span>
                    <input
                      type="range"
                      min={5}
                      max={95}
                      value={splitPct}
                      onChange={(e) => setSplitPct(Number(e.target.value))}
                      className="flex-1 accent-amber-horang"
                    />
                    <span className="font-bold text-amber-deep w-10 text-right">{splitPct}%</span>
                  </div>
                ) : toolMode === 'magic' ? (
                  <div className="flex flex-wrap items-center justify-between gap-3 w-full">
                    <span className="break-keep">
                      <strong>스마트 원클릭:</strong> 문·싱크대·가구의 경계선(문틀·틈새)을 인식해 해당 면만 입혀줍니다. 벽과 색이 거의 같다면 슬라이더를 낮추거나 <strong>[모서리 지정]</strong>을 써보세요!
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-bold">인식 범위</span>
                      <input
                        type="range"
                        min={6}
                        max={45}
                        value={magicTolerance}
                        onChange={(e) => {
                          const nextTol = Number(e.target.value);
                          setMagicTolerance(nextTol);
                          const seed = lastMagicSeedRef.current;
                          if (seed && loadedImage) {
                            const updatedMask = computeSmartMask(loadedImage, seed.x, seed.y, nextTol);
                            setZones((prev) =>
                              prev.map((z) => {
                                if (z.id !== seed.zoneId || !z.magicMasks[seed.maskIndex]) return z;
                                const nextMasks = z.magicMasks.map((m, i) =>
                                  i === seed.maskIndex ? updatedMask : m
                                );
                                return { ...z, magicMasks: nextMasks };
                              })
                            );
                          }
                        }}
                        className="w-24 accent-amber-horang"
                      />
                      <span className="font-bold text-amber-deep w-7 text-right">{magicTolerance}</span>
                    </div>
                  </div>
                ) : toolMode === 'polygon' ? (
                  <>
                    <span className="break-keep">
                      <strong>모서리 지정:</strong> 문·가구의 꼭짓점을 차례로 찍고 <strong>[영역 완성]</strong>을 누르세요. (완성 후 흰 점을 끌어 정교하게 맞출 수 있습니다.)
                    </span>
                    {draftPolygon.length > 0 && (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => commitDraftPolygon(draftPolygon)}
                          disabled={draftPolygon.length < 3}
                          className="px-3 py-1 rounded-lg bg-amber-horang disabled:opacity-40 text-white font-bold text-xs inline-flex items-center gap-1"
                        >
                          <Check className="w-3.5 h-3.5" />
                          영역 완성 ({draftPolygon.length}점)
                        </button>
                        <button
                          type="button"
                          onClick={() => setDraftPolygon([])}
                          className="px-2.5 py-1 rounded-lg bg-white border border-ink-line text-ink-slate font-semibold text-xs"
                        >
                          취소
                        </button>
                      </div>
                    )}
                  </>
                ) : toolMode === 'rect' ? (
                  <span className="break-keep">
                    <strong>사각 드래그:</strong> 필름을 입힐 범위를 드래그하세요. 생성된 4개 꼭짓점을 끌어 원근에 맞게 조절할 수 있습니다.
                  </span>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-3 w-full">
                    <span>
                      <strong>{toolMode === 'eraser' ? '지우개:' : '자유 브러시:'}</strong>{' '}
                      {toolMode === 'eraser'
                        ? '손잡이나 삐져나온 부분을 문질러 깔끔하게 지워주세요.'
                        : '손가락이나 마우스로 필름을 덧입힐 부분을 칠해주세요.'}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-bold">크기</span>
                      <input
                        type="range"
                        min={8}
                        max={65}
                        value={brushSize}
                        onChange={(e) => setBrushSize(Number(e.target.value))}
                        className="w-24 accent-amber-horang"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Interactive Canvas Stage */}
            <div className="relative rounded-3xl overflow-hidden border-2 border-white shadow-xl bg-ink-charcoal select-none">
              <canvas
                ref={canvasRef}
                width={canvasDims.width}
                height={canvasDims.height}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                className="w-full h-auto block touch-none cursor-crosshair"
                aria-label="필름을 입힌 내 공간 셀프 스타일링 캔버스"
              />
              {zones.length === 0 && draftPolygon.length === 0 && (
                <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-ink-charcoal/85 text-cream-ivory text-xs font-bold shadow-lg border border-amber-horang/60 whitespace-nowrap">
                  ✨ 사진에서 필름을 입힐 문·싱크대·가구를 클릭해보세요!
                </div>
              )}
            </div>

            {/* Selected Zone Realistic Wrap Controls */}
            {selectedZone && (
              <div className="bg-white rounded-2xl p-4 border border-ink-line shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-ink-line">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-amber-horang text-white text-xs font-bold">
                      선택 영역 마감 조절
                    </span>
                    <input
                      type="text"
                      value={selectedZone.label}
                      onChange={(e) =>
                        setZones((prev) =>
                          prev.map((z) => (z.id === selectedZone.id ? { ...z, label: e.target.value } : z))
                        )
                      }
                      aria-label="영역 이름"
                      className="px-2.5 py-1 rounded-lg bg-cream-paper border border-ink-line text-xs font-bold text-ink-charcoal w-36 focus:outline-none focus:border-amber-horang"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setZones((prev) =>
                          prev.map((z) =>
                            z.id === selectedZone.id ? { ...z, rotation: z.rotation === 0 ? 90 : 0 } : z
                          )
                        )
                      }
                      className="px-3 py-1.5 rounded-lg bg-cream-paper hover:bg-amber-soft border border-ink-line text-xs font-bold text-ink-charcoal inline-flex items-center gap-1"
                    >
                      <RotateCw className="w-3.5 h-3.5 text-amber-dark" />
                      <span>결 방향 ({selectedZone.rotation === 0 ? '세로' : '가로'})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setZones((prev) => prev.filter((z) => z.id !== selectedZone.id));
                        setSelectedZoneId(null);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold"
                    >
                      영역 삭제
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <label className="flex items-center gap-3">
                    <span className="font-bold text-ink-slate w-24 shrink-0">자연 입체 음영</span>
                    <input
                      type="range"
                      min={0}
                      max={0.7}
                      step={0.05}
                      value={selectedZone.shading}
                      onChange={(e) =>
                        setZones((prev) =>
                          prev.map((z) =>
                            z.id === selectedZone.id ? { ...z, shading: Number(e.target.value) } : z
                          )
                        )
                      }
                      className="flex-1 accent-amber-horang"
                    />
                    <span className="font-bold text-ink-charcoal w-12 text-right">
                      {selectedZone.shading === 0 ? '완전단색' : `${Math.round((selectedZone.shading / 0.7) * 100)}%`}
                    </span>
                  </label>

                  <label className="flex items-center gap-3">
                    <span className="font-bold text-ink-slate w-24 shrink-0">필름 결 크기</span>
                    <input
                      type="range"
                      min={0.5}
                      max={2.4}
                      step={0.1}
                      value={selectedZone.scale}
                      onChange={(e) =>
                        setZones((prev) =>
                          prev.map((z) =>
                            z.id === selectedZone.id ? { ...z, scale: Number(e.target.value) } : z
                          )
                        )
                      }
                      className="flex-1 accent-amber-horang"
                    />
                    <span className="font-bold text-ink-charcoal w-12 text-right">
                      {selectedZone.scale.toFixed(1)}x
                    </span>
                  </label>
                </div>
              </div>
            )}

            {/* Primary Save & Send to Open KakaoTalk CTA Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <button
                type="button"
                onClick={handleDownloadImage}
                className="sm:col-span-4 py-3.5 px-4 rounded-2xl bg-white hover:bg-cream-ivory border border-ink-line hover:border-amber-horang text-ink-charcoal font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-sm"
              >
                <Download className="w-4 h-4 text-amber-dark" />
                <span>스타일링 이미지 저장</span>
              </button>

              <button
                type="button"
                onClick={openKakaoConsultModal}
                className="sm:col-span-8 py-3.5 px-5 rounded-2xl bg-[#FEE500] hover:bg-[#F5DC00] text-[#181600] font-extrabold text-sm sm:text-base transition-all shadow-md hover:-translate-y-0.5 flex items-center justify-center gap-2 border border-[#E5CC00]"
              >
                <MessageCircle className="w-5 h-5 fill-current" />
                <span>이 스타일링 그대로 오픈카톡 상담문의 보내기</span>
                <ExternalLink className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* RIGHT COLUMN: APPLIED ZONES & KCC SWATCH BROWSER */}
          <div className="lg:col-span-5 xl:col-span-4 space-y-4">
            {/* Applied Zones Manager */}
            <div className="bg-white rounded-3xl p-5 border border-ink-line shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-bold text-ink-charcoal flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-amber-dark" />
                  <span>적용된 시공 영역 ({zones.length})</span>
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedZoneId(null);
                    setCompareMode(false);
                    onToast('사진에서 새 영역을 클릭하거나 지정해 주세요! 다른 필름을 조합할 수 있어요.');
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-soft text-amber-deep text-[11px] font-bold hover:bg-amber-horang hover:text-white transition-colors"
                >
                  <Plus className="w-3 h-3" />
                  <span>새 영역 추가</span>
                </button>
              </div>

              {zones.length === 0 ? (
                <p className="text-xs text-ink-muted bg-cream-paper rounded-xl p-3.5 text-center break-keep">
                  아직 지정된 영역이 없습니다. 왼쪽 사진에서 필름을 입힐 면을 클릭하거나 모서리를 찍어보세요.
                </p>
              ) : (
                <div className="space-y-2 max-h-44 overflow-y-auto horang-scroll pr-1">
                  {zones.map((zone) => {
                    const film = KCC_FILMS.find((f) => f.code === zone.filmCode);
                    const isSelected = zone.id === selectedZoneId;
                    return (
                      <button
                        key={zone.id}
                        type="button"
                        onClick={() => {
                          setSelectedZoneId(zone.id);
                          setActiveFilmCode(zone.filmCode);
                        }}
                        className={`w-full text-left p-2.5 rounded-xl border transition-all flex items-center gap-3 ${
                          isSelected
                            ? 'border-amber-horang bg-amber-soft/80 shadow-sm'
                            : 'border-ink-line bg-cream-paper/60 hover:border-amber-horang/60'
                        }`}
                      >
                        <span
                          className="w-9 h-9 rounded-lg border border-black/10 shrink-0 bg-cover bg-center"
                          style={{
                            backgroundColor: film?.hex ?? '#EAE3D2',
                            backgroundImage: film?.swatchUrl ? `url(${film.swatchUrl})` : undefined,
                          }}
                        />
                        <div className="min-w-0 flex-1">
                          <span className="block text-xs font-bold text-ink-charcoal truncate">
                            {zone.label}
                          </span>
                          <span className="block text-[11px] text-amber-dark font-semibold truncate">
                            {zone.filmCode} · {film?.nameKo ?? ''}
                          </span>
                        </div>
                        {isSelected && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-horang text-white text-[10px] font-bold shrink-0">
                            선택됨
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Swatch Browser */}
            <div className="bg-white rounded-3xl p-5 border border-ink-line shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h2 className="text-sm font-bold text-ink-charcoal">KCC 정품 필름 스와치</h2>
                  <p className="text-[11px] text-ink-muted mt-0.5">
                    {selectedZone
                      ? `클릭 시 [${selectedZone.label}]에 실제 필름처럼 완전히 입혀집니다`
                      : '새로 지정할 영역에 입힐 필름을 먼저 골라보세요'}
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-cream-paper border border-ink-line text-[11px] font-bold text-amber-dark">
                  {activeFilm.code}
                </span>
              </div>

              {/* Category Tabs */}
              <div className="grid grid-cols-4 gap-1.5 mb-3">
                {(
                  [
                    { id: 'all', label: '전체' },
                    { id: 'solid', label: '단색' },
                    { id: 'wood', label: '우드' },
                    { id: 'pattern', label: '패턴' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCategory(tab.id)}
                    className={`py-2 rounded-xl text-xs font-bold transition-all ${
                      category === tab.id
                        ? 'bg-ink-charcoal text-white'
                        : 'bg-cream-paper text-ink-slate hover:bg-amber-soft'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Search */}
              <div className="relative mb-3">
                <Search className="w-3.5 h-3.5 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="품번 검색 (예: OW782, ST702, 우드)"
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-cream-paper border border-ink-line text-xs focus:outline-none focus:border-amber-horang"
                />
              </div>

              {/* Swatch Grid */}
              <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-3 gap-2.5 max-h-[420px] overflow-y-auto horang-scroll pr-1">
                {filteredFilms.map((film) => {
                  const isActive = activeFilmCode === film.code;
                  return (
                    <button
                      key={film.code}
                      type="button"
                      onClick={() => handleSelectSwatch(film.code)}
                      title={`${film.code} ${film.nameKo} (${film.series})`}
                      className={`group rounded-xl overflow-hidden text-left border-2 transition-all ${
                        isActive
                          ? 'border-amber-horang ring-2 ring-amber-horang/30 scale-[1.02]'
                          : 'border-ink-line hover:border-amber-horang/70'
                      }`}
                    >
                      <div
                        className="h-16 w-full bg-cover bg-center relative"
                        style={{
                          backgroundColor: film.hex,
                          backgroundImage: film.swatchUrl ? `url(${film.swatchUrl})` : undefined,
                        }}
                      >
                        {isActive && (
                          <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-amber-horang text-white flex items-center justify-center shadow">
                            <Check className="w-3 h-3" />
                          </span>
                        )}
                        {film.flameRetardant === 'only' && (
                          <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-ink-charcoal/80 text-amber-light text-[9px] font-bold">
                            방염
                          </span>
                        )}
                      </div>
                      <div className="p-1.5 bg-white">
                        <span className="block font-serif font-extrabold text-[11px] text-ink-charcoal leading-tight">
                          {film.code}
                        </span>
                        <span className="block text-[10px] text-ink-muted truncate">{film.nameKo}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <p className="mt-3 text-[11px] text-ink-muted leading-relaxed break-keep">
                ※ 화면 색상은 모니터·조명에 따라 실제 필름과 차이가 있을 수 있으며, 상담 시 실물 샘플북으로 정확히 안내해 드립니다.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* MODAL 1: LIVE CAMERA CAPTURE MODAL */}
      {cameraOpen && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-ink-deep/85 backdrop-blur-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCameraOpen(false);
          }}
          role="dialog"
          aria-modal="true"
          aria-label="실시간 카메라 촬영"
        >
          <div className="bg-cream-ivory border-2 border-white rounded-3xl max-w-xl w-full overflow-hidden shadow-2xl">
            <div className="px-5 py-4 border-b border-ink-line flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Camera className="w-5 h-5 text-amber-dark" />
                <h3 className="font-bold text-ink-charcoal">시공 대상 실시간 촬영</h3>
              </div>
              <button
                type="button"
                onClick={() => setCameraOpen(false)}
                aria-label="닫기"
                className="p-1.5 rounded-full hover:bg-cream-muzzle text-ink-muted"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5">
              {cameraError ? (
                <div className="rounded-2xl bg-amber-soft border border-amber-horang/40 p-6 text-center space-y-4">
                  <p className="text-sm font-semibold text-ink-charcoal break-keep">{cameraError}</p>
                  <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
                    <button
                      type="button"
                      onClick={() => {
                        setCameraOpen(false);
                        nativeCameraInputRef.current?.click();
                      }}
                      className="px-5 py-3 rounded-xl bg-amber-horang text-white font-bold text-sm inline-flex items-center justify-center gap-2"
                    >
                      <Camera className="w-4 h-4" />
                      <span>휴대폰 기본 카메라로 촬영</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCameraOpen(false);
                        fileInputRef.current?.click();
                      }}
                      className="px-5 py-3 rounded-xl bg-white border border-ink-line text-ink-charcoal font-bold text-sm"
                    >
                      갤러리에서 사진 선택
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="relative rounded-2xl overflow-hidden bg-ink-deep aspect-[4/3] mb-4">
                    <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-ink-charcoal/70 text-white text-[11px] font-semibold backdrop-blur-sm">
                      시공할 주방·문·가구가 정면으로 보이게 맞춰주세요
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        setCameraFacing((prev) => (prev === 'environment' ? 'user' : 'environment'))
                      }
                      className="px-4 py-3 rounded-xl bg-white border border-ink-line text-xs sm:text-sm font-bold text-ink-charcoal inline-flex items-center gap-1.5 hover:border-amber-horang"
                    >
                      <RefreshCw className="w-4 h-4" />
                      <span>카메라 전환</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCaptureCamera}
                      className="flex-1 py-3.5 rounded-xl bg-amber-horang hover:bg-amber-dark text-white font-extrabold text-sm shadow-md inline-flex items-center justify-center gap-2"
                    >
                      <Camera className="w-4 h-4" />
                      <span>사진 촬영하고 필름 입히기</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setCameraOpen(false);
                      nativeCameraInputRef.current?.click();
                    }}
                    className="mt-3 w-full py-2 text-xs font-semibold text-ink-muted hover:text-amber-dark underline"
                  >
                    기기 기본 카메라 앱으로 촬영하기
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: STYLING -> OPEN KAKAOTALK CONSULTATION MODAL */}
      {kakaoModalOpen && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-ink-charcoal/70 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setKakaoModalOpen(false);
          }}
          role="dialog"
          aria-modal="true"
          aria-label="스타일링 결과 오픈카톡 상담 보내기"
        >
          <div className="bg-cream-ivory border-2 border-white rounded-3xl max-w-lg w-full max-h-[92vh] overflow-y-auto horang-scroll p-6 sm:p-7 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setKakaoModalOpen(false)}
              aria-label="닫기"
              className="absolute top-5 right-5 p-2 rounded-full text-ink-muted hover:bg-cream-muzzle"
            >
              <X className="w-5 h-5" />
            </button>

            <p className="font-serif text-amber-dark text-xs font-bold tracking-[0.16em] uppercase mb-1">
              Styling to Open KakaoTalk
            </p>
            <h3 className="text-xl font-bold text-ink-charcoal mb-1.5">
              스타일링 시안으로 오픈카톡 상담하기
            </h3>
            <p className="text-xs text-ink-slate mb-4 break-keep">
              {isMobileDevice() ? (
                <>
                  아래 버튼을 누르면 <strong>시안 링크와 상담 내용이 자동 복사</strong>되고,
                  호랑필름 <strong>오픈카톡이 바로 열립니다.</strong>
                </>
              ) : (
                <>
                  아래 버튼을 누르면 <strong>스타일링 이미지와 문의 내용이 담긴 전용 QR코드</strong>가
                  생성되어 휴대폰으로 그대로 이어받아 오픈카톡으로 전송할 수 있습니다.
                </>
              )}
            </p>

            {exportPreviewUrl && (
              <div className="rounded-2xl overflow-hidden border border-ink-line mb-4 bg-ink-charcoal">
                <img
                  src={exportPreviewUrl}
                  alt="셀프 스타일링 완성 시안 미리보기"
                  className="w-full h-auto max-h-56 object-contain mx-auto"
                />
              </div>
            )}

            <div className="space-y-3 mb-5">
              <div>
                <label className="block text-xs font-bold text-ink-charcoal mb-1">시공 희망 부위</label>
                <div className="flex flex-wrap gap-1.5">
                  {['주방 · 싱크대', '방문 · 문틀', '샷시 · 현관문', '가구', '전체 시공'].map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setConsultPart(p)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                        consultPart === p
                          ? 'bg-amber-horang text-white border-amber-horang'
                          : 'bg-white text-ink-slate border-ink-line'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-ink-charcoal mb-1">지역 및 평형대 (선택)</label>
                  <input
                    type="text"
                    value={consultArea}
                    onChange={(e) => setConsultArea(e.target.value)}
                    placeholder="예: 송파구 32평"
                    className="w-full px-3.5 py-2 rounded-xl border border-ink-line bg-white text-xs focus:outline-none focus:border-amber-horang"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-ink-charcoal mb-1">추가 메모 (선택)</label>
                  <input
                    type="text"
                    value={consultMemo}
                    onChange={(e) => setConsultMemo(e.target.value)}
                    placeholder="예: 이번 주말 시공 희망"
                    className="w-full px-3.5 py-2 rounded-xl border border-ink-line bg-white text-xs focus:outline-none focus:border-amber-horang"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                disabled={sendingConsult}
                onClick={handleSendToKakao}
                className="w-full py-3.5 rounded-xl bg-[#FEE500] hover:bg-[#F5DC00] disabled:opacity-60 text-[#181600] font-extrabold text-sm shadow-md flex items-center justify-center gap-2 border border-[#E5CC00] transition-all"
              >
                {sendingConsult ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>스타일링 시안 생성 중...</span>
                  </>
                ) : isMobileDevice() ? (
                  <>
                    <MessageCircle className="w-4 h-4 fill-current" />
                    <span>시안 복사 후 오픈카톡 바로 열기</span>
                    <ExternalLink className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    <QrCode className="w-4 h-4" />
                    <span>QR코드로 휴대폰 오픈카톡에 그대로 전송하기</span>
                  </>
                )}
              </button>

              <div className="grid grid-cols-2 gap-2">
                {typeof navigator !== 'undefined' && 'share' in navigator && (
                  <button
                    type="button"
                    onClick={handleNativeShare}
                    className="py-2.5 rounded-xl bg-ink-charcoal hover:bg-amber-dark text-white text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>모바일 바로 공유</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(buildStylingKakaoMessage());
                      onToast('선택한 필름 품번 상담 내용이 복사되었습니다!');
                    } catch {
                      // ignore
                    }
                  }}
                  className={`py-2.5 rounded-xl bg-white border border-ink-line hover:border-amber-horang text-ink-charcoal text-xs font-bold flex items-center justify-center gap-1.5 ${
                    typeof navigator !== 'undefined' && 'share' in navigator ? '' : 'col-span-2'
                  }`}
                >
                  <Copy className="w-3.5 h-3.5 text-amber-dark" />
                  <span>상담 메시지만 복사</span>
                </button>
              </div>
            </div>

            <div className="mt-4 p-3 rounded-xl bg-amber-soft/70 border border-amber-horang/30 text-[11px] text-ink-warm leading-relaxed flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-amber-dark shrink-0 mt-0.5" />
              <span>
                오픈카톡 채팅방에 들어가신 후 <strong>붙여넣기</strong>하고 방금 저장된 스타일링 이미지를
                함께 보내주시면 호랑필름이 5분 내로 맞춤 견적을 안내해 드립니다!
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
