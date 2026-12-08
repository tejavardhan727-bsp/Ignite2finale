import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { playDenyThudSound, playTearOpenSound } from '../utils/soundEffects';

interface DoomsdayGateProps {
  onBeginEnter: () => void;
  onTearComplete: () => void;
}

// Shared jagged center tear contour (x near 50%) so Left and Right halves interlock seamlessly before ripping apart
const LEFT_TEAR_CLIP =
  'polygon(0% 0%, 50.4% 0%, 48.8% 9%, 51.3% 18%, 48.2% 29%, 51.5% 41%, 48.5% 52%, 51.6% 64%, 48.4% 75%, 51.2% 87%, 49.4% 100%, 0% 100%)';

const RIGHT_TEAR_CLIP =
  'polygon(50.2% 0%, 100% 0%, 100% 100%, 49.2% 100%, 51.0% 87%, 48.2% 75%, 51.4% 64%, 48.3% 52%, 51.3% 41%, 48.0% 29%, 51.1% 18%, 48.6% 9%)';

const TEAR_SEAM_SVG_PATH =
  'M 50.3 0 L 48.7 9 L 51.2 18 L 48.1 29 L 51.4 41 L 48.4 52 L 51.5 64 L 48.3 75 L 51.1 87 L 49.3 100';

const TOP_WORDS = ['ARE', 'YOU', 'READY'];
const BOTTOM_WORDS = ['FOR', 'DOOMSDAY?'];

const GateSurfaceContent: React.FC<{
  denied: boolean;
  onYes?: () => void;
  onNo?: () => void;
  onResetDenied?: () => void;
  interactive: boolean;
}> = ({ denied, onYes, onNo, onResetDenied, interactive }) => (
  <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#131414] px-6 select-none">
    {/* Subtle forged dark metallic sheen & faint sealed tunnel grid hint */}
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
      style={{
        background:
          'radial-gradient(ellipse 68% 60% at 50% 50%, rgba(16, 185, 129, 0.08) 0%, rgba(19, 20, 20, 0.94) 68%, #0c0d0d 100%)',
      }}
    />
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 opacity-[0.06]"
      style={{
        backgroundImage:
          'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
        backgroundSize: '84px 84px',
      }}
    />

    {/* Monumental Two-Tier Typography & YES / Logo / NO Center Row (Inspired by Reference Screenshot) */}
    <div className="relative z-10 flex w-full max-w-[1180px] flex-col items-center justify-center gap-10 sm:gap-14 md:gap-16">
      {/* Top Monumental Line: ARE YOU READY */}
      <motion.div
        animate={denied ? { x: [0, -10, 10, -6, 6, 0] } : { x: 0 }}
        transition={{ duration: 0.42 }}
        className="flex flex-wrap items-center justify-center gap-x-5 sm:gap-x-9"
      >
        {TOP_WORDS.map((word, wIdx) => (
          <motion.span
            key={word}
            initial={{ opacity: 0, y: 26, letterSpacing: '0.18em' }}
            animate={{ opacity: 1, y: 0, letterSpacing: '0.04em' }}
            transition={{
              duration: 0.85,
              delay: 0.1 + wIdx * 0.12,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="font-doomsday text-[clamp(2.4rem,9.2vw,7.4rem)] leading-[0.95] font-bold text-[#F5F7F6] drop-shadow-[0_0_28px_rgba(52,211,153,0.16)]"
          >
            {word}
          </motion.span>
        ))}
      </motion.div>

      {/* Center Action Row: [ YES ]   IGNITE 2.0 LOGO   [ NO ] */}
      <AnimatePresence mode="wait">
        {!denied ? (
          <motion.div
            key="choice-row"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.45, delay: 0.25 }}
            className="flex items-center justify-center gap-8 sm:gap-16 md:gap-24"
          >
            <motion.button
              type="button"
              disabled={!interactive}
              onClick={onYes}
              whileHover={interactive ? { scale: 1.05 } : undefined}
              whileTap={interactive ? { scale: 0.96 } : undefined}
              className="group relative flex h-12 w-32 items-center justify-center border border-white/55 bg-[#161817]/90 font-mono text-xs font-semibold tracking-[0.26em] text-[#F4F7F5] uppercase transition-all duration-200 hover:border-emerald-400 hover:bg-emerald-500/15 hover:text-emerald-200 hover:shadow-[0_0_28px_rgba(16,185,129,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 sm:h-14 sm:w-40 sm:text-sm"
            >
              YES
            </motion.button>

            <motion.div
              animate={{ opacity: [0.78, 1, 0.78], scale: [0.98, 1.03, 0.98] }}
              transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
              className="flex items-center justify-center"
            >
              <img
                src="/assets/aistudio/logo_56c8869d.png"
                alt="IGNITE 2.0"
                className="h-12 w-auto object-contain mix-blend-screen sm:h-16"
              />
            </motion.div>

            <motion.button
              type="button"
              disabled={!interactive}
              onClick={onNo}
              whileHover={interactive ? { scale: 1.04 } : undefined}
              whileTap={interactive ? { scale: 0.96 } : undefined}
              className="flex h-12 w-32 items-center justify-center border border-white/45 bg-[#161817]/90 font-mono text-xs font-semibold tracking-[0.26em] text-[#D8E0DC] uppercase transition-all duration-200 hover:border-white hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 sm:h-14 sm:w-40 sm:text-sm"
            >
              NO
            </motion.button>
          </motion.div>
        ) : (
          <motion.div
            key="denied-row"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28 }}
            className="flex flex-col items-center gap-4 text-center"
          >
            <p className="font-mono text-xs tracking-[0.24em] text-emerald-300/90 uppercase sm:text-sm">
              THE TUNNEL REMAINS SEALED UNTIL YOU ARE READY
            </p>
            <button
              type="button"
              disabled={!interactive}
              onClick={onResetDenied}
              className="flex h-11 items-center justify-center border border-emerald-400/60 bg-emerald-500/12 px-7 font-mono text-xs font-semibold tracking-[0.24em] text-emerald-200 uppercase transition-colors hover:bg-emerald-500 hover:text-[#04120C]"
            >
              RECONSIDER
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Monumental Line: FOR DOOMSDAY? */}
      <motion.div
        animate={denied ? { x: [0, 10, -10, 6, -6, 0] } : { x: 0 }}
        transition={{ duration: 0.42 }}
        className="flex flex-wrap items-center justify-center gap-x-5 sm:gap-x-9"
      >
        {BOTTOM_WORDS.map((word, wIdx) => (
          <motion.span
            key={word}
            initial={{ opacity: 0, y: -22, letterSpacing: '0.18em' }}
            animate={{ opacity: 1, y: 0, letterSpacing: '0.04em' }}
            transition={{
              duration: 0.85,
              delay: 0.34 + wIdx * 0.14,
              ease: [0.16, 1, 0.3, 1],
            }}
            className={`font-doomsday text-[clamp(2.4rem,9.2vw,7.4rem)] leading-[0.95] font-bold ${
              word.includes('DOOMSDAY')
                ? 'text-[#F6FAF8] drop-shadow-[0_0_38px_rgba(16,185,129,0.34)]'
                : 'text-[#F5F7F6]'
            }`}
          >
            {word}
          </motion.span>
        ))}
      </motion.div>
    </div>
  </div>
);

