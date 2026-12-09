import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter, SRGBColorSpace } from 'three';

export interface PanelLabelSpec {
  id?: string;
  title: string;
  accentHex: string;
  bgPrimaryHex?: string;
  bgSecondaryHex?: string;
  textHex?: string;
  imageSrc?: string;
  aspect: number; // panel world width / height (iw / ih)
}

interface HeroCropConfig {
  mode: 'cover' | 'contain-wide';
  focalX: number; // 0..1
  focalY: number; // 0..1
  zoom: number;
}

// Bespoke per-character framing so every hero is heroically visible inside the dark full-bleed square
const HERO_CROP_BY_ID: Record<string, HeroCropConfig> = {
  'participant-details': { mode: 'cover', focalX: 0.5, focalY: 0.16, zoom: 1.24 },
  'event-timeline': { mode: 'cover', focalX: 0.5, focalY: 0.24, zoom: 1.1 },
  'assigned-volunteers': { mode: 'cover', focalX: 0.5, focalY: 0.2, zoom: 1.06 },
  'food-coupons': { mode: 'cover', focalX: 0.52, focalY: 0.26, zoom: 1.14 },
  'judges-panel': { mode: 'cover', focalX: 0.47, focalY: 0.6, zoom: 1.18 },
  'pitching-slots': { mode: 'cover', focalX: 0.5, focalY: 0.48, zoom: 1.06 },
  'help-desk': { mode: 'contain-wide', focalX: 0.5, focalY: 0.34, zoom: 1.0 },
};

const imageCache = new Map<string, HTMLImageElement>();

function loadCachedImage(src: string, onLoad: (img: HTMLImageElement) => void): HTMLImageElement | null {
  const existing = imageCache.get(src);
  if (existing && existing.complete && existing.naturalWidth > 0) {
    return existing;
  }

  const img = existing ?? new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    imageCache.set(src, img);
    onLoad(img);
  };
  if (!existing) {
    imageCache.set(src, img);
    img.src = src;
  }
  return null;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

/**
 * Draws a 100% SOLID DARK OPAQUE full-bleed Avengers square card with formal Cinzel typography,
 * rich obsidian-black depth, and clean spacing for the on-square EXPLORE CTA.
 */
