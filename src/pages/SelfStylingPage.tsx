import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Camera,
  Check,
  Copy,
  Download,
  ExternalLink,
  ImagePlus,
  Layers,
  MessageCircle,
  Paintbrush,
  Pentagon,
  Plus,
  RefreshCw,
  RotateCw,
  Search,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Square,
  Trash2,
  Undo2,
  X,
} from 'lucide-react';
import { FilmCategory, FilmItem, KCC_FILMS } from '../data/films';
import { SOCIAL_LINKS } from '../data/brand';

interface SelfStylingPageProps {
  onToast: (msg: string) => void;
}

type ToolMode = 'polygon' | 'rect' | 'brush';

interface Point {
  x: number; // normalized 0..1
  y: number; // normalized 0..1
}

interface BrushStroke {
  points: Point[];
  radius: number; // normalized relative to canvas width
}

interface StylingZone {
  id: string;
  label: string;
  filmCode: string;
  kind: 'polygon' | 'brush';
  points: Point[]; // for polygon/rect
  strokes: BrushStroke[]; // for brush
  scale: number; // 0.5..2.5
  rotation: number; // 0 or 90
  intensity: number; // 0.5..1.0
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
        kind: 'polygon',
        points: [
          { x: 0.14, y: 0.14 },
          { x: 0.84, y: 0.14 },
          { x: 0.84, y: 0.39 },
          { x: 0.14, y: 0.39 },
        ],
        strokes: [],
        scale: 1,
        rotation: 0,
        intensity: 0.86,
      },
      {
        id: 'zone-sample-2',
        label: '주방 하부장',
        filmCode: 'OW782',
        kind: 'polygon',
        points: [
          { x: 0.14, y: 0.56 },
          { x: 0.84, y: 0.56 },
          { x: 0.84, y: 0.88 },
          { x: 0.14, y: 0.88 },
        ],
        strokes: [],
        scale: 1.1,
        rotation: 0,
        intensity: 0.88,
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
        kind: 'polygon',
        points: [
          { x: 0.25, y: 0.1 },
          { x: 0.74, y: 0.1 },
          { x: 0.74, y: 0.9 },
          { x: 0.25, y: 0.9 },
        ],
        strokes: [],
        scale: 1.0,
        rotation: 0,
        intensity: 0.86,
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
        kind: 'polygon',
        points: [
          { x: 0.18, y: 0.18 },
          { x: 0.82, y: 0.18 },
          { x: 0.82, y: 0.82 },
          { x: 0.18, y: 0.82 },
        ],
        strokes: [],
        scale: 1.0,
        rotation: 0,
        intensity: 0.86,
      },
    ],
  },
];

// Procedural fallback texture generator for hex-only films (Super Matt, Metal, Fabric, Leather)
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
      tctx.fillStyle = y % 6 === 0 ? 'rgba(0,0,0,0.045)' : 'rgba(255,255,255,0.03)';
      tctx.fillRect(0, y, 256, 1.5);
    }
    for (let i = 0; i < 18; i++) {
      tctx.strokeStyle = 'rgba(60, 40, 20, 0.08)';
      tctx.lineWidth = 1.5;
      tctx.beginPath();
      const x = (i * 17) % 256;
      tctx.moveTo(x, 0);
      tctx.bezierCurveTo(x + 8, 85, x - 8, 170, x, 256);
      tctx.stroke();
    }
  } else if (film.textureType === 'metal') {
    for (let y = 0; y < 256; y += 2) {
      tctx.fillStyle = y % 4 === 0 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.05)';
      tctx.fillRect(0, y, 256, 1);
    }
  } else if (film.textureType === 'fabric') {
    for (let i = 0; i < 256; i += 4) {
      tctx.fillStyle = 'rgba(0,0,0,0.035)';
      tctx.fillRect(i, 0, 1, 256);
      tctx.fillStyle = 'rgba(255,255,255,0.04)';
      tctx.fillRect(0, i, 256, 1);
    }
  } else if (film.textureType === 'leather' || film.textureType === 'stucco' || film.textureType === 'stone') {
    for (let i = 0; i < 900; i++) {
      const rx = (i * 73) % 256;
      const ry = (i * 137) % 256;
      tctx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.035)' : 'rgba(255,255,255,0.04)';
      tctx.fillRect(rx, ry, 3, 2);
    }
  } else {
    // Subtle micro-matte grain for solid films
    for (let i = 0; i < 450; i++) {
      const rx = (i * 59) % 256;
      const ry = (i * 101) % 256;
      tctx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.018)' : 'rgba(255,255,255,0.02)';
      tctx.fillRect(rx, ry, 2, 2);
    }
  }

  return tile;
}

