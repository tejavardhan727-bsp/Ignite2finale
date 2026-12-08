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

// Bespoke per-character framing so every hero is heroically visible inside the full-bleed 1:1 square
const HERO_CROP_BY_ID: Record<string, HeroCropConfig> = {
  // Mr. Fantastic: zoom in past black margins & bottom comic label so Reed Richards fills the square cleanly
  'participant-details': { mode: 'cover', focalX: 0.5, focalY: 0.16, zoom: 1.24 },
  // Dr. Strange: showcase mystic arms & glowing portals symmetrically
  'event-timeline': { mode: 'cover', focalX: 0.5, focalY: 0.24, zoom: 1.1 },
  // Spider-Man: dynamic leaping web-shoot framed cleanly in upper-center
  'assigned-volunteers': { mode: 'cover', focalX: 0.5, focalY: 0.2, zoom: 1.06 },
  // Thor: centered cleanly on Thor's smiling portrait (crops out top-left watermark cleanly)
  'food-coupons': { mode: 'cover', focalX: 0.52, focalY: 0.26, zoom: 1.14 },
  // Dr. Doom: pull focal down to 0.60 so Doom seated on his throne (mask, hood, armor) is prominently visible!
  'judges-panel': { mode: 'cover', focalX: 0.47, focalY: 0.6, zoom: 1.18 },
  // Captain America: pull focal down to 0.48 so Cap's face, "A" helmet, and full star shield are clearly visible!
  'pitching-slots': { mode: 'cover', focalX: 0.5, focalY: 0.48, zoom: 1.06 },
  // Help Desk (Avengers Group): panoramic contain-wide so EVERY Avenger from Black Widow to Hulk is 100% visible!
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
 * Draws a 100% SOLID OPAQUE FULL-BLEED Avengers square photo card (ZERO pasted background color border!)
 * with custom hero cropping, seamless dark title gradient at bottom, and clean room for the on-square EXPLORE button.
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

  // Solid opaque obsidian base (100% opaque while image loads or behind panoramic fit)
  ctx.fillStyle = '#050606';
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
      // Wide group photo (Avengers Help Desk): fit 100% of all 6 heroes edge-to-edge horizontally!
      // Fill atmospheric backdrop behind top/bottom using blurred/darkened image wash so zero hard black stripes appear
      const coverScale = Math.max(width / img.naturalWidth, height / img.naturalHeight);
      const bgW = img.naturalWidth * coverScale;
      const bgH = img.naturalHeight * coverScale;
      ctx.save();
      ctx.filter = 'blur(18px) brightness(0.45)';
      ctx.drawImage(img, (width - bgW) * 0.5, (height - bgH) * 0.5, bgW, bgH);
      ctx.restore();

      const drawW = width;
      const drawH = (img.naturalHeight / img.naturalWidth) * drawW;
      // Place all 6 Avengers prominently in the upper-middle 64% of the square above the title
      const drawY = Math.round(height * 0.35 - drawH * 0.5);
      ctx.drawImage(img, 0, Math.max(12, drawY), drawW, drawH);

      // Smoothly feather the top and bottom seam of the wide group frame into the atmospheric card
      const topSeamY = Math.max(12, drawY);
      const topFade = ctx.createLinearGradient(0, topSeamY, 0, topSeamY + 34);
      topFade.addColorStop(0, 'rgba(5, 6, 6, 0.85)');
      topFade.addColorStop(1, 'rgba(5, 6, 6, 0)');
      ctx.fillStyle = topFade;
      ctx.fillRect(0, topSeamY, width, 34);

      const botSeamY = topSeamY + drawH;
      const botFade = ctx.createLinearGradient(0, botSeamY - 44, 0, botSeamY + 12);
      botFade.addColorStop(0, 'rgba(5, 6, 6, 0)');
      botFade.addColorStop(1, 'rgba(5, 6, 6, 0.96)');
      ctx.fillStyle = botFade;
      ctx.fillRect(0, botSeamY - 44, width, 56);
    } else {
      // Full-bleed edge-to-edge square cover crop with custom hero focal point & zoom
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

    // Subtle cinematic edge vignette for high-contrast typography readability at bottom
    const lowerStart = height * 0.52;
    const lowerGrad = ctx.createLinearGradient(0, lowerStart, 0, height);
    lowerGrad.addColorStop(0, 'rgba(5, 6, 6, 0)');
    lowerGrad.addColorStop(0.32, 'rgba(5, 6, 6, 0.72)');
    lowerGrad.addColorStop(0.62, 'rgba(5, 6, 6, 0.92)');
    lowerGrad.addColorStop(1, 'rgba(5, 6, 6, 0.98)');
    ctx.fillStyle = lowerGrad;
    ctx.fillRect(0, lowerStart, width, height - lowerStart);

    ctx.restore();
  }

  // Razor-thin edge frame accents directly on the photo perimeter (no outer colored card box!)
  const cornerInset = 18;
  const tick = 38;
  ctx.strokeStyle = spec.accentHex || '#41D54B';
  ctx.lineWidth = 4;
  ctx.shadowColor = 'rgba(5, 6, 6, 0.85)';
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

  // Bold formal serif section heading positioned cleanly above the on-square EXPLORE button
  const padX = Math.round(width * 0.08);
  const maxTextWidth = width - padX * 2;
  let titleFontSize = Math.round(Math.min(width * 0.11, height * 0.102));
  ctx.font = `700 ${titleFontSize}px "Playfair Display", Georgia, serif`;
  let titleLines = wrapText(ctx, spec.title, maxTextWidth, 2);

  while (
    titleFontSize > 42 &&
    titleLines.some((line) => ctx.measureText(line).width > maxTextWidth)
  ) {
    titleFontSize -= 4;
    ctx.font = `700 ${titleFontSize}px "Playfair Display", Georgia, serif`;
    titleLines = wrapText(ctx, spec.title, maxTextWidth, 2);
  }

  const lineHeight = Math.round(titleFontSize * 1.12);
  const blockHeight = titleLines.length * lineHeight;
  const startY = Math.round(height * 0.69 - blockHeight / 2);

  // Subtle glowing accent bar above title
  const ruleW = Math.round(width * 0.18);
  ctx.strokeStyle = spec.accentHex || '#41D54B';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(width / 2 - ruleW / 2, startY - 18);
  ctx.lineTo(width / 2 + ruleW / 2, startY - 18);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#DBD8CC';
  ctx.shadowColor = 'rgba(5, 6, 6, 0.98)';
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

