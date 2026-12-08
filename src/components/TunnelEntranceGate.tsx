import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { RotateCcw } from 'lucide-react';
import { ComicGlitchText } from './ui/comic-glitch-text';
import { AudioHeadphonesButton } from './BackgroundAudio';

interface TunnelEntranceGateProps {
  isOpen: boolean;
  isReady: boolean;
  onEnter: () => void;
  onReplayIntro?: () => void;
  audioActive?: boolean;
  onToggleAudio?: () => void;
}

export const TunnelEntranceGate: React.FC<TunnelEntranceGateProps> = ({
  isOpen,
  isReady,
  onEnter,
  onReplayIntro,
  audioActive = false,
  onToggleAudio,
}) => {
  const [declined, setDeclined] = useState(false);

  return (
    <AnimatePresence>
      {!isOpen && (
        <div
          className="fixed inset-0 z-40 overflow-hidden"
          style={{ perspective: '1600px' }}
        >
          {/* Smoothly lifting dark architectural paper cover sealing the front of the tunnel */}
          <motion.section
            aria-label="Tunnel Entrance"
            initial={{ y: '0%', rotateX: 0, scale: 1, opacity: 1 }}
            exit={{
              y: '-108%',
              rotateX: 14,
              scale: 0.97,
              opacity: 0,
              transition: {
                duration: 1.15,
                ease: [0.22, 1, 0.36, 1],
              },
            }}
            style={{ transformOrigin: 'top center' }}
            className="relative flex h-full w-full flex-col items-center justify-center bg-[#050606] px-6 text-[#DBD8CC] shadow-[0_40px_120px_rgba(0,0,0,0.95)]"
          >
            {/* Top-Left Brand Lockup: Ig 2.0 | IGNITE 2.0 */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={isReady ? { opacity: 1, y: 0 } : { opacity: 0, y: -10 }}
              transition={{ duration: 0.65, delay: isReady ? 0.35 : 0 }}
              className="pointer-events-none fixed top-5 left-5 z-30 flex items-center gap-2.5 sm:top-7 sm:left-8"
            >
              <img
                src="/assets/cutouts/ignite_logo.png"
                alt="Ig 2.0"
                draggable={false}
                className="h-7 w-auto drop-shadow-[0_0_16px_rgba(7,200,148,0.35)] sm:h-8"
              />
              <span className="h-5 w-px bg-[#DBD8CC]/35" aria-hidden="true" />
              <span className="font-display text-sm font-bold tracking-[0.18em] text-[#DBD8CC] uppercase sm:text-base">
                IGNITE <span className="text-[#07C894]">2.0</span>
              </span>
            </motion.div>

            {/* Top-Right Compact Bar: Circular Headphones Audio Toggle + Small Replay Intro */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={isReady ? { opacity: 1, y: 0 } : { opacity: 0, y: -10 }}
              transition={{ duration: 0.55, delay: isReady ? 0.75 : 0 }}
              className="fixed top-5 right-5 z-30 flex items-center gap-2 sm:top-7 sm:right-8"
            >
              {onToggleAudio && (
                <AudioHeadphonesButton active={audioActive} onToggle={onToggleAudio} />
              )}

              {onReplayIntro && (
                <button
                  type="button"
                  onClick={onReplayIntro}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-sm border border-[#DBD8CC]/30 bg-[#050606]/80 px-3 font-sans text-[10px] font-semibold tracking-[0.18em] text-[#DBD8CC]/85 uppercase transition-colors hover:border-[#07C894] hover:text-[#07C894] sm:h-9"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>REPLAY INTRO</span>
                </button>
              )}
            </motion.div>

            {/* Subtle matte dark paper fiber grain */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.045]"
              style={{
                backgroundImage:
                  'radial-gradient(rgba(219,216,204,0.65) 0.6px, transparent 0.6px), radial-gradient(rgba(113,130,106,0.35) 0.6px, #050606 0.6px)',
                backgroundSize: '26px 26px',
                backgroundPosition: '0 0, 13px 13px',
              }}
            />

            {/* Doomsday Palette Radial Aura (#152416, #1D761C, #07C894, #78461B) */}
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0, scale: 0.78 }}
              animate={
                isReady
                  ? { opacity: [0, 1, 0.85], scale: [0.78, 1.08, 1] }
                  : { opacity: 0, scale: 0.78 }
              }
              transition={{ duration: 1.55, times: [0, 0.45, 1], ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse 68% 58% at 50% 50%, rgba(29, 118, 28, 0.24) 0%, rgba(21, 36, 22, 0.42) 38%, rgba(5, 6, 6, 0.96) 80%)',
              }}
            />

            {/* Expanding Doomsday Energy Horizon Beam (#07C894 / #41D54B / #DBD8CC / #B07D37) */}
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0, scaleX: 0 }}
              animate={
                isReady
                  ? { opacity: [0, 0.95, 0], scaleX: [0.05, 1, 1.15] }
                  : { opacity: 0, scaleX: 0 }
              }
              transition={{ duration: 1.05, times: [0, 0.38, 1], ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute inset-x-10 top-1/2 z-10 h-px -translate-y-1/2"
              style={{
                background:
                  'linear-gradient(90deg, transparent 0%, rgba(176,125,55,0.75) 18%, rgba(7,200,148,0.92) 38%, rgba(219,216,204,1) 50%, rgba(65,213,75,0.92) 62%, rgba(176,125,55,0.75) 82%, transparent 100%)',
                boxShadow: '0 0 26px 4px rgba(7, 200, 148, 0.65)',
              }}
            />

            {/* Delicate architectural outer paper border */}
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={isReady ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.95, delay: isReady ? 0.18 : 0, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute inset-5 border border-[#71826A]/25 sm:inset-8"
            />

            {/* ── BALANCED CUTE AVENGERS CUTOUTS ON THE GATE (3 tasteful accents) ── */}
            {/* 1) Cute Spider-Man hanging cleanly clear of the top-left logo */}
            <motion.div
              aria-hidden="true"
              initial={{ y: -120, opacity: 0 }}
              animate={
                isReady
                  ? { y: 0, opacity: 0.92, rotate: [-3, 3, -3] }
                  : { y: -120, opacity: 0 }
              }
              transition={{
                y: { duration: 1.05, delay: isReady ? 0.65 : 0, ease: [0.22, 1, 0.36, 1] },
                opacity: { duration: 0.6, delay: isReady ? 0.65 : 0 },
                rotate: { duration: 4.8, repeat: Infinity, ease: 'easeInOut', delay: 1.05 },
              }}
              style={{ transformOrigin: 'top center' }}
              className="pointer-events-none fixed top-0 left-36 z-20 hidden sm:left-48 sm:block"
            >
              <img
                src="/assets/cutouts/spiderman_hanging.png"
                alt=""
                draggable={false}
                className="h-28 w-auto drop-shadow-[0_12px_20px_rgba(0,0,0,0.85)] md:h-34"
              />
            </motion.div>

            {/* 2) Cute Dr. Doom standing quietly at bottom-left corner */}
            <motion.div
              aria-hidden="true"
              initial={{ y: 60, opacity: 0 }}
              animate={
                isReady
                  ? { y: [0, -4, 0], opacity: 0.92 }
                  : { y: 60, opacity: 0 }
              }
              transition={{
                opacity: { duration: 0.75, delay: isReady ? 0.8 : 0 },
                y: { duration: 4.0, repeat: Infinity, ease: 'easeInOut', delay: 0.8 },
              }}
              className="pointer-events-none fixed bottom-3 left-4 z-20 sm:bottom-6 sm:left-10"
            >
              <img
                src="/assets/cutouts/doom_crossed.png"
                alt=""
                draggable={false}
                className="h-24 w-auto drop-shadow-[0_10px_24px_rgba(7,200,148,0.25)] sm:h-32"
              />
            </motion.div>

            {/* 3) Cute Loki peeking subtly from the bottom-right edge */}
            <motion.div
              aria-hidden="true"
              initial={{ x: 70, opacity: 0 }}
              animate={
                isReady
                  ? { x: [0, -3, 0], opacity: 0.9 }
                  : { x: 70, opacity: 0 }
              }
              transition={{
                opacity: { duration: 0.75, delay: isReady ? 0.95 : 0 },
                x: { duration: 4.6, repeat: Infinity, ease: 'easeInOut', delay: 0.95 },
              }}
              className="pointer-events-none fixed right-0 bottom-8 z-20 sm:bottom-14"
            >
              <img
                src="/assets/cutouts/loki_peeking.png"
                alt=""
                draggable={false}
                className="h-22 w-auto drop-shadow-[0_10px_22px_rgba(0,0,0,0.85)] sm:h-28"
              />
            </motion.div>

            {/* Bottom lip accent that catches light as the sheet smoothly lifts away */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#07C894]/65 to-transparent"
            />

            <motion.div
              initial={{ opacity: 0, scale: 1.045, filter: 'blur(8px)' }}
              animate={
                isReady
                  ? { opacity: 1, scale: 1, filter: 'blur(0px)' }
                  : { opacity: 0, scale: 1.045, filter: 'blur(8px)' }
              }
              transition={{ duration: 0.95, delay: isReady ? 0.12 : 0, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-20 flex w-full max-w-5xl flex-col items-center justify-center text-center"
            >
              {/* Top monumental comic glitch animated headline */}
              <h1 className="font-display text-[clamp(2.5rem,8.4vw,6.8rem)] leading-[0.98] font-semibold tracking-[0.06em] text-[#DBD8CC] uppercase select-none [text-shadow:0_0_42px_rgba(7,200,148,0.22)]">
                <ComicGlitchText active={isReady} delay={0.18}>
                  ARE YOU READY
                </ComicGlitchText>
              </h1>

              {/* Central interactive choice row (YES — Gold/Emerald Crest — NO) */}
              <div className="my-10 flex min-h-[76px] w-full items-center justify-center sm:my-14">
                <AnimatePresence mode="wait">
                  {!declined ? (
                    <motion.div
                      key="choice-row"
                      initial={{ opacity: 0, y: 18, scale: 0.96 }}
                      animate={
                        isReady
                          ? { opacity: 1, y: 0, scale: 1 }
                          : { opacity: 0, y: 18, scale: 0.96 }
                      }
                      exit={{ opacity: 0, y: -10 }}
                      transition={{
                        duration: 0.65,
                        delay: isReady ? 0.68 : 0,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="flex items-center justify-center gap-8 sm:gap-16"
                    >
                      <motion.button
                        type="button"
                        onClick={onEnter}
                        whileHover={{ y: -2, scale: 1.03 }}
                        whileTap={{ scale: 0.98 }}
                        transition={{ duration: 0.2 }}
                        className="group relative min-w-[118px] cursor-pointer border border-[#07C894]/75 bg-[#152416]/55 px-8 py-3.5 font-sans text-xs font-semibold tracking-[0.26em] text-[#DBD8CC] uppercase shadow-[0_0_26px_rgba(7,200,148,0.22)] transition-all duration-300 hover:border-[#41D54B] hover:bg-[#41D54B] hover:text-[#050606] hover:shadow-[0_0_36px_rgba(65,213,75,0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#07C894]/60 sm:min-w-[138px] sm:text-[13px]"
                      >
                        YES
                      </motion.button>

                      {/* Refined central vertical Doomsday gold & emerald crest */}
                      <motion.div
                        aria-hidden="true"
                        animate={{ opacity: [0.5, 1, 0.5], scale: [0.96, 1.05, 0.96] }}
                        transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
                        className="flex flex-col items-center gap-1.5"
                      >
                        <span className="h-5 w-px bg-gradient-to-b from-transparent via-[#B07D37] to-[#07C894]" />
                        <span className="h-2.5 w-2.5 rotate-45 border border-[#B07D37] bg-[#152416] shadow-[0_0_12px_rgba(176,125,55,0.75)]" />
                        <span className="h-5 w-px bg-gradient-to-t from-transparent via-[#B07D37] to-[#07C894]" />
                      </motion.div>

                      <motion.button
                        type="button"
                        onClick={() => setDeclined(true)}
                        whileHover={{ y: -2, scale: 1.03 }}
                        whileTap={{ scale: 0.98 }}
                        transition={{ duration: 0.2 }}
                        className="group relative min-w-[118px] cursor-pointer border border-[#71826A]/55 bg-transparent px-8 py-3.5 font-sans text-xs font-semibold tracking-[0.26em] text-[#DBD8CC]/90 uppercase transition-colors duration-300 hover:border-[#B07D37] hover:bg-[#78461B]/25 hover:text-[#DBD8CC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B07D37]/50 sm:min-w-[138px] sm:text-[13px]"
                      >
                        NO
                      </motion.button>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="declined-state"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                      className="flex flex-col items-center gap-4"
                    >
                      <p className="font-display text-lg italic tracking-wide text-[#71826A] sm:text-xl">
                        The tunnel remains closed until you choose to proceed.
                      </p>
                      <button
                        type="button"
                        onClick={() => setDeclined(false)}
                        className="cursor-pointer border border-[#38A88E]/60 px-6 py-2.5 font-sans text-[11px] font-semibold tracking-[0.24em] text-[#DBD8CC] uppercase transition-colors hover:border-[#41D54B] hover:bg-[#41D54B] hover:text-[#050606]"
                      >
                        RECONSIDER
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Bottom monumental comic glitch animated headline */}
              <div
                aria-hidden="true"
                className="font-display text-[clamp(2.5rem,8.4vw,6.8rem)] leading-[0.98] font-semibold tracking-[0.06em] text-[#DBD8CC] uppercase select-none [text-shadow:0_0_48px_rgba(7,200,148,0.28)]"
              >
                <ComicGlitchText
                  active={isReady}
                  delay={0.58}
                  highlightWords={['DOOMSDAY']}
                >
                  FOR DOOMSDAY ?
                </ComicGlitchText>
              </div>
            </motion.div>
          </motion.section>
        </div>
      )}
    </AnimatePresence>
  );
};
