import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export interface SpiderCursorProps {
  children?: React.ReactNode;
  className?: string;
  onWebDrop?: (item: HTMLElement, zone: HTMLElement | null) => void;
}

interface WebShotNode {
  x: number;
  y: number;
  nx: number;
  ny: number;
  born: number;
  speed: number;
}

interface WebDart {
  x: number;
  y: number;
  vx: number;
  vy: number;
  born: number;
  life: number;
}

interface WebSplat {
  x: number;
  y: number;
  born: number;
  duration: number;
  radius: number;
  spokes: number;
  rotation: number;
}

/**
 * Moving Spider-Man Web-Shooter Cursor:
 * - Follows pointer everywhere across the website (entrance gate, 3D tunnel, AND inside Explore modals via document.body portal)
 * - Actively shoots stitched spider-silk webs & forward web darts while moving + radial web-splats on click
 * - Supports [data-web-drag] -> [data-web-drop] hauling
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
    const isCoarseOnly =
      window.matchMedia('(pointer: coarse)').matches &&
      !window.matchMedia('(any-pointer: fine)').matches;
    setEnabled(!isCoarseOnly);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const html = document.documentElement;
    html.classList.add('spider-cursor-active');
    return () => {
      html.classList.remove('spider-cursor-active');
    };
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    const cursorEl = cursorRef.current;
    if (!canvas || !cursorEl) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = window.innerWidth;
    let h = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      w = Math.max(1, window.innerWidth);
      h = Math.max(1, window.innerHeight);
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
    const prevSmooth = { x: w * 0.5, y: h * 0.5 };
    let pointerInside = false;
    let lastDartAt = 0;

    const webNodes: WebShotNode[] = [];
    const darts: WebDart[] = [];
    const splats: WebSplat[] = [];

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

    const spawnSplat = (x: number, y: number, radius = 44) => {
      splats.push({
        x,
        y,
        born: performance.now(),
        duration: 620,
        radius,
        spokes: 8,
        rotation: Math.random() * Math.PI,
      });
      if (splats.length > 10) splats.shift();
    };

    const handleMoveCoords = (clientX: number, clientY: number, target: EventTarget | null) => {
      const dxRaw = clientX - pos.x;
      const dyRaw = clientY - pos.y;
      const dist = Math.hypot(dxRaw, dyRaw);

      pos.x = clientX;
      pos.y = clientY;

      if (!pointerInside) {
        pointerInside = true;
        smoothPos.x = clientX;
        smoothPos.y = clientY;
        prevSmooth.x = clientX;
        prevSmooth.y = clientY;
        cursorEl.style.transform = `translate3d(${clientX.toFixed(1)}px, ${clientY.toFixed(1)}px, 0) translate(-50%, -50%)`;
        setVisible(true);
      }

      const now = performance.now();

      if (dist > 2.5) {
        const ux = dxRaw / dist;
        const uy = dyRaw / dist;
        const nx = -uy;
        const ny = ux;

        const lastNode = webNodes[webNodes.length - 1];
        if (!lastNode || Math.hypot(clientX - lastNode.x, clientY - lastNode.y) > 7) {
          webNodes.push({
            x: clientX,
            y: clientY,
            nx,
            ny,
            born: now,
            speed: Math.min(45, dist),
          });
          if (webNodes.length > 34) webNodes.shift();
        }

        if (dist > 6 && now - lastDartAt > 48) {
          lastDartAt = now;
          const spread = (Math.random() - 0.5) * 0.42;
          const cosS = Math.cos(spread);
          const sinS = Math.sin(spread);
          const dirX = ux * cosS - uy * sinS;
          const dirY = ux * sinS + uy * cosS;
          const shootSpeed = 5.5 + Math.min(8, dist * 0.25);
          darts.push({
            x: clientX,
            y: clientY,
            vx: dirX * shootSpeed,
            vy: dirY * shootSpeed,
            born: now,
            life: 260,
          });
          if (darts.length > 24) darts.shift();
        }
      }

      setIsHoveringInteractive(isInteractiveTarget(target));

      if (draggedEl) {
        const dx = clientX - dragStartX;
        const dy = clientY - dragStartY;
        draggedEl.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(1.03)`;

        const prevPointerEvents = draggedEl.style.pointerEvents;
        draggedEl.style.pointerEvents = 'none';
        const elBelow = document.elementFromPoint(clientX, clientY);
        draggedEl.style.pointerEvents = prevPointerEvents;
        activeDropZone = (elBelow?.closest('[data-web-drop]') as HTMLElement | null) ?? null;
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      handleMoveCoords(e.clientX, e.clientY, e.target);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      handleMoveCoords(e.clientX, e.clientY, e.target);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      handleMoveCoords(e.clientX, e.clientY, e.target);
      setIsWebShooting(true);
      spawnSplat(e.clientX, e.clientY, 48);

      const now = performance.now();
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2 + Math.random() * 0.4;
        darts.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(a) * 8.5,
          vy: Math.sin(a) * 8.5,
          born: now,
          life: 300,
        });
      }

      const target = e.target as Element | null;
      const draggable = target?.closest('[data-web-drag]') as HTMLElement | null;
      if (draggable) {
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

    const onMouseOut = (e: MouseEvent) => {
      if (!e.relatedTarget) {
        pointerInside = false;
        setVisible(false);
      }
    };

    let rafId = 0;
    const render = (now: number) => {
      smoothPos.x += (pos.x - smoothPos.x) * 0.58;
      smoothPos.y += (pos.y - smoothPos.y) * 0.58;

      const vx = smoothPos.x - prevSmooth.x;
      prevSmooth.x = smoothPos.x;
      prevSmooth.y = smoothPos.y;

      if (cursorEl) {
        const tiltDeg = Math.max(-24, Math.min(24, vx * 1.6));
        cursorEl.style.transform = `translate3d(${smoothPos.x.toFixed(1)}px, ${smoothPos.y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${tiltDeg.toFixed(1)}deg)`;
      }

      ctx.clearRect(0, 0, w, h);

      // 1) Moving Web-Shooter Stream: Twin-rail comic spider-silk with cross-stitched rungs
      const NODE_LIFE = 460;
      while (webNodes.length > 0 && now - webNodes[0].born > NODE_LIFE) {
        webNodes.shift();
      }

      if (pointerInside && webNodes.length > 1) {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        for (let i = 1; i < webNodes.length; i++) {
          const p0 = webNodes[i - 1];
          const p1 = webNodes[i];
          const age = 1 - (now - p1.born) / NODE_LIFE;
          const alpha = Math.max(0, age);
          if (alpha <= 0.01) continue;

          ctx.strokeStyle = `rgba(219, 216, 204, ${(alpha * 0.78).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.8, alpha * 2.2);
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();

          const spread = (3.2 + Math.min(7.5, p1.speed * 0.22)) * alpha;
          const a0x = p0.x + p0.nx * spread;
          const a0y = p0.y + p0.ny * spread;
          const a1x = p1.x + p1.nx * spread;
          const a1y = p1.y + p1.ny * spread;

          const b0x = p0.x - p0.nx * spread;
          const b0y = p0.y - p0.ny * spread;
          const b1x = p1.x - p1.nx * spread;
          const b1y = p1.y - p1.ny * spread;

          ctx.strokeStyle = `rgba(219, 216, 204, ${(alpha * 0.42).toFixed(3)})`;
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.moveTo(a0x, a0y);
          ctx.lineTo(a1x, a1y);
          ctx.moveTo(b0x, b0y);
          ctx.lineTo(b1x, b1y);
          ctx.stroke();

          if (i % 2 === 0) {
            ctx.strokeStyle = `rgba(219, 216, 204, ${(alpha * 0.5).toFixed(3)})`;
            ctx.lineWidth = 0.85;
            ctx.beginPath();
            ctx.moveTo(a0x, a0y);
            ctx.lineTo(b1x, b1y);
            ctx.moveTo(b0x, b0y);
            ctx.lineTo(a1x, a1y);
            ctx.stroke();
          }

          if (p1.speed > 9 && i % 3 === 0) {
            ctx.strokeStyle = `rgba(65, 213, 75, ${(alpha * 0.45).toFixed(3)})`;
            ctx.lineWidth = 0.85;
            ctx.beginPath();
            ctx.moveTo(a0x, a0y);
            ctx.lineTo(a1x, a1y);
            ctx.stroke();
          }
        }

        const tip = webNodes[webNodes.length - 1];
        const tipAge = 1 - (now - tip.born) / NODE_LIFE;
        if (tipAge > 0.05) {
          ctx.strokeStyle = `rgba(219, 216, 204, ${(tipAge * 0.85).toFixed(3)})`;
          ctx.lineWidth = 1.9;
          ctx.beginPath();
          ctx.moveTo(tip.x, tip.y);
          ctx.lineTo(smoothPos.x, smoothPos.y);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 2) Live Forward Web-Shooter Darts
      for (let i = darts.length - 1; i >= 0; i--) {
        const d = darts[i];
        const t = (now - d.born) / d.life;
        if (t >= 1) {
          darts.splice(i, 1);
          continue;
        }
        const fade = 1 - t;
        const headX = d.x + d.vx * (t * 9.5);
        const headY = d.y + d.vy * (t * 9.5);
        const tailX = d.x + d.vx * (Math.max(0, t - 0.38) * 9.5);
        const tailY = d.y + d.vy * (Math.max(0, t - 0.38) * 9.5);

        ctx.save();
        ctx.strokeStyle = `rgba(219, 216, 204, ${(fade * 0.88).toFixed(3)})`;
        ctx.lineWidth = 1.6 * fade + 0.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(headX, headY);
        ctx.stroke();

        ctx.fillStyle = `rgba(255, 255, 255, ${(fade * 0.95).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(headX, headY, 1.8 * fade + 0.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 3) Active Web-Drag Hauling Tether
      if (draggedEl) {
        const itemRect = draggedEl.getBoundingClientRect();
        const ix = itemRect.left + itemRect.width * 0.5;
        const iy = itemRect.top + itemRect.height * 0.5;
        ctx.save();
        ctx.strokeStyle = 'rgba(219, 216, 204, 0.9)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(smoothPos.x, smoothPos.y);
        ctx.lineTo(ix, iy);
        ctx.stroke();
        if (activeDropZone) {
          const zRect = activeDropZone.getBoundingClientRect();
          ctx.strokeStyle = 'rgba(65, 213, 75, 0.85)';
          ctx.setLineDash([6, 4]);
          ctx.strokeRect(zRect.left, zRect.top, zRect.width, zRect.height);
        }
        ctx.restore();
      }

      // 4) Click Spider-Web Splat Bursts
      for (let i = splats.length - 1; i >= 0; i--) {
        const b = splats[i];
        const t = (now - b.born) / b.duration;
        if (t >= 1) {
          splats.splice(i, 1);
          continue;
        }
        const easeOut = 1 - Math.pow(1 - Math.min(1, t * 2.4), 3);
        const fade = t < 0.2 ? 1 : 1 - (t - 0.2) / 0.8;
        const curR = b.radius * easeOut;

        ctx.save();
        ctx.strokeStyle = `rgba(219, 216, 204, ${(fade * 0.82).toFixed(3)})`;
        ctx.lineWidth = 1.2;

        for (let s = 0; s < b.spokes; s++) {
          const a = b.rotation + (s / b.spokes) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(b.x, b.y);
          ctx.lineTo(b.x + Math.cos(a) * curR, b.y + Math.sin(a) * curR);
          ctx.stroke();
        }

        [0.36, 0.68, 0.98].forEach((frac) => {
          const rr = curR * frac;
          ctx.beginPath();
          for (let s = 0; s <= b.spokes; s++) {
            const a0 = b.rotation + ((s % b.spokes) / b.spokes) * Math.PI * 2;
            const a1 = b.rotation + (((s + 1) % b.spokes) / b.spokes) * Math.PI * 2;
            const x0 = b.x + Math.cos(a0) * rr;
            const y0 = b.y + Math.sin(a0) * rr;
            const x1 = b.x + Math.cos(a1) * rr;
            const y1 = b.y + Math.sin(a1) * rr;
            const cx = b.x + Math.cos((a0 + a1) * 0.5) * rr * 0.82;
            const cy = b.y + Math.sin((a0 + a1) * 0.5) * rr * 0.82;
            if (s === 0) ctx.moveTo(x0, y0);
            ctx.quadraticCurveTo(cx, cy, x1, y1);
          }
          ctx.stroke();
        });
        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { capture: true, passive: true });
    window.addEventListener('pointermove', onPointerMove, { capture: true, passive: true });
    window.addEventListener('pointerdown', onPointerDown, { capture: true, passive: true });
    window.addEventListener('pointerup', onPointerUp, { capture: true, passive: true });
    window.addEventListener('mouseout', onMouseOut, { passive: true });

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove, true);
      window.removeEventListener('pointermove', onPointerMove, true);
      window.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('pointerup', onPointerUp, true);
      window.removeEventListener('mouseout', onMouseOut);
    };
  }, [enabled]);

  const portalOverlay =
    enabled && typeof document !== 'undefined'
      ? createPortal(
          <>
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className="pointer-events-none fixed inset-0 z-[9998]"
            />

            <div
              ref={cursorRef}
              aria-hidden="true"
              className="pointer-events-none fixed top-0 left-0 z-[9999] will-change-transform"
              style={{
                opacity: visible ? 1 : 0,
                transition: 'opacity 120ms ease',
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
                        ? 'scale(1.15)'
                        : 'scale(1)',
                }}
              >
                {isHoveringInteractive && (
                  <svg
                    width="54"
                    height="54"
                    viewBox="0 0 54 54"
                    fill="none"
                    className="pointer-events-none absolute -inset-2.5 animate-pulse"
                  >
                    <path
                      d="M5 16L11 12L8 20"
                      stroke="#41D54B"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M49 16L43 12L46 20"
                      stroke="#41D54B"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M27 2L25 7.5L29 7.5L27 12"
                      stroke="#DBD8CC"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}

                <svg
                  width="30"
                  height="34"
                  viewBox="0 0 30 34"
                  fill="none"
                  className="drop-shadow-[0_3px_12px_rgba(0,0,0,0.88)]"
                >
                  <path
                    d="M15 2C8.2 2 3.2 7.2 3.2 14.4C3.2 21.8 7.8 30.8 15 32C22.2 30.8 26.8 21.8 26.8 14.4C26.8 7.2 21.8 2 15 2Z"
                    fill="#C81D25"
                    stroke="#050606"
                    strokeWidth="2"
                  />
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
                  <path
                    d="M5.5 12.2C7.4 10.6 11.4 12.8 13.3 17.1C11.2 18.8 7.4 18.5 5.8 15.8C5.2 14.7 5.1 13.1 5.5 12.2Z"
                    fill="#DBD8CC"
                    stroke="#050606"
                    strokeWidth="2.1"
                    strokeLinejoin="round"
                  />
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
          </>,
          document.body
        )
      : null;

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {children}
      {portalOverlay}
    </div>
  );
};
