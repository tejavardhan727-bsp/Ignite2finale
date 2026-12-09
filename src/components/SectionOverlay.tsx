import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import type { CorridorSectionMeta, SectionId } from '../types/portal';

interface SectionOverlayProps {
  activeSection: CorridorSectionMeta | null;
  allSections: CorridorSectionMeta[];
  onClose: () => void;
  onNavigateSection: (sectionId: SectionId) => void;
  children: React.ReactNode;
}

const SECTION_CUTE_STICKER: Record<SectionId, string> = {
  'participant-details': '/assets/cutouts/doom_crossed.png',
  'event-timeline': '/assets/cutouts/loki_peeking.png',
  'assigned-volunteers': '/assets/cutouts/spiderman_hanging.png',
  'food-coupons': '/assets/cutouts/thor_peeking.png',
  'judges-panel': '/assets/cutouts/doom_glow.png',
  'pitching-slots': '/assets/cutouts/cap_peeking.png',
  'help-desk': '/assets/cutouts/ironman_peeking.png',
  announcements: '/assets/cutouts/hulk_peeking.png',
};

export const SectionOverlay: React.FC<SectionOverlayProps> = ({
  activeSection,
  allSections,
  onClose,
  onNavigateSection,
  children,
}) => {
  useEffect(() => {
    if (!activeSection) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [activeSection, onClose]);

  const currentIdx = activeSection
    ? allSections.findIndex((s) => s.id === activeSection.id)
    : -1;
  const prevSection = currentIdx > 0 ? allSections[currentIdx - 1] : null;
  const nextSection =
    currentIdx >= 0 && currentIdx < allSections.length - 1
      ? allSections[currentIdx + 1]
      : null;

  const isJarvisTimeline = activeSection?.id === 'event-timeline';

  return (
    <AnimatePresence>
      {activeSection && (
        <motion.div
          key="section-overlay-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          role="dialog"
          aria-modal="true"
          aria-label={`${activeSection.index}. ${activeSection.title}`}
          // Event Timeline uses pure deep obsidian backdrop (NO tunnel visible behind it!) with spinning redesigned J.A.R.V.I.S. core
          className={`fixed inset-x-0 top-14 bottom-0 z-50 flex flex-col text-[#DBD8CC] sm:top-16 ${
            isJarvisTimeline ? 'bg-[#040505]' : 'bg-[#050606]/96'
          }`}
        >
          {/* PURE DARK BACKGROUND + PERFECTLY CIRCULAR BACKGROUND-LESS J.A.R.V.I.S. HOLOGRAM FOR EVENT TIMELINE */}
          {isJarvisTimeline && (
            <div
              aria-hidden="true"
              className="pointer-events-none fixed inset-x-0 top-14 bottom-0 z-0 flex items-center justify-center overflow-hidden bg-[#040505] sm:top-16"
            >
              {/* Subtle Deep Golden-Obsidian Radial Vignette */}
              <div
                className="absolute h-[840px] w-[840px] rounded-full opacity-70"
                style={{
                  background:
                    'radial-gradient(circle, rgba(245,158,11,0.20) 0%, rgba(176,125,55,0.09) 34%, rgba(7,200,148,0.03) 56%, rgba(4,5,5,0) 74%)',
                }}
              />

              {/* Outer Counter-Rotating Precision Orbital Rings */}
              <motion.svg
                viewBox="0 0 640 640"
                className="absolute h-[min(92vw,680px)] w-[min(92vw,680px)] opacity-45"
                animate={{ rotate: -360 }}
                transition={{ duration: 64, repeat: Infinity, ease: 'linear' }}
              >
                <circle
                  cx="320"
                  cy="320"
                  r="298"
                  fill="none"
                  stroke="#B07D37"
                  strokeWidth="0.9"
                  strokeDasharray="6 14"
                />
                <circle
                  cx="320"
                  cy="320"
                  r="264"
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="0.8"
                  strokeDasharray="28 16 4 16"
                  opacity="0.6"
                />
                <ellipse
                  cx="320"
                  cy="320"
                  rx="308"
                  ry="172"
                  fill="none"
                  stroke="#B07D37"
                  strokeWidth="0.85"
                  opacity="0.52"
                  transform="rotate(-24 320 320)"
                />
                <ellipse
                  cx="320"
                  cy="320"
                  rx="308"
                  ry="172"
                  fill="none"
                  stroke="#07C894"
                  strokeWidth="0.7"
                  opacity="0.32"
                  transform="rotate(36 320 320)"
                />
              </motion.svg>

              {/* Perfectly Shaped Reconstructed Background-Less J.A.R.V.I.S. Golden Neural Sphere */}
              <motion.img
                src="/assets/cutouts/jarvis_perfect_orb_nobg.png"
                alt=""
                draggable={false}
                animate={{
                  rotate: [0, 360],
                  scale: [0.98, 1.035, 0.98],
                }}
                transition={{
                  rotate: { duration: 44, repeat: Infinity, ease: 'linear' },
                  scale: { duration: 8, repeat: Infinity, ease: 'easeInOut' },
                }}
                className="relative h-[min(82vw,560px)] w-[min(82vw,560px)] object-contain opacity-92 drop-shadow-[0_0_54px_rgba(245,158,11,0.42)]"
              />
            </div>
          )}

          {/* Compact Formal Section Sub-Bar */}
          <div
            className={`relative z-10 shrink-0 border-b border-[#71826A]/20 ${
              isJarvisTimeline ? 'bg-[#040505]/65' : 'bg-[#0B120C]'
            }`}
          >
            <div className="mx-auto flex w-full max-w-[1280px] items-center justify-between gap-4 px-5 py-2.5 sm:px-8">
              <div className="flex min-w-0 items-center gap-3">
                <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-[#07C894]">
                  {activeSection.index} / 0{allSections.length}
                </span>
                <span className="h-4 w-px bg-[#71826A]/30" aria-hidden="true" />
                <h2 className="truncate font-display text-base font-semibold tracking-[0.06em] text-[#DBD8CC] uppercase sm:text-lg">
                  {activeSection.title}
                </h2>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  disabled={!prevSection}
                  onClick={() => prevSection && onNavigateSection(prevSection.id)}
                  aria-label="Previous portal section"
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 border border-[#71826A]/25 px-2.5 text-xs font-medium text-[#DBD8CC]/85 transition-colors hover:border-[#07C894]/50 hover:text-[#41D54B] disabled:cursor-not-allowed disabled:opacity-30 whitespace-nowrap sm:h-9 sm:px-3"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden md:inline">
                    {prevSection ? `${prevSection.index}. ${prevSection.shortTitle}` : 'Prev'}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={!nextSection}
                  onClick={() => nextSection && onNavigateSection(nextSection.id)}
                  aria-label="Next portal section"
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 border border-[#71826A]/25 px-2.5 text-xs font-medium text-[#DBD8CC]/85 transition-colors hover:border-[#07C894]/50 hover:text-[#41D54B] disabled:cursor-not-allowed disabled:opacity-30 whitespace-nowrap sm:h-9 sm:px-3"
                >
                  <span className="hidden md:inline">
                    {nextSection ? `${nextSection.index}. ${nextSection.shortTitle}` : 'Next'}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Return to 3D Tunnel"
                  className="ml-1 inline-flex h-8 cursor-pointer items-center gap-1.5 border border-[#38A88E]/50 bg-[#152416] px-3 text-xs font-semibold tracking-wider text-[#DBD8CC] uppercase transition-colors hover:border-[#41D54B] hover:bg-[#41D54B] hover:text-[#050606] whitespace-nowrap sm:h-9 sm:px-3.5"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Tunnel</span>
                </button>
              </div>
            </div>
          </div>

          {/* Scrollable Expanded Section Canvas */}
          <div className="relative z-10 flex-1 overflow-y-auto">
            <motion.div
              key={activeSection.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto w-full max-w-[1280px] px-5 py-8 pb-24 sm:px-8 sm:py-10 sm:pb-24"
            >
              {children}
            </motion.div>

            {/* Subtle single cute Avenger Easter-egg tucked cleanly at bottom-right */}
            <img
              src={SECTION_CUTE_STICKER[activeSection.id]}
              alt=""
              aria-hidden="true"
              draggable={false}
              className="pointer-events-none fixed right-3 bottom-2 z-20 hidden h-20 w-auto opacity-85 drop-shadow-[0_8px_18px_rgba(0,0,0,0.85)] sm:block"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
