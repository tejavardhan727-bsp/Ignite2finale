import React, { useEffect, useRef, useState } from 'react';

export interface SpiderCursorProps {
  children?: React.ReactNode;
  className?: string;
  onWebDrop?: (item: HTMLElement, zone: HTMLElement | null) => void;
}

interface WebBurst {
  x: number;
  y: number;
  anchorX: number;
  anchorY: number;
  born: number;
  duration: number;
  radius: number;
  spokes: number;
}

interface SilkPoint {
  x: number;
  y: number;
  born: number;
}

/**
 * Interactive Spider-Cursor overlay inspired by Pixel UI's SpiderCursor:
 * - Stylized comic Spider mask cursor with velocity-reactive tilt & spider-sense tingle on interactive hover
 * - Dynamic silk web trail following cursor motion + web-shoot burst on click + swing tether on wheel scroll
 * - Supports hauling `[data-web-drag]` items on a silk thread and dropping into `[data-web-drop]` zones with `onWebDrop`
 */
export const SpiderCursor: React.FC<SpiderCursorProps> = ({
  children,
  className = '',
  onWebDrop,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cursorRef = useRef<HTMLDivElement | null>(null);

  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [isHoveringInteractive, setIsHoveringInteractive] = useState(false);
  const [isWebShooting, setIsWebShooting] = useState(false);
  const [isHauling, setIsHauling] = useState(false);

  const onWebDropRef = useRef(onWebDrop);
  onWebDropRef.current = onWebDrop;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setEnabled(finePointer && !reduced);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const container = containerRef.current;
    const canvas = canvasRef.current;
    const cursorEl = cursorRef.current;
    if (!container || !canvas || !cursorEl) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = window.innerWidth;
    let h = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = container.getBoundingClientRect();
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const pos = { x: w * 0.5, y: h * 0.5 };
    const smoothPos = { x: w * 0.5, y: h * 0.5 };
    const prevPos = { x: w * 0.5, y: h * 0.5 };
    let angleDeg = 0;
    let pointerInside = false;

    const trail: SilkPoint[] = [];
    const bursts: WebBurst[] = [];

    // Scroll swing tether state
    let swingUntil = 0;
    let swingAnchorX = w * 0.5;
    let swingAnchorY = 0;

    // Web-drag hauling state for [data-web-drag] -> [data-web-drop]
    let draggedEl: HTMLElement | null = null;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragPrevTransform = '';
    let dragPrevZ = '';
    let activeDropZone: HTMLElement | null = null;

    const isInteractiveTarget = (target: EventTarget | null): boolean => {
      if (!(target instanceof Element)) return false;
      return Boolean(
        target.closest(
          'button, a, input, select, textarea, [role="button"], [data-web-drag], [data-interactive]'
        )
      );
    };

    const toLocal = (clientX: number, clientY: number) => {
      const rect = container.getBoundingClientRect();
      return {
        x: clientX - rect.left,
        y: clientY - rect.top,
      };
    };

    const spawnWebBurst = (x: number, y: number, radius = 44) => {
      const nearestEdgeX = x < w * 0.5 ? 0 : w;
      const nearestEdgeY = y < h * 0.5 ? 0 : h;
      const pickTop = Math.abs(y - nearestEdgeY) < Math.abs(x - nearestEdgeX);
      bursts.push({
        x,
        y,
        anchorX: pickTop ? x + (x < w * 0.5 ? -90 : 90) : nearestEdgeX,
        anchorY: pickTop ? nearestEdgeY : Math.max(0, y - 90),
        born: performance.now(),
        duration: 680,
        radius,
        spokes: 8,
      });
      if (bursts.length > 8) bursts.shift();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      const loc = toLocal(e.clientX, e.clientY);
      pos.x = loc.x;
      pos.y = loc.y;

      if (!pointerInside) {
        pointerInside = true;
        smoothPos.x = loc.x;
        smoothPos.y = loc.y;
        prevPos.x = loc.x;
        prevPos.y = loc.y;
        setVisible(true);
      }

      const now = performance.now();
      const lastPt = trail[trail.length - 1];
      if (!lastPt || Math.hypot(loc.x - lastPt.x, loc.y - lastPt.y) > 4) {
        trail.push({ x: loc.x, y: loc.y, born: now });
        if (trail.length > 26) trail.shift();
      }

      setIsHoveringInteractive(isInteractiveTarget(e.target));

      // Handle hauling [data-web-drag] item
      if (draggedEl) {
        const dx = e.clientX - dragStartX;
        const dy = e.clientY - dragStartY;
        draggedEl.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(1.03)`;

        // Detect hovered [data-web-drop] zone underneath
        const prevPointerEvents = draggedEl.style.pointerEvents;
        draggedEl.style.pointerEvents = 'none';
        const elBelow = document.elementFromPoint(e.clientX, e.clientY);
        draggedEl.style.pointerEvents = prevPointerEvents;
        activeDropZone = (elBelow?.closest('[data-web-drop]') as HTMLElement | null) ?? null;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      const loc = toLocal(e.clientX, e.clientY);
      pos.x = loc.x;
      pos.y = loc.y;
      setIsWebShooting(true);
      spawnWebBurst(loc.x, loc.y, 46);

      // Check if grabbing a [data-web-drag] element
      const target = e.target as Element | null;
      const draggable = target?.closest('[data-web-drag]') as HTMLElement | null;
      if (draggable && container.contains(draggable)) {
        draggedEl = draggable;
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        dragPrevTransform = draggable.style.transform;
        dragPrevZ = draggable.style.zIndex;
        draggable.style.zIndex = '90';
        setIsHauling(true);
      }
    };

    const onPointerUp = () => {
      setIsWebShooting(false);
      if (draggedEl) {
        const item = draggedEl;
        const zone = activeDropZone;
        item.style.transform = dragPrevTransform;
        item.style.zIndex = dragPrevZ;
        draggedEl = null;
        activeDropZone = null;
        setIsHauling(false);
        onWebDropRef.current?.(item, zone);
      }
    };

    const onPointerLeave = () => {
      pointerInside = false;
      setVisible(false);
    };

    const onWheel = () => {
      if (!pointerInside) return;
      swingUntil = performance.now() + 420;
      swingAnchorX = Math.min(w - 40, Math.max(40, pos.x + (pos.x < w * 0.5 ? 110 : -110)));
      swingAnchorY = 0;
    };

    let rafId = 0;
    const render = (now: number) => {
      // Smooth spring-like cursor follow
      smoothPos.x += (pos.x - smoothPos.x) * 0.36;
      smoothPos.y += (pos.y - smoothPos.y) * 0.36;

      const vx = smoothPos.x - prevPos.x;
      const vy = smoothPos.y - prevPos.y;
      prevPos.x = smoothPos.x;
      prevPos.y = smoothPos.y;

      const targetAngle = Math.max(-28, Math.min(28, vx * 1.45));
      angleDeg += (targetAngle - angleDeg) * 0.22;

      if (cursorEl) {
        cursorEl.style.transform = `translate3d(${smoothPos.x.toFixed(1)}px, ${smoothPos.y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${angleDeg.toFixed(1)}deg)`;
      }

      ctx.clearRect(0, 0, w, h);

      // 1) Velocity silk ribbon trail behind cursor
      const TRAIL_LIFE = 290;
      while (trail.length > 0 && now - trail[0].born > TRAIL_LIFE) {
        trail.shift();
      }
      if (pointerInside && trail.length > 1) {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (let i = 1; i < trail.length; i++) {
          const p0 = trail[i - 1];
          const p1 = trail[i];
          const age = 1 - (now - p1.born) / TRAIL_LIFE;
          const alpha = Math.max(0, age) * 0.62;
          ctx.strokeStyle = `rgba(219, 216, 204, ${alpha.toFixed(3)})`;
          ctx.lineWidth = Math.max(0.7, age * 2.1);
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();

          // Subtle Doomsday emerald silk glint on fast flicks
          if (Math.hypot(vx, vy) > 4.5 && i % 2 === 0) {
            ctx.strokeStyle = `rgba(65, 213, 75, ${(alpha * 0.6).toFixed(3)})`;
            ctx.lineWidth = 0.85;
            ctx.beginPath();
            ctx.moveTo(p0.x + 2, p0.y - 1.5);
            ctx.lineTo(p1.x + 2, p1.y - 1.5);
            ctx.stroke();
          }
        }
        ctx.restore();
      }

      // 2) Active scroll swing web-line anchored overhead
      if (pointerInside && now < swingUntil) {
        const life = (swingUntil - now) / 420;
        ctx.save();
        ctx.strokeStyle = `rgba(219, 216, 204, ${(life * 0.58).toFixed(3)})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(swingAnchorX, swingAnchorY);
        const midX = (swingAnchorX + smoothPos.x) * 0.5 + vx * 2.2;
        const midY = (swingAnchorY + smoothPos.y) * 0.5 + 16;
        ctx.quadraticCurveTo(midX, midY, smoothPos.x, smoothPos.y);
        ctx.stroke();
        ctx.restore();
      }

      // 3) Active web-drag hauling line + drop zone highlight
      if (draggedEl) {
        const itemRect = draggedEl.getBoundingClientRect();
        const contRect = container.getBoundingClientRect();
        const ix = itemRect.left + itemRect.width * 0.5 - contRect.left;
        const iy = itemRect.top + itemRect.height * 0.5 - contRect.top;
        ctx.save();
        ctx.strokeStyle = 'rgba(219, 216, 204, 0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(smoothPos.x, smoothPos.y);
        ctx.lineTo(ix, iy);
        ctx.stroke();
        if (activeDropZone) {
          const zRect = activeDropZone.getBoundingClientRect();
          ctx.strokeStyle = 'rgba(65, 213, 75, 0.85)';
          ctx.setLineDash([6, 4]);
          ctx.strokeRect(
            zRect.left - contRect.left,
            zRect.top - contRect.top,
            zRect.width,
            zRect.height
          );
        }
        ctx.restore();
      }

      // 4) Click spider-web shoot bursts (radial web + taut corner anchor thread)
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        const t = (now - b.born) / b.duration;
        if (t >= 1) {
          bursts.splice(i, 1);
          continue;
        }
        const easeOut = 1 - Math.pow(1 - Math.min(1, t * 2.2), 3);
        const fade = t < 0.2 ? 1 : 1 - (t - 0.2) / 0.8;
        const curR = b.radius * easeOut;

        ctx.save();
        // Fast silk shoot line from nearest viewport edge to click point
        if (t < 0.45) {
          const lineFade = 1 - t / 0.45;
          ctx.strokeStyle = `rgba(219, 216, 204, ${(lineFade * 0.52).toFixed(3)})`;
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.moveTo(b.anchorX, b.anchorY);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }

        // Radial spokes
        ctx.strokeStyle = `rgba(219, 216, 204, ${(fade * 0.72).toFixed(3)})`;
        ctx.lineWidth = 1.1;
        for (let s = 0; s < b.spokes; s++) {
          const a = (s / b.spokes) * Math.PI * 2 + 0.25;
          ctx.beginPath();
          ctx.moveTo(b.x, b.y);
          ctx.lineTo(b.x + Math.cos(a) * curR, b.y + Math.sin(a) * curR);
          ctx.stroke();
        }

        // Concentric scalloped spider-web rings
        const ringFractions = [0.38, 0.68, 0.96];
        ringFractions.forEach((frac) => {
          const rr = curR * frac;
          ctx.beginPath();
          for (let s = 0; s <= b.spokes; s++) {
            const a0 = ((s % b.spokes) / b.spokes) * Math.PI * 2 + 0.25;
            const a1 = (((s + 1) % b.spokes) / b.spokes) * Math.PI * 2 + 0.25;
            const x0 = b.x + Math.cos(a0) * rr;
            const y0 = b.y + Math.sin(a0) * rr;
            const x1 = b.x + Math.cos(a1) * rr;
            const y1 = b.y + Math.sin(a1) * rr;
            const cx = b.x + Math.cos((a0 + a1) * 0.5) * rr * 0.84;
            const cy = b.y + Math.sin((a0 + a1) * 0.5) * rr * 0.84;
            if (s === 0) ctx.moveTo(x0, y0);
            ctx.quadraticCurveTo(cx, cy, x1, y1);
          }
          ctx.stroke();
        });
        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('wheel', onWheel, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave, { passive: true });

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('wheel', onWheel);
      document.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [enabled]);

  return (
    <div
      ref={containerRef}
      className={`relative ${enabled ? 'spider-cursor-active' : ''} ${className}`}
    >
      {children}

      {enabled && (
        <>
          {/* Spider-silk web trail & web-shoot canvas */}
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-[95]"
          />

          {/* Stylized Comic Spider Mask Cursor */}
          <div
            ref={cursorRef}
            aria-hidden="true"
            className="pointer-events-none fixed top-0 left-0 z-[100] will-change-transform"
            style={{
              opacity: visible ? 1 : 0,
              transition: 'opacity 140ms ease',
            }}
          >
            <div
              className="relative flex items-center justify-center transition-transform duration-150 ease-out"
              style={{
                transform: isWebShooting
                  ? 'scale(0.84)'
                  : isHauling
                    ? 'scale(1.18)'
                    : isHoveringInteractive
                      ? 'scale(1.14)'
                      : 'scale(1)',
              }}
            >
              {/* Spider-Sense Tingle Zigzags on interactive hover */}
              {isHoveringInteractive && (
                <svg
                  width="54"
                  height="54"
                  viewBox="0 0 54 54"
                  fill="none"
                  className="pointer-events-none absolute -inset-2.5 animate-pulse"
                >
                  <path
                    d="M6 15L12 12L9 19"
                    stroke="#41D54B"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M48 15L42 12L45 19"
                    stroke="#41D54B"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M27 3L25 8L29 8L27 12"
                    stroke="#DBD8CC"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}

              {/* Iconic Red & Black Spider Mask SVG */}
              <svg
                width="30"
                height="34"
                viewBox="0 0 30 34"
                fill="none"
                className="drop-shadow-[0_3px_10px_rgba(0,0,0,0.85)]"
              >
                {/* Mask head silhouette */}
                <path
                  d="M15 2C8.2 2 3.2 7.2 3.2 14.4C3.2 21.8 7.8 30.8 15 32C22.2 30.8 26.8 21.8 26.8 14.4C26.8 7.2 21.8 2 15 2Z"
                  fill="#C81D25"
                  stroke="#050606"
                  strokeWidth="2"
                />
                {/* Fine black comic web lines across mask */}
                <path
                  d="M15 2.5V31.5M4.5 14.5H25.5M6.4 7.5L23.6 23M23.6 7.5L6.4 23"
                  stroke="#050606"
                  strokeWidth="0.9"
                  strokeOpacity="0.65"
                />
                <ellipse
                  cx="15"
                  cy="14.5"
                  rx="6.2"
                  ry="7.5"
                  stroke="#050606"
                  strokeWidth="0.85"
                  strokeOpacity="0.55"
                />
                {/* Left expressive angular Spider-Man eye */}
                <path
                  d="M5.5 12.2C7.4 10.6 11.4 12.8 13.3 17.1C11.2 18.8 7.4 18.5 5.8 15.8C5.2 14.7 5.1 13.1 5.5 12.2Z"
                  fill="#DBD8CC"
                  stroke="#050606"
                  strokeWidth="2.1"
                  strokeLinejoin="round"
                />
                {/* Right expressive angular Spider-Man eye */}
                <path
                  d="M24.5 12.2C22.6 10.6 18.6 12.8 16.7 17.1C18.8 18.8 22.6 18.5 24.2 15.8C24.8 14.7 24.9 13.1 24.5 12.2Z"
                  fill="#DBD8CC"
                  stroke="#050606"
                  strokeWidth="2.1"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
