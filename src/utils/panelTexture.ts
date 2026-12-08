import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter, SRGBColorSpace } from 'three';

export interface PanelLabelSpec {
  title: string;
  accentHex: string;
  bgPrimaryHex?: string;
  bgSecondaryHex?: string;
  textHex?: string;
  aspect: number; // panel world width / height (iw / ih)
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
 * Draws crisp, formal serif section heading typography onto a 100% SOLID OPAQUE
 * richly colored card using the exact 11-color Doomsday palette:
 * #050606, #152416, #1D761C, #585855, #DBD8CC, #78461B, #B07D37, #71826A, #38A88E, #07C894, #41D54B
 */
export function drawPanelLabelCanvas(
  canvas: HTMLCanvasElement,
  spec: PanelLabelSpec
): void {
  const baseH = 768;
  const clampedAspect = Math.min(1.5, Math.max(0.7, spec.aspect || 1));
  const width = Math.round(baseH * clampedAspect);
  const height = baseH;

  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const padX = Math.round(width * 0.1);
  const padY = Math.round(height * 0.1);

  const primary = spec.bgPrimaryHex || '#1D761C';
  const secondary = spec.bgSecondaryHex || '#152416';
  const textColor = spec.textHex || '#DBD8CC';

  // 100% SOLID OPAQUE colored card background (zero transparency!)
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, primary);
  bgGrad.addColorStop(0.55, primary);
  bgGrad.addColorStop(1, secondary);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Rich subtle architectural radial depth sheen across the solid color surface
  const sheen = ctx.createRadialGradient(
    width * 0.34,
    height * 0.28,
    width * 0.04,
    width * 0.5,
    height * 0.5,
    width * 0.85
  );
  sheen.addColorStop(0, 'rgba(219, 216, 204, 0.18)');
  sheen.addColorStop(0.55, 'rgba(5, 6, 6, 0.04)');
  sheen.addColorStop(1, 'rgba(5, 6, 6, 0.42)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, width, height);

  // Subtle geometric architectural diagonal facet lines for luxury tactile depth
  ctx.strokeStyle = 'rgba(219, 216, 204, 0.09)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, height * 0.22);
  ctx.lineTo(width * 0.22, 0);
  ctx.moveTo(width * 0.78, height);
  ctx.lineTo(width, height * 0.78);
  ctx.stroke();

  // Crisp inner architectural double hairline frame
  const inset = Math.round(Math.min(width, height) * 0.055);
  ctx.strokeStyle = 'rgba(219, 216, 204, 0.46)';
  ctx.lineWidth = 2.2;
  ctx.strokeRect(inset, inset, width - inset * 2, height - inset * 2);

  const inset2 = inset + 10;
  ctx.strokeStyle = 'rgba(5, 6, 6, 0.32)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(inset2, inset2, width - inset2 * 2, height - inset2 * 2);

  // Precision glowing corner brackets in Doomsday accent color
  const tick = Math.round(Math.min(width, height) * 0.058);
  ctx.strokeStyle = spec.accentHex;
  ctx.lineWidth = 4.5;
  ctx.shadowColor = 'rgba(5, 6, 6, 0.45)';
  ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.moveTo(inset, inset + tick);
  ctx.lineTo(inset, inset);
  ctx.lineTo(inset + tick, inset);

  ctx.moveTo(width - inset - tick, inset);
  ctx.lineTo(width - inset, inset);
  ctx.lineTo(width - inset, inset + tick);

  ctx.moveTo(inset, height - inset - tick);
  ctx.lineTo(inset, height - inset);
  ctx.lineTo(inset + tick, height - inset);

  ctx.moveTo(width - inset - tick, height - inset);
  ctx.lineTo(width - inset, height - inset);
  ctx.lineTo(width - inset, height - inset - tick);
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Centered formal serif section heading (only heading, zero clutter)
  const maxTextWidth = width - padX * 2;
  let titleFontSize = Math.round(Math.min(width * 0.128, height * 0.128));
  ctx.font = `700 ${titleFontSize}px "Playfair Display", Georgia, serif`;
  let titleLines = wrapText(ctx, spec.title, maxTextWidth, 2);

  while (
    titleFontSize > 44 &&
    titleLines.some((line) => ctx.measureText(line).width > maxTextWidth)
  ) {
    titleFontSize -= 4;
    ctx.font = `700 ${titleFontSize}px "Playfair Display", Georgia, serif`;
    titleLines = wrapText(ctx, spec.title, maxTextWidth, 2);
  }

  const lineHeight = Math.round(titleFontSize * 1.16);
  const blockHeight = titleLines.length * lineHeight;
  const startY = Math.round(height * 0.37 - blockHeight / 2);

  // Bold ornamental rules above & below the heading
  const ruleW = Math.round(width * 0.24);
  const ruleTopY = startY - Math.round(padY * 0.36);
  const ruleBotY = startY + blockHeight + Math.round(padY * 0.28);

  ctx.strokeStyle = spec.accentHex;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(width / 2 - ruleW / 2, ruleTopY);
  ctx.lineTo(width / 2 + ruleW / 2, ruleTopY);
  ctx.moveTo(width / 2 - ruleW / 2, ruleBotY);
  ctx.lineTo(width / 2 + ruleW / 2, ruleBotY);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = textColor;
  ctx.shadowColor = 'rgba(5, 6, 6, 0.55)';
  ctx.shadowBlur = 16;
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
  drawPanelLabelCanvas(canvas, spec);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  texture.anisotropy = Math.min(16, Math.max(1, maxAnisotropy));
  texture.needsUpdate = true;
  return { texture, canvas };
}
