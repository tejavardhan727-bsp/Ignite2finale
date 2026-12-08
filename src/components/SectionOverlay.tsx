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

  return (
    <AnimatePresence>
      {activeSection && (
        <motion.div
          key="section-overlay-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          role="dialog"
          aria-modal="true"
          aria-label={`${activeSection.index}. ${activeSection.title}`}
          className="fixed inset-0 z-50 flex flex-col bg-[#050606]/95 text-[#DBD8CC]"
        >
          {/* Top Architectural Section Header in Doomsday Palette */}
          <div className="shrink-0 border-b border-[#71826A]/20 bg-[#0B120C]">
            <div className="mx-auto flex w-full max-w-[1280px] items-center justify-between gap-4 px-5 py-4 sm:px-8">
              <div className="flex min-w-0 items-baseline gap-3.5">
                <span className="font-mono text-xs font-semibold tabular-nums text-[#07C894] shrink-0">
                  {activeSection.index} / 0{allSections.length}
                </span>
                <div className="min-w-0">
                  <h2 className="truncate font-display text-xl font-semibold tracking-tight text-[#DBD8CC] sm:text-2xl">
                    {activeSection.title}
                  </h2>
                </div>
              </div>

              {/* Prev / Next Section Controls + Close */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={!prevSection}
                  onClick={() => prevSection && onNavigateSection(prevSection.id)}
                  aria-label="Previous portal section"
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#71826A]/25 px-3 text-xs font-medium text-[#DBD8CC]/85 transition-colors hover:border-[#07C894]/50 hover:text-[#41D54B] disabled:cursor-not-allowed disabled:opacity-30 whitespace-nowrap"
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
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#71826A]/25 px-3 text-xs font-medium text-[#DBD8CC]/85 transition-colors hover:border-[#07C894]/50 hover:text-[#41D54B] disabled:cursor-not-allowed disabled:opacity-30 whitespace-nowrap"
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
                  className="ml-1 inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#152416] border border-[#38A88E]/40 px-3.5 text-xs font-medium text-[#DBD8CC] transition-colors hover:bg-[#41D54B] hover:text-[#050606] whitespace-nowrap"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                  <span>Tunnel</span>
                </button>
              </div>
            </div>

            {/* Subtle 7-section quick-jump strip inside overlay */}
            <div className="border-t border-[#71826A]/15 bg-[#050606]/90">
              <div className="mx-auto flex w-full max-w-[1280px] items-center gap-1 overflow-x-auto px-5 py-2 sm:px-8">
                {allSections.map((sec) => {
                  const isCurrent = sec.id === activeSection.id;
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => onNavigateSection(sec.id)}
                      className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        isCurrent
                          ? 'bg-[#152416] text-[#41D54B] border border-[#38A88E]/35'
                          : 'text-[#71826A] hover:text-[#DBD8CC]'
                      }`}
                    >
                      <span className="mr-1.5 font-mono text-[11px] tabular-nums opacity-75">
                        {sec.index}
                      </span>
                      {sec.shortTitle}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Scrollable Expanded Section Canvas */}
          <div className="relative flex-1 overflow-y-auto">
            <motion.div
              key={activeSection.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto w-full max-w-[1280px] px-5 py-8 sm:px-8 sm:py-10"
            >
              {children}
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
