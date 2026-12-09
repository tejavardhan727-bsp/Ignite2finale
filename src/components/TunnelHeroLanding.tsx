import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown } from 'lucide-react';

interface TunnelHeroLandingProps {
  visible: boolean;
  warping: boolean;
  onScrollEnter: () => void;
}

const SPEED_RAYS = Array.from({ length: 42 }, (_, i) => {
  const angle = (i / 42) * 360 + (i % 3) * 2.4;
  const dist = 10 + (i % 5) * 4.5;
  const len = 18 + (i % 4) * 14;
  const thickness = i % 5 === 0 ? 2.5 : i % 2 === 0 ? 1.6 : 1;
  const delay = (i % 7) * 0.045;
  const color =
    i % 6 === 0
      ? '#B07D37'
      : i % 3 === 0
      ? '#07C894'
      : i % 2 === 0
      ? '#41D54B'
      : '#DBD8CC';
  return { id: i, angle, dist, len, thickness, delay, color };
});

export const TunnelHeroLanding: React.FC<TunnelHeroLandingProps> = ({
  visible,
  warping,
  onScrollEnter,
}) => {
  const touchStartY = useRef<number | null>(null);
  const triggeredRef = useRef(false);

  useEffect(() => {
    if (visible) {
      triggeredRef.current = false;
    }
  }, [visible]);

  useEffect(() => {
    if (!visible) return;

    const trigger = () => {
      if (triggeredRef.current) return;
      triggeredRef.current = true;
      onScrollEnter();
    };

    const onWheel = (e: WheelEvent) => {
      if (e.deltaY > 12) {
        e.preventDefault();
        trigger();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowDown', 'PageDown', 'Space', ' ', 'Enter'].includes(e.key)) {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'BUTTON' || tag === 'INPUT' || tag === 'A') return;
        e.preventDefault();
        trigger();
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      touchStartY.current = e.touches[0]?.clientY ?? null;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (touchStartY.current === null) return;
      const curY = e.touches[0]?.clientY ?? touchStartY.current;
      if (touchStartY.current - curY > 24) {
        trigger();
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
    };
  }, [visible, onScrollEnter]);

  return (
    <>
      {/* FIRST PAGE HERO: Exact reference layout with background-free PESCE institutional header + IGNITE 2.0 + Dr. Doom Globe */}
      <AnimatePresence>
        {visible && (
          <motion.section
            key="ignite-hero-landing"
            aria-label="IGNITE 2.0 Welcome Showcase"
            initial={{ opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{
              opacity: 0,
              scale: 1.16,
              filter: 'blur(4px)',
              transition: { duration: 0.48, ease: [0.22, 1, 0.36, 1] },
            }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 top-14 bottom-0 z-30 flex flex-col justify-between overflow-hidden bg-[#040705] text-[#F2F0E8] sm:top-16"
          >
            {/* Atmospheric Dark Doomsday Volumetric Emerald Light Rays Backdrop */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse 68% 62% at 54% 58%, rgba(29,118,28,0.34) 0%, rgba(16,46,22,0.22) 42%, rgba(4,7,5,0.96) 80%), linear-gradient(118deg, rgba(4,7,5,0.95) 0%, rgba(21,44,24,0.32) 48%, rgba(4,7,5,0.96) 100%)',
              }}
            />

            {/* Subtle Diagonal Volumetric Shafts */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-35"
              style={{
                background:
                  'repeating-linear-gradient(122deg, transparent 0px, transparent 110px, rgba(65,213,75,0.065) 140px, transparent 185px)',
              }}
            />

            {/* TOP: Background-free Official P.E.S. College of Engineering, Mandya Header */}
            <div className="relative z-10 mx-auto w-full max-w-[1160px] px-4 pt-3 sm:px-8 sm:pt-4">
              <div className="flex flex-wrap items-center justify-center gap-3 sm:flex-nowrap sm:justify-between sm:gap-5">
                {/* Left Crest + Founder */}
                <div className="hidden items-center gap-3 md:flex">
                  <img
                    src="/assets/cutouts/pesce_crest.png"
                    alt="PESCE Emblem"
                    draggable={false}
                    className="h-14 w-auto object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)] lg:h-16"
                  />
                  <div className="flex flex-col items-center text-center">
                    <img
                      src="/assets/cutouts/pesce_founder.png"
                      alt="Sri K.V. Shankaragowda, Founder"
                      draggable={false}
                      className="h-12 w-auto object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.75)] lg:h-14"
                    />
                    <span className="mt-1 font-sans text-[8px] font-semibold tracking-[0.06em] text-[#DBD8CC] uppercase leading-tight">
                      SRI K.V. SHANKARAGOWDA
                    </span>
                    <span className="font-sans text-[7.5px] font-medium tracking-[0.12em] text-[#B07D37] uppercase">
                      FOUNDER
                    </span>
                  </div>
                </div>

                {/* Center Institutional Formal Typography */}
                <div className="flex-1 text-center">
                  <p className="font-sans text-[10px] font-semibold tracking-[0.16em] text-[#DBD8CC]/90 uppercase sm:text-xs">
                    PEOPLE&apos;S EDUCATION TRUST (R.),
                  </p>
                  <h2 className="mt-0.5 font-display text-sm font-bold tracking-[0.08em] text-[#FFFFFF] uppercase sm:text-xl lg:text-2xl">
                    P.E.S. COLLEGE OF ENGINEERING, MANDYA
                  </h2>
                  <p className="mt-0.5 font-sans text-[8.5px] font-medium tracking-[0.08em] text-[#DBD8CC]/78 uppercase sm:text-[10px]">
                    (AN AUTONOMOUS INSTITUTION AIDED BY GOVERNMENT OF KARNATAKA, AFFILIATED TO VTU, BELAGAVI)
                  </p>
                  <p className="mt-1 font-mono text-[9.5px] font-semibold tracking-[0.18em] text-[#DBD8CC]/95 uppercase sm:text-[11px]">
                    RANK BAND 201-300 IN NIRF 2025
                  </p>
                </div>

                {/* Right President + Crest */}
                <div className="hidden items-center gap-3 md:flex">
                  <div className="flex flex-col items-center text-center">
                    <img
                      src="/assets/cutouts/pesce_president.png"
                      alt="Sri K. S. Vijay Anand, President"
                      draggable={false}
                      className="h-12 w-auto object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.75)] lg:h-14"
                    />
                    <span className="mt-1 font-sans text-[8px] font-semibold tracking-[0.06em] text-[#DBD8CC] uppercase leading-tight">
                      SRI K. S. VIJAY ANAND
                    </span>
                    <span className="font-sans text-[7.5px] font-medium tracking-[0.12em] text-[#B07D37] uppercase">
                      PRESIDENT
                    </span>
                  </div>
                  <img
                    src="/assets/cutouts/pesce_crest.png"
                    alt="PESCE Emblem"
                    draggable={false}
                    className="h-14 w-auto object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)] lg:h-16"
                  />
                </div>
              </div>
            </div>

            {/* CENTERPIECE: PRESENTS + IGNITE + 2. [Dr. Doom Holding Glowing Globe] */}
            <div className="relative z-10 mx-auto flex w-full max-w-[1060px] flex-1 flex-col items-center justify-center px-4">
              {/* Golden PRESENTS Divider */}
              <div className="flex items-center gap-4">
                <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#B07D37]/80 sm:w-20" />
                <span className="font-display text-[11px] font-semibold tracking-[0.42em] text-[#D4A853] uppercase sm:text-xs">
                  PRESENTS
                </span>
                <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#B07D37]/80 sm:w-20" />
              </div>

              {/* IGNITE Monumental Title + 2.0 Doom Globe Composition */}
              <div className="relative mt-1 flex w-full flex-col items-center">
                <h1
                  className="select-none font-display text-[clamp(3.2rem,10.5vw,7.4rem)] font-extrabold leading-[0.94] tracking-[0.12em] uppercase"
                  style={{
                    background:
                      'linear-gradient(180deg, #FFFFFF 0%, #E7ECE8 52%, #9AB0A1 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    filter: 'drop-shadow(0 12px 32px rgba(0,0,0,0.88))',
                  }}
                >
                  IGNITE
                </h1>

                {/* 2. + Dr. Doom Holding Glowing Earth Globe */}
                <div className="relative -mt-2 flex items-center justify-center sm:-mt-5">
                  {/* Giant Emerald "2." positioned cleanly to the left of Doom's glowing Earth orb */}
                  <span
                    aria-label="2.0"
                    className="relative z-10 select-none font-display text-[clamp(4.4rem,13vw,9.2rem)] font-extrabold leading-none tracking-tight"
                    style={{
                      background:
                        'linear-gradient(180deg, #41D54B 0%, #07C894 52%, #1D761C 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      filter: 'drop-shadow(0 0 28px rgba(7,200,148,0.45))',
                    }}
                  >
                    2.
                  </span>

                  {/* Dr. Doom holding the glowing Earth globe — seamlessly edge-feathered into the dark Doomsday canvas */}
                  <div className="relative -ml-4 h-[clamp(185px,34vh,340px)] w-[clamp(170px,30vh,300px)] sm:-ml-6">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-full opacity-55"
                      style={{
                        background:
                          'radial-gradient(circle at 46% 45%, rgba(65,213,75,0.34) 0%, rgba(7,200,148,0.12) 44%, transparent 72%)',
                      }}
                    />
                    <img
                      src="/assets/cutouts/doom_globe_hero.jpg"
                      alt="Doctor Doom holding the glowing Earth globe"
                      draggable={false}
                      className="h-full w-full object-contain object-center"
                      style={{
                        maskImage:
                          'radial-gradient(ellipse 76% 80% at 54% 48%, #000 54%, rgba(0,0,0,0.6) 76%, transparent 98%)',
                        WebkitMaskImage:
                          'radial-gradient(ellipse 76% 80% at 54% 48%, #000 54%, rgba(0,0,0,0.6) 76%, transparent 98%)',
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Formal Motto */}
              <p className="relative z-10 -mt-2 text-center font-display text-sm font-bold tracking-[0.2em] text-[#FFFFFF] uppercase [text-shadow:0_4px_18px_rgba(0,0,0,0.95)] sm:text-xl md:text-2xl">
                &ldquo;BUILD THE FUTURE. DEFY THE IMPOSSIBLE.&rdquo;
              </p>

              {/* Clean Unboxed Event Metadata Strip */}
              <div className="relative z-10 mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-[#F2F0E8] uppercase sm:text-xs">
                <span>
                  <span className="text-[#07C894]">DATE:</span> 14 DECEMBER 2026
                </span>
                <span aria-hidden="true" className="text-[#71826A]">
                  ·
                </span>
                <span>
                  <span className="text-[#07C894]">VENUE:</span> PESCE, MANDYA
                </span>
                <span aria-hidden="true" className="text-[#71826A]">
                  ·
                </span>
                <span>
                  <span className="text-[#07C894]">FINALISTS:</span> 30 TEAMS
                </span>
                <span aria-hidden="true" className="text-[#71826A]">
                  ·
                </span>
                <span>
                  <span className="text-[#07C894]">THEMES:</span> 3
                </span>
              </div>
            </div>

            {/* BOTTOM: SCROLL TO ENTER CTA */}
            <div className="relative z-10 flex justify-center pb-5 sm:pb-6">
              <button
                type="button"
                onClick={onScrollEnter}
                className="group flex cursor-pointer flex-col items-center gap-1.5 text-[#DBD8CC] transition-colors hover:text-[#41D54B]"
              >
                <span className="font-sans text-[11px] font-semibold tracking-[0.34em] uppercase [text-shadow:0_0_20px_rgba(65,213,75,0.8)]">
                  SCROLL TO ENTER
                </span>
                <motion.span
                  aria-hidden="true"
                  animate={{ y: [0, 5, 0] }}
                  transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                  className="text-[#41D54B]"
                >
                  <ChevronDown className="h-4 w-4" />
                </motion.span>
              </button>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* ZOOM-IN SPEED-LIGHT HYPERSPACE BURST OVERLAY ON ENTERING THE TUNNEL */}
      <AnimatePresence>
        {warping && (
          <motion.div
            key="speedlight-hyperspace-warp"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 1, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.05, times: [0, 0.16, 0.72, 1], ease: 'easeOut' }}
            className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
          >
            {/* Central Emerald-Gold Energy Core Flash */}
            <motion.div
              initial={{ scale: 0.25, opacity: 0.9 }}
              animate={{ scale: 2.8, opacity: 0 }}
              transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
              className="absolute top-1/2 left-1/2 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{
                background:
                  'radial-gradient(circle, rgba(242,240,232,0.9) 0%, rgba(65,213,75,0.68) 28%, rgba(7,200,148,0.28) 55%, transparent 76%)',
              }}
            />

            {/* Radial Hyperspace Speed-Light Streaks Racing Outward */}
            <svg
              viewBox="-100 -100 200 200"
              preserveAspectRatio="xMidYMid slice"
              className="h-full w-full"
            >
              {SPEED_RAYS.map((ray) => {
                const rad = (ray.angle * Math.PI) / 180;
                const cos = Math.cos(rad);
                const sin = Math.sin(rad);
                const x1 = cos * ray.dist;
                const y1 = sin * ray.dist;
                const x2 = cos * (ray.dist + ray.len);
                const y2 = sin * (ray.dist + ray.len);
                return (
                  <motion.line
                    key={ray.id}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={ray.color}
                    strokeWidth={ray.thickness}
                    strokeLinecap="round"
                    initial={{ pathLength: 0.1, opacity: 0, scale: 0.35 }}
                    animate={{
                      pathLength: [0.15, 1, 0.6],
                      opacity: [0, 0.95, 0],
                      scale: [0.45, 2.35],
                    }}
                    transition={{
                      duration: 0.85,
                      delay: ray.delay,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    style={{ transformOrigin: '0px 0px' }}
                  />
                );
              })}
            </svg>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