export interface HoardingSpec {
  logoSrc: string;
  label: string;
  accentHex?: string;
}

/**
 * Creates a glowing 3D architectural hoarding billboard texture displaying an official organiser logo
 * mounted along the glowing tunnel walls.
 */
export function createOrganiserHoardingTexture(
  spec: HoardingSpec,
  maxAnisotropy: number
): { texture: CanvasTexture; canvas: HTMLCanvasElement } {
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 340;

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

    // Sleek dark obsidian hoarding board with subtle emerald rim glow
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#09110A');
    grad.addColorStop(0.5, '#0D170E');
    grad.addColorStop(1, '#050606');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle radial spotlight behind logo
    const spot = ctx.createRadialGradient(w * 0.5, h * 0.52, 20, w * 0.5, h * 0.52, w * 0.45);
    spot.addColorStop(0, 'rgba(65, 213, 75, 0.16)');
    spot.addColorStop(0.6, 'rgba(7, 200, 148, 0.06)');
    spot.addColorStop(1, 'rgba(5, 6, 6, 0)');
    ctx.fillStyle = spot;
    ctx.fillRect(0, 0, w, h);

    // Architectural hoarding border + glowing top/bottom light strips
    ctx.strokeStyle = 'rgba(219, 216, 204, 0.25)';
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    ctx.fillStyle = accent;
    ctx.fillRect(10, 10, w - 20, 5);
    ctx.fillRect(10, h - 15, w - 20, 5);

    // Top small institutional hoarding eyebrow
    ctx.font = '600 18px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = '#71826A';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('OFFICIAL PARTNER · ORGANISER', w / 2, 30);

    // Crisp organiser logo centered prominently
    if (logoImg && logoImg.complete && logoImg.naturalWidth > 0) {
      const maxW = w - 120;
      const maxH = h - 148;
      const scale = Math.min(maxW / logoImg.naturalWidth, maxH / logoImg.naturalHeight);
      const dw = logoImg.naturalWidth * scale;
      const dh = logoImg.naturalHeight * scale;
      ctx.drawImage(logoImg, (w - dw) / 2, 68 + (maxH - dh) / 2, dw, dh);
    }

    // Bottom clean label
    ctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = '#DBD8CC';
    ctx.textBaseline = 'bottom';
    ctx.fillText(spec.label.toUpperCase(), w / 2, h - 28);
  };

  const cached = loadCachedImage(spec.logoSrc, (loadedImg) => {
    draw(loadedImg);
    texture.needsUpdate = true;
  });
  draw(cached);
  texture.needsUpdate = true;

  return { texture, canvas };
}