export function drawPanelLabelCanvas(
  canvas: HTMLCanvasElement,
  spec: PanelLabelSpec,
  heroImage?: HTMLImageElement | null
): void {
  const baseH = 840;
  const clampedAspect = Math.min(1.5, Math.max(0.7, spec.aspect || 1));
  const width = Math.round(baseH * clampedAspect);
  const height = baseH;

  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Deep solid opaque obsidian base (#040505)
  ctx.fillStyle = '#040505';
  ctx.fillRect(0, 0, width, height);

  const img = heroImage ?? (spec.imageSrc ? imageCache.get(spec.imageSrc) : null);
  const crop = (spec.id && HERO_CROP_BY_ID[spec.id]) || {
    mode: 'cover' as const,
    focalX: 0.5,
    focalY: 0.3,
    zoom: 1.05,
  };

  if (img && img.complete && img.naturalWidth > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, width, height);
    ctx.clip();

    if (crop.mode === 'contain-wide') {
      // Wide Avengers Help Desk squad: fit every single hero horizontally edge-to-edge on deep dark backdrop
      const coverScale = Math.max(width / img.naturalWidth, height / img.naturalHeight);
      const bgW = img.naturalWidth * coverScale;
      const bgH = img.naturalHeight * coverScale;
      ctx.save();
      ctx.filter = 'blur(22px) brightness(0.26)';
      ctx.drawImage(img, (width - bgW) * 0.5, (height - bgH) * 0.5, bgW, bgH);
      ctx.restore();

      const drawW = width;
      const drawH = (img.naturalHeight / img.naturalWidth) * drawW;
      const drawY = Math.round(height * 0.34 - drawH * 0.5);
      ctx.drawImage(img, 0, Math.max(16, drawY), drawW, drawH);

      const topSeamY = Math.max(16, drawY);
      const topFade = ctx.createLinearGradient(0, topSeamY, 0, topSeamY + 38);
      topFade.addColorStop(0, 'rgba(4, 5, 5, 0.92)');
      topFade.addColorStop(1, 'rgba(4, 5, 5, 0)');
      ctx.fillStyle = topFade;
      ctx.fillRect(0, topSeamY, width, 38);

      const botSeamY = topSeamY + drawH;
      const botFade = ctx.createLinearGradient(0, botSeamY - 48, 0, botSeamY + 14);
      botFade.addColorStop(0, 'rgba(4, 5, 5, 0)');
      botFade.addColorStop(1, 'rgba(4, 5, 5, 0.98)');
      ctx.fillStyle = botFade;
      ctx.fillRect(0, botSeamY - 48, width, 62);
    } else {
      const imgRatio = img.naturalWidth / img.naturalHeight;
      const boxRatio = width / height;
      let drawW = width;
      let drawH = height;

      if (imgRatio > boxRatio) {
        drawH = height * crop.zoom;
        drawW = drawH * imgRatio;
      } else {
        drawW = width * crop.zoom;
        drawH = drawW / imgRatio;
      }

      const maxShiftX = Math.max(0, drawW - width);
      const maxShiftY = Math.max(0, drawH - height);
      const offsetX = -maxShiftX * crop.focalX;
      const offsetY = -maxShiftY * crop.focalY;

      ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
    }

    // Rich dark moody cinema grade & deep perimeter vignette so squares read unmistakably dark & authoritative
    ctx.fillStyle = 'rgba(4, 6, 5, 0.24)';
    ctx.fillRect(0, 0, width, height);

    const topShade = ctx.createLinearGradient(0, 0, 0, height * 0.22);
    topShade.addColorStop(0, 'rgba(4, 5, 5, 0.72)');
    topShade.addColorStop(1, 'rgba(4, 5, 5, 0)');
    ctx.fillStyle = topShade;
    ctx.fillRect(0, 0, width, height * 0.22);

    const lowerStart = height * 0.48;
    const lowerGrad = ctx.createLinearGradient(0, lowerStart, 0, height);
    lowerGrad.addColorStop(0, 'rgba(4, 5, 5, 0)');
    lowerGrad.addColorStop(0.28, 'rgba(4, 5, 5, 0.78)');
    lowerGrad.addColorStop(0.56, 'rgba(4, 5, 5, 0.95)');
    lowerGrad.addColorStop(1, 'rgba(4, 5, 5, 1.0)');
    ctx.fillStyle = lowerGrad;
    ctx.fillRect(0, lowerStart, width, height - lowerStart);

    ctx.restore();
  }

  // Crisp architectural corner ticks directly on the dark square border
  const cornerInset = 18;
  const tick = 36;
  ctx.strokeStyle = spec.accentHex || '#41D54B';
  ctx.lineWidth = 3.5;
  ctx.shadowColor = 'rgba(4, 5, 5, 0.95)';
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.moveTo(cornerInset, cornerInset + tick);
  ctx.lineTo(cornerInset, cornerInset);
  ctx.lineTo(cornerInset + tick, cornerInset);

  ctx.moveTo(width - cornerInset - tick, cornerInset);
  ctx.lineTo(width - cornerInset, cornerInset);
  ctx.lineTo(width - cornerInset, cornerInset + tick);

  ctx.moveTo(cornerInset, height - cornerInset - tick);
  ctx.lineTo(cornerInset, height - cornerInset);
  ctx.lineTo(cornerInset + tick, height - cornerInset);

  ctx.moveTo(width - cornerInset - tick, height - cornerInset);
  ctx.lineTo(width - cornerInset, height - cornerInset);
  ctx.lineTo(width - cornerInset, height - cornerInset - tick);
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Formal Cinzel uppercase heading positioned cleanly above the on-square EXPLORE button
  const padX = Math.round(width * 0.08);
  const maxTextWidth = width - padX * 2;
  const upperTitle = spec.title.toUpperCase();
  let titleFontSize = Math.round(Math.min(width * 0.088, height * 0.084));
  ctx.font = `700 ${titleFontSize}px "Cinzel", Georgia, serif`;
  let titleLines = wrapText(ctx, upperTitle, maxTextWidth, 2);

  while (
    titleFontSize > 34 &&
    titleLines.some((line) => ctx.measureText(line).width > maxTextWidth)
  ) {
    titleFontSize -= 4;
    ctx.font = `700 ${titleFontSize}px "Cinzel", Georgia, serif`;
    titleLines = wrapText(ctx, upperTitle, maxTextWidth, 2);
  }

  const lineHeight = Math.round(titleFontSize * 1.16);
  const blockHeight = titleLines.length * lineHeight;
  const startY = Math.round(height * 0.69 - blockHeight / 2);

  // Subtle formal hairline accent rule above title
  const ruleW = Math.round(width * 0.16);
  ctx.strokeStyle = spec.accentHex || '#41D54B';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(width / 2 - ruleW / 2, startY - 18);
  ctx.lineTo(width / 2 + ruleW / 2, startY - 18);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#F2F0E8';
  ctx.shadowColor = 'rgba(4, 5, 5, 1)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 3;

  titleLines.forEach((line, idx) => {
    ctx.fillText(line, width / 2, startY + idx * lineHeight);
  });

  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
}