export const SelfStylingPage: React.FC<SelfStylingPageProps> = ({ onToast }) => {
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

  // Zones & Drawing Tools
  const [zones, setZones] = useState<StylingZone[]>(() => {
    if (initialFilmCode && KCC_FILMS.some((f) => f.code === initialFilmCode)) {
      return SAMPLE_PRESETS[0].defaultZones.map((z, idx) =>
        idx === 1 ? { ...z, filmCode: initialFilmCode } : z
      );
    }
    return SAMPLE_PRESETS[0].defaultZones;
  });
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(SAMPLE_PRESETS[0].defaultZones[1].id);
  const [toolMode, setToolMode] = useState<ToolMode>('polygon');
  const [draftPolygon, setDraftPolygon] = useState<Point[]>([]);
  const [rectStart, setRectStart] = useState<Point | null>(null);
  const [rectCurrent, setRectCurrent] = useState<Point | null>(null);
  const [brushSize, setBrushSize] = useState<number>(28);
  const [isDrawingBrush, setIsDrawingBrush] = useState(false);
  const [draggingHandle, setDraggingHandle] = useState<{ zoneId: string; pointIndex: number } | null>(null);

  // Compare Before/After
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

  // File input refs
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

  // Load main background photo
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const maxW = 1280;
      const scale = img.naturalWidth > maxW ? maxW / img.naturalWidth : 1;
      setCanvasDims({
        width: Math.round(img.naturalWidth * scale),
        height: Math.round(img.naturalHeight * scale),
      });
      setLoadedImage(img);
    };
    img.src = sourceImageUrl;
  }, [sourceImageUrl]);

  // Preload swatch texture for any used film code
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

  // Render Composite Canvas (reusable for live preview AND clean export without UI handles)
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

      // 2. Render styled zones into an offscreen buffer if compareMode is active
      const styledCanvas = document.createElement('canvas');
      styledCanvas.width = width;
      styledCanvas.height = height;
      const sctx = styledCanvas.getContext('2d');
      if (!sctx) return;

      sctx.drawImage(loadedImage, 0, 0, width, height);

      zones.forEach((zone) => {
        const film = KCC_FILMS.find((f) => f.code === zone.filmCode);
        if (!film) return;
        const hasShape =
          (zone.kind === 'polygon' && zone.points.length >= 3) ||
          (zone.kind === 'brush' && zone.strokes.length > 0);
        if (!hasShape) return;

        // Build zone mask layer
        const layerCanvas = document.createElement('canvas');
        layerCanvas.width = width;
        layerCanvas.height = height;
        const lctx = layerCanvas.getContext('2d');
        if (!lctx) return;

        // Draw Mask Shape
        lctx.fillStyle = '#FFFFFF';
        lctx.strokeStyle = '#FFFFFF';
        if (zone.kind === 'polygon') {
          lctx.beginPath();
          zone.points.forEach((pt, idx) => {
            const px = pt.x * width;
            const py = pt.y * height;
            if (idx === 0) lctx.moveTo(px, py);
            else lctx.lineTo(px, py);
          });
          lctx.closePath();
          lctx.fill();
        } else {
          lctx.lineCap = 'round';
          lctx.lineJoin = 'round';
          zone.strokes.forEach((stroke) => {
            if (stroke.points.length === 0) return;
            lctx.lineWidth = stroke.radius * width * 2;
            lctx.beginPath();
            stroke.points.forEach((pt, idx) => {
              const px = pt.x * width;
              const py = pt.y * height;
              if (idx === 0) lctx.moveTo(px, py);
              else lctx.lineTo(px, py);
            });
            if (stroke.points.length === 1) {
              const p0 = stroke.points[0];
              lctx.arc(p0.x * width, p0.y * height, stroke.radius * width, 0, Math.PI * 2);
              lctx.fill();
            } else {
              lctx.stroke();
            }
          });
        }

        // Fill mask with film texture (source-in)
        lctx.globalCompositeOperation = 'source-in';
        const swatch = swatchImageCache.current.get(film.code);
        if (swatch) {
          const pattern = lctx.createPattern(swatch, 'repeat');
          if (pattern) {
            const matrix = new DOMMatrix();
            const baseTileScale = (width / 1200) * 0.72 * zone.scale;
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

        // Preserve original lighting & shadows subtly via multiply pass
        const shadeCanvas = document.createElement('canvas');
        shadeCanvas.width = width;
        shadeCanvas.height = height;
        const shctx = shadeCanvas.getContext('2d');
        if (shctx) {
          shctx.filter = 'grayscale(100%) brightness(1.16) contrast(1.08)';
          shctx.drawImage(loadedImage, 0, 0, width, height);
          shctx.filter = 'none';

          lctx.globalCompositeOperation = 'multiply';
          lctx.globalAlpha = 0.42;
          lctx.drawImage(shadeCanvas, 0, 0, width, height);
          lctx.globalAlpha = 1;
        }

        // Composite finished film layer onto styledCanvas
        sctx.save();
        sctx.globalAlpha = zone.intensity;
        sctx.drawImage(layerCanvas, 0, 0);
        sctx.restore();
      });

      // 3. Draw styled result (full or split before/after)
      if (compareMode && showGuides) {
        const splitX = Math.round((splitPct / 100) * width);
        ctx.save();
        ctx.beginPath();
        ctx.rect(splitX, 0, width - splitX, height);
        ctx.clip();
        ctx.drawImage(styledCanvas, 0, 0);
        ctx.restore();

        // Divider line
        ctx.save();
        ctx.strokeStyle = '#FFFDF8';
        ctx.lineWidth = Math.max(3, width * 0.003);
        ctx.beginPath();
        ctx.moveTo(splitX, 0);
        ctx.lineTo(splitX, height);
        ctx.stroke();

        // Badges
        const fontSize = Math.max(14, Math.round(width * 0.015));
        ctx.font = `700 ${fontSize}px "Noto Sans KR", sans-serif`;
        ctx.fillStyle = 'rgba(24, 24, 27, 0.8)';
        ctx.fillRect(16, 16, fontSize * 4.4, fontSize * 2);
        ctx.fillStyle = '#FFFDF8';
        ctx.fillText('시공 전', 28, 16 + fontSize * 1.35);

        ctx.fillStyle = 'rgba(220, 153, 59, 0.95)';
        ctx.fillRect(width - fontSize * 4.8 - 16, 16, fontSize * 4.8, fontSize * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText('시공 후', width - fontSize * 4.8 - 4, 16 + fontSize * 1.35);
        ctx.restore();
      } else {
        ctx.drawImage(styledCanvas, 0, 0);
      }

      if (!showGuides) return;

      // 4. Draw interactive editing outlines & draggable corner handles
      zones.forEach((zone) => {
        const isSelected = zone.id === selectedZoneId;
        if (zone.kind === 'polygon' && zone.points.length >= 3) {
          ctx.save();
          ctx.beginPath();
          zone.points.forEach((pt, idx) => {
            const px = pt.x * width;
            const py = pt.y * height;
            if (idx === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          });
          ctx.closePath();
          ctx.strokeStyle = isSelected ? '#DC993B' : 'rgba(255, 253, 248, 0.75)';
          ctx.lineWidth = isSelected ? Math.max(3, width * 0.003) : Math.max(1.5, width * 0.0016);
          ctx.setLineDash(isSelected ? [] : [8, 6]);
          ctx.stroke();

          if (isSelected) {
            const r = Math.max(8, width * 0.0085);
            zone.points.forEach((pt) => {
              ctx.beginPath();
              ctx.arc(pt.x * width, pt.y * height, r, 0, Math.PI * 2);
              ctx.fillStyle = '#FFFDF8';
              ctx.fill();
              ctx.lineWidth = 3;
              ctx.strokeStyle = '#DC993B';
              ctx.setLineDash([]);
              ctx.stroke();
            });
          }
          ctx.restore();
        }
      });

      // 5. Draw active polygon draft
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

      // 6. Draw active rectangle draft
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
    [loadedImage, zones, selectedZoneId, draftPolygon, rectStart, rectCurrent, compareMode, splitPct, swatchLoadTick]
  );

  // Trigger canvas redraw whenever state updates
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    renderComposite(ctx, canvasDims.width, canvasDims.height, true);
  }, [renderComposite, canvasDims]);

  // Helper: normalize pointer coordinates on canvas
  const getNormalizedPoint = (e: React.PointerEvent<HTMLCanvasElement>): Point => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)),
      y: Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)),
    };
  };

  // Point-in-polygon check for clicking an existing zone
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

  const commitDraftPolygon = useCallback(
    (pointsToCommit: Point[]) => {
      if (pointsToCommit.length < 3) {
        onToast('영역을 만들려면 최소 3개 이상의 꼭짓점을 찍어주세요.');
        return;
      }
      const newId = `zone-${Date.now()}`;
      const newZone: StylingZone = {
        id: newId,
        label: `시공 영역 ${zones.length + 1}`,
        filmCode: activeFilmCode,
        kind: 'polygon',
        points: pointsToCommit,
        strokes: [],
        scale: 1,
        rotation: 0,
        intensity: 0.88,
      };
      setZones((prev) => [...prev, newZone]);
      setSelectedZoneId(newId);
      setDraftPolygon([]);
      onToast(`${newZone.label}에 ${activeFilmCode} 필름이 적용되었습니다!`);
    },
    [zones.length, activeFilmCode, onToast]
  );

  // Canvas Pointer Handlers (Mouse + Touch unified)
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (compareMode) return;
    const pt = getNormalizedPoint(e);
    e.currentTarget.setPointerCapture(e.pointerId);

    // 1. Check if grabbing a corner handle of currently selected polygon zone
    if (selectedZone && selectedZone.kind === 'polygon' && draftPolygon.length === 0) {
      const hitRadius = 0.032;
      const handleIdx = selectedZone.points.findIndex(
        (p) => Math.hypot(p.x - pt.x, p.y - pt.y) < hitRadius
      );
      if (handleIdx !== -1) {
        setDraggingHandle({ zoneId: selectedZone.id, pointIndex: handleIdx });
        return;
      }
    }

    if (toolMode === 'polygon') {
      // If clicking near the first point with >=3 points, close polygon automatically
      if (draftPolygon.length >= 3) {
        const first = draftPolygon[0];
        if (Math.hypot(first.x - pt.x, first.y - pt.y) < 0.035) {
          commitDraftPolygon(draftPolygon);
          return;
        }
      }
      setDraftPolygon((prev) => [...prev, pt]);
    } else if (toolMode === 'rect') {
      setRectStart(pt);
      setRectCurrent(pt);
    } else if (toolMode === 'brush') {
      setIsDrawingBrush(true);
      const radiusNorm = brushSize / 1000;
      if (selectedZone && selectedZone.kind === 'brush') {
        setZones((prev) =>
          prev.map((z) =>
            z.id === selectedZone.id
              ? { ...z, strokes: [...z.strokes, { points: [pt], radius: radiusNorm }] }
              : z
          )
        );
      } else {
        const newId = `zone-${Date.now()}`;
        const newZone: StylingZone = {
          id: newId,
          label: `브러시 영역 ${zones.length + 1}`,
          filmCode: activeFilmCode,
          kind: 'brush',
          points: [],
          strokes: [{ points: [pt], radius: radiusNorm }],
          scale: 1,
          rotation: 0,
          intensity: 0.88,
        };
        setZones((prev) => [...prev, newZone]);
        setSelectedZoneId(newId);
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
          const nextPts = z.points.map((p, i) => (i === draggingHandle.pointIndex ? pt : p));
          return { ...z, points: nextPts };
        })
      );
      return;
    }

    if (toolMode === 'rect' && rectStart) {
      setRectCurrent(pt);
      return;
    }

    if (toolMode === 'brush' && isDrawingBrush && selectedZoneId) {
      setZones((prev) =>
        prev.map((z) => {
          if (z.id !== selectedZoneId || z.kind !== 'brush' || z.strokes.length === 0) return z;
          const nextStrokes = [...z.strokes];
          const last = nextStrokes[nextStrokes.length - 1];
          nextStrokes[nextStrokes.length - 1] = { ...last, points: [...last.points, pt] };
          return { ...z, strokes: nextStrokes };
        })
      );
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
        // Small tap -> select an existing polygon zone underneath
        const pt = getNormalizedPoint(e);
        const hit = [...zones].reverse().find((z) => z.kind === 'polygon' && isPointInPolygon(pt, z.points));
        if (hit) {
          setSelectedZoneId(hit.id);
          setActiveFilmCode(hit.filmCode);
        }
      }
      setRectStart(null);
      setRectCurrent(null);
      return;
    }

    if (isDrawingBrush) {
      setIsDrawingBrush(false);
    }
  };

  // Selecting a swatch applies it immediately to the currently selected zone!
  const handleSelectSwatch = (code: string) => {
    setActiveFilmCode(code);
    ensureSwatchLoaded(code);
    if (selectedZoneId) {
      setZones((prev) => prev.map((z) => (z.id === selectedZoneId ? { ...z, filmCode: code } : z)));
    }
  };

  // Upload local photo (PC or Mobile gallery/camera input)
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
        onToast('사진이 불러와졌습니다! 시공할 영역을 드래그하거나 꼭짓점을 찍어 필름을 입혀보세요.');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Live Camera Modal Logic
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
        setCameraError('이 브라우저에서는 실시간 카메라 접근이 제한되어 있습니다. 아래 기본 카메라 버튼으로 촬영해 주세요.');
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
    setCameraOpen(false);
    onToast('촬영 완료! 이제 필름을 적용할 영역을 지정해보세요.');
  };

  // Generate clean export image WITH bottom Horang Film + Film Code legend strip
  const generateExportDataUrl = useCallback((): string | null => {
    if (!loadedImage) return null;
    const footerH = 74;
    const out = document.createElement('canvas');
    out.width = canvasDims.width;
    out.height = canvasDims.height + footerH;
    const octx = out.getContext('2d');
    if (!octx) return null;

    // Render clean composite (no UI dashed lines or handles)
    renderComposite(octx, canvasDims.width, canvasDims.height, false);

    // Draw sleek Horang Film info footer bar on exported image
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

  // Build KakaoTalk message from current styling state
  const buildStylingKakaoMessage = () => {
    const zoneLines =
      zones.length > 0
        ? zones.map((z) => {
            const f = KCC_FILMS.find((item) => item.code === z.filmCode);
            return `  - ${z.label}: ${z.filmCode}${f ? ` (${f.nameKo} / ${f.series})` : ''}`;
          })
        : ['  - (선택 필름: ' + activeFilmCode + ')'];

    return [
      '[호랑필름 셀프 스타일링 오픈카톡 상담]',
      `• 시공 희망 부위: ${consultPart}`,
      `• 지역 및 평형대: ${consultArea.trim() || '상담 시 안내 예정'}`,
      '• 셀프 스타일링 적용 필름:',
      ...zoneLines,
      consultMemo.trim() ? `• 추가 메모: ${consultMemo.trim()}` : null,
      '',
      '방금 호랑필름 홈페이지에서 셀프 스타일링한 이미지를 저장했습니다. 사진 첨부드리오니 맞춤 견적 부탁드립니다!',
    ]
      .filter(Boolean)
      .join('\n');
  };

  const openKakaoConsultModal = () => {
    const preview = generateExportDataUrl();
    setExportPreviewUrl(preview);
    setKakaoModalOpen(true);
  };

  const handleSendToKakao = async () => {
    // 1. Download styled image so user can attach it immediately in KakaoTalk
    if (exportPreviewUrl) {
      const codes = Array.from(new Set(zones.map((z) => z.filmCode))).join('-') || 'preview';
      const link = document.createElement('a');
      link.download = `horang-styling-${codes}.png`;
      link.href = exportPreviewUrl;
      link.click();
    }

    // 2. Copy consultation text
    const msg = buildStylingKakaoMessage();
    try {
      await navigator.clipboard.writeText(msg);
    } catch {
      // ignore
    }

    onToast('스타일링 이미지 저장 & 필름 품번 복사 완료! 오픈카톡에 사진과 내용을 붙여넣어 주세요.');
    window.open(SOCIAL_LINKS.kakao, '_blank', 'noopener,noreferrer');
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
      // User cancelled share sheet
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
              시공할 주방·방문·가구 사진을 직접 첨부하거나 휴대폰 카메라로 찍어보세요.
              원하는 영역을 지정하고 KCC 필름을 누르면 실시간으로 입혀지며, 완성된 시안을 바로 오픈카톡으로 보낼 수 있습니다.
            </p>
          </div>

          {/* Primary Photo Upload & Camera Triggers */}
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

      {/* Main Two-Column Studio Workspace */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 py-7 sm:py-10">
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
          {/* =============================================================== */}
          {/* LEFT COLUMN (7 cols): CANVAS STAGE + TOOLING + ZONE CONTROLS    */}
          {/* =============================================================== */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-4">
            {/* Tool Mode Bar */}
            <div className="bg-white rounded-2xl p-3 sm:p-4 border border-ink-line shadow-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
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
                    <span>모서리 점 찍기</span>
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
                    <span>사각형 드래그</span>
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
                    <span>자유 브러시</span>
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
                    onClick={() => {
                      if (draftPolygon.length > 0) {
                        setDraftPolygon((prev) => prev.slice(0, -1));
                      } else if (zones.length > 0) {
                        setZones((prev) => prev.slice(0, -1));
                      }
                    }}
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

              {/* Contextual Help Guide & Draft Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs bg-amber-soft/75 text-ink-warm px-3.5 py-2.5 rounded-xl border border-amber-horang/25">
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
                ) : toolMode === 'polygon' ? (
                  <>
                    <span className="break-keep">
                      <strong>사용법:</strong> 필름을 입힐 문·가구·싱크대의 모서리를 차례로 터치/클릭한 뒤{' '}
                      <strong>[영역 완성]</strong>을 누르세요. (완성 후 흰 점을 드래그해 미세 조정 가능!)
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
                    <strong>사용법:</strong> 사진 위에서 필름을 입힐 범위를 드래그하세요. 생성된 4개 꼭짓점을
                    끌어 원근감에 맞게 자유롭게 맞출 수 있습니다.
                  </span>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-3 w-full">
                    <span>
                      <strong>사용법:</strong> 손가락이나 마우스로 필름을 입힐 부분을 칠해보세요.
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-bold">브러시 크기</span>
                      <input
                        type="range"
                        min={10}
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
            </div>

            {/* Selected Zone Fine-Tuning Controls */}
            {selectedZone && (
              <div className="bg-white rounded-2xl p-4 border border-ink-line shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-ink-line">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-amber-horang text-white text-xs font-bold">
                      선택 영역 조정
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
                    <span className="font-bold text-ink-slate w-20 shrink-0">패턴 크기</span>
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
                    <span className="font-bold text-ink-charcoal w-9 text-right">
                      {selectedZone.scale.toFixed(1)}x
                    </span>
                  </label>

                  <label className="flex items-center gap-3">
                    <span className="font-bold text-ink-slate w-20 shrink-0">필름 선명도</span>
                    <input
                      type="range"
                      min={0.55}
                      max={1}
                      step={0.02}
                      value={selectedZone.intensity}
                      onChange={(e) =>
                        setZones((prev) =>
                          prev.map((z) =>
                            z.id === selectedZone.id ? { ...z, intensity: Number(e.target.value) } : z
                          )
                        )
                      }
                      className="flex-1 accent-amber-horang"
                    />
                    <span className="font-bold text-ink-charcoal w-9 text-right">
                      {Math.round(selectedZone.intensity * 100)}%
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

          {/* =============================================================== */}
          {/* RIGHT COLUMN (5 cols): SWATCH BROWSER & APPLIED ZONES LIST      */}
          {/* =============================================================== */}
          <div className="lg:col-span-5 xl:col-span-4 space-y-4">
            {/* Applied Zones Manager (like KCC Styling's Upper/Lower/Tall picker) */}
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
                    onToast('사진 위에서 새 영역을 지정해 주세요!');
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-soft text-amber-deep text-[11px] font-bold hover:bg-amber-horang hover:text-white transition-colors"
                >
                  <Plus className="w-3 h-3" />
                  <span>새 영역 추가</span>
                </button>
              </div>

              {zones.length === 0 ? (
                <p className="text-xs text-ink-muted bg-cream-paper rounded-xl p-3.5 text-center break-keep">
                  아직 지정된 영역이 없습니다. 왼쪽 사진에서 시공할 부위를 드래그하거나 모서리를 찍어보세요.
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
                      ? `클릭 시 [${selectedZone.label}]에 바로 적용됩니다`
                      : '새로 지정할 영역에 적용될 필름을 선택하세요'}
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

      {/* ================================================================= */}
      {/* MODAL 1: LIVE CAMERA CAPTURE MODAL (MOBILE & PC WEBCAM)           */}
      {/* ================================================================= */}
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
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover"
                    />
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

      {/* ================================================================= */}
      {/* MODAL 2: STYLING -> OPEN KAKAOTALK CONSULTATION MODAL             */}
      {/* ================================================================= */}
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
              아래 버튼을 누르면 <strong>필름 품번이 표기된 완성 이미지가 자동 저장</strong>되고,
              <strong> 상담 메시지가 클립보드에 복사</strong>된 뒤 호랑필름 오픈카톡이 바로 열립니다.
            </p>

            {/* Preview Thumbnail */}
            {exportPreviewUrl && (
              <div className="rounded-2xl overflow-hidden border border-ink-line mb-4 bg-ink-charcoal">
                <img
                  src={exportPreviewUrl}
                  alt="셀프 스타일링 완성 시안 미리보기"
                  className="w-full h-auto max-h-56 object-contain mx-auto"
                />
              </div>
            )}

            {/* Quick Optional Consultation Fields */}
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

            {/* Action Buttons */}
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleSendToKakao}
                className="w-full py-3.5 rounded-xl bg-[#FEE500] hover:bg-[#F5DC00] text-[#181600] font-extrabold text-sm shadow-md flex items-center justify-center gap-2 border border-[#E5CC00] transition-all"
              >
                <MessageCircle className="w-4 h-4 fill-current" />
                <span>시안 저장 + 내용 복사 후 오픈카톡 열기</span>
                <ExternalLink className="w-4 h-4" />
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