export const DoomsdayGate: React.FC<DoomsdayGateProps> = ({
  onBeginEnter,
  onTearComplete,
}) => {
  const [phase, setPhase] = useState<'sealed' | 'tearing'>('sealed');
  const [denied, setDenied] = useState(false);

  const handleYes = () => {
    if (phase !== 'sealed') return;
    playTearOpenSound();
    setPhase('tearing');
    onBeginEnter();
    window.setTimeout(() => {
      onTearComplete();
    }, 1150);
  };

  const handleNo = () => {
    if (phase !== 'sealed') return;
    playDenyThudSound();
    setDenied(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Are you ready for Doomsday entrance gate"
      className="fixed inset-0 z-[80] overflow-hidden"
      style={{ perspective: '1300px' }}
    >
      {phase === 'sealed' ? (
        <GateSurfaceContent
          denied={denied}
          onYes={handleYes}
          onNo={handleNo}
          onResetDenied={() => setDenied(false)}
          interactive={true}
        />
      ) : (
        <>
          {/* Left Torn Barrier Half */}
          <motion.div
            initial={{ x: '0%', rotateZ: 0, rotateY: 0, opacity: 1 }}
            animate={{ x: '-108%', rotateZ: -6, rotateY: 28, opacity: 0.15 }}
            transition={{ duration: 1.05, delay: 0.08, ease: [0.68, 0, 0.22, 1] }}
            style={{
              clipPath: LEFT_TEAR_CLIP,
              transformOrigin: 'left center',
            }}
            className="pointer-events-none absolute inset-0 shadow-[12px_0_45px_rgba(52,211,153,0.45)]"
          >
            <GateSurfaceContent denied={false} interactive={false} />
          </motion.div>

          {/* Right Torn Barrier Half */}
          <motion.div
            initial={{ x: '0%', rotateZ: 0, rotateY: 0, opacity: 1 }}
            animate={{ x: '108%', rotateZ: 6, rotateY: -28, opacity: 0.15 }}
            transition={{ duration: 1.05, delay: 0.08, ease: [0.68, 0, 0.22, 1] }}
            style={{
              clipPath: RIGHT_TEAR_CLIP,
              transformOrigin: 'right center',
            }}
            className="pointer-events-none absolute inset-0 shadow-[-12px_0_45px_rgba(52,211,153,0.45)]"
          >
            <GateSurfaceContent denied={false} interactive={false} />
          </motion.div>

          {/* Luminous Jagged Rip Flash Cutting Down the Seam */}
          <motion.svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0.9, 0] }}
            transition={{ duration: 0.55, times: [0, 0.14, 0.45, 1] }}
            className="pointer-events-none absolute inset-0 z-20 h-full w-full"
            aria-hidden="true"
          >
            <motion.path
              d={TEAR_SEAM_SVG_PATH}
              fill="none"
              stroke="#6EE7B7"
              strokeWidth="1.2"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
            />
            <motion.path
              d={TEAR_SEAM_SVG_PATH}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="0.45"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
            />
          </motion.svg>
        </>
      )}
    </div>
  );
};