export function createPanelLabelTexture(
  spec: PanelLabelSpec,
  maxAnisotropy: number
): { texture: CanvasTexture; canvas: HTMLCanvasElement } {
  const canvas = document.createElement('canvas');
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  texture.anisotropy = Math.min(16, Math.max(1, maxAnisotropy));

  const cached = spec.imageSrc
    ? loadCachedImage(spec.imageSrc, (loadedImg) => {
        drawPanelLabelCanvas(canvas, spec, loadedImg);
        texture.needsUpdate = true;
      })
    : null;

  drawPanelLabelCanvas(canvas, spec, cached);
  texture.needsUpdate = true;
  return { texture, canvas };
}

export function refreshPanelLabelTexture(
  canvas: HTMLCanvasElement,
  texture: CanvasTexture,
  spec: PanelLabelSpec
): void {
  const cached = spec.imageSrc
    ? loadCachedImage(spec.imageSrc, (loadedImg) => {
        drawPanelLabelCanvas(canvas, spec, loadedImg);
        texture.needsUpdate = true;
      })
    : null;

  drawPanelLabelCanvas(canvas, spec, cached);
  texture.needsUpdate = true;
}

export interface OrganiserPanelSpec {
  logoSrc: string;
  name: string;
  subtitle: string;
  accentHex?: string;
  aspect: number; // natural width / height ratio for each organiser panel
}

/**
 * Creates a 100% solid dark obsidian architectural plaque displaying an official organiser's
 * background-removed transparent logo in its natural non-square proportion.
 */
export function createOrganiserPanelTexture(
  spec: OrganiserPanelSpec,
  maxAnisotropy: number
): { texture: CanvasTexture; canvas: HTMLCanvasElement } {
  const baseH = 420;
  const clampedAspect = Math.min(2.6, Math.max(1.25, spec.aspect || 1.8));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(baseH * clampedAspect);
  canvas.height = baseH;

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  texture.anisotropy = Math.min(16, Math.max(1, maxAnisotropy));

  const draw = (logoImg?: HTMLImageElement | null) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    const accent = spec.accentHex || '#41D54B';

    // 100% opaque deep obsidian dark card surface (prevents any tunnel strips bleeding through)
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#050806');
    grad.addColorStop(0.5, '#09100A');
    grad.addColorStop(1, '#040505');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle radial spotlight illuminating the transparent organiser logo
    const spot = ctx.createRadialGradient(w * 0.5, h * 0.5, 16, w * 0.5, h * 0.5, w * 0.48);
    spot.addColorStop(0, 'rgba(65, 213, 75, 0.14)');
    spot.addColorStop(0.65, 'rgba(7, 200, 148, 0.04)');
    spot.addColorStop(1, 'rgba(4, 5, 5, 0)');
    ctx.fillStyle = spot;
    ctx.fillRect(0, 0, w, h);

    // Formal hairline perimeter frame + corner accents
    ctx.strokeStyle = 'rgba(219, 216, 204, 0.24)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(12, 12, w - 24, h - 24);

    ctx.fillStyle = accent;
    ctx.fillRect(12, 12, w - 24, 4);
    ctx.fillRect(12, h - 16, w - 24, 4);

    // Formal top kicker
    ctx.font = '600 18px "Manrope", system-ui, sans-serif';
    ctx.fillStyle = '#B07D37';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('OFFICIAL ORGANISER', w / 2, 30);

    // Crisp background-removed organiser logo centered cleanly with generous padding
    if (logoImg && logoImg.complete && logoImg.naturalWidth > 0) {
      const maxW = w - 110;
      const maxH = h - 165;
      const scale = Math.min(maxW / logoImg.naturalWidth, maxH / logoImg.naturalHeight);
      const dw = logoImg.naturalWidth * scale;
      const dh = logoImg.naturalHeight * scale;
      ctx.drawImage(logoImg, (w - dw) / 2, 68 + (maxH - dh) / 2, dw, dh);
    }

    // Formal bottom organiser subtitle
    ctx.font = '600 20px "Cinzel", Georgia, serif';
    ctx.fillStyle = '#DBD8CC';
    ctx.textBaseline = 'bottom';
    ctx.fillText(spec.subtitle.toUpperCase(), w / 2, h - 28);
  };

  const cached = loadCachedImage(spec.logoSrc, (loadedImg) => {
    draw(loadedImg);
    texture.needsUpdate = true;
  });
  draw(cached);
  texture.needsUpdate = true;

  return { texture, canvas };
}
