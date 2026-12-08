import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Bell, Menu, RotateCcw, X } from 'lucide-react';
import type { AnnouncementItem, CorridorSectionMeta, SectionId } from '../types/portal';
import { AudioHeadphonesButton } from './BackgroundAudio';

interface PortalHeaderProps {
  sections: CorridorSectionMeta[];
  activeSectionId: SectionId | null;
  isAtEntry: boolean;
  isExploring: boolean;
  announcements: AnnouncementItem[];
  audioActive: boolean;
  onToggleAudio: () => void;
  onGoHome: () => void;
  onSelectSection: (sectionId: SectionId) => void;
  onReplayIntro: () => void;
  showReplay: boolean;
}

export const PortalHeader: React.FC<PortalHeaderProps> = ({
  sections,
  activeSectionId,
  isAtEntry,
  isExploring,
  announcements,
  audioActive,
  onToggleAudio,
  onGoHome,
  onSelectSection,
  onReplayIntro,
  showReplay,
}) => {
  const [announcementsOpen, setAnnouncementsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hasReadAnnouncements, setHasReadAnnouncements] = useState(false);

  const handleOpenAnnouncements = () => {
    setAnnouncementsOpen((prev) => !prev);
    setHasReadAnnouncements(true);
    setMobileMenuOpen(false);
  };

  const handleNavClick = (sectionId: SectionId) => {
    setMobileMenuOpen(false);
    setAnnouncementsOpen(false);
    onSelectSection(sectionId);
  };

  const handleHomeClick = () => {
    setMobileMenuOpen(false);
    setAnnouncementsOpen(false);
    onGoHome();
  };

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-[55] border-b border-[#71826A]/20 bg-[#050606]/92 text-[#DBD8CC]">
        <div className="mx-auto flex h-14 w-full max-w-[1440px] items-center justify-between gap-3 px-4 sm:h-16 sm:px-7">
          {/* LEFT: [Ig 2.0] | IGNITE 2.0 — clicking returns smoothly to the starting of the tunnel */}
          <button
            type="button"
            onClick={handleHomeClick}
            title="Return to tunnel start"
            className="group flex shrink-0 cursor-pointer items-center gap-2.5 text-left transition-opacity hover:opacity-90"
          >
            <img
              src="/assets/cutouts/ignite_logo.png"
              alt="Ig 2.0"
              draggable={false}
              className="h-7 w-auto sm:h-8"
            />
            <span className="h-5 w-px bg-[#DBD8CC]/35" aria-hidden="true" />
            <span className="font-display text-sm font-bold tracking-[0.18em] text-[#DBD8CC] uppercase sm:text-[17px]">
              IGNITE <span className="text-[#07C894]">2.0</span>
            </span>
          </button>

          {/* CENTER (DESKTOP): Sleek single-row nav links matching reference header */}
          <nav
            aria-label="Portal sections"
            className="hidden items-center gap-5 lg:flex xl:gap-6"
          >
            <button
              type="button"
              onClick={handleHomeClick}
              className={`relative cursor-pointer py-1.5 font-sans text-[13px] font-medium tracking-wide transition-colors ${
                isAtEntry && !isExploring
                  ? 'text-[#FFFFFF]'
                  : 'text-[#DBD8CC]/70 hover:text-[#FFFFFF]'
              }`}
            >
              Home
              {isAtEntry && !isExploring && (
                <span className="absolute inset-x-0 -bottom-0.5 h-[2px] bg-[#07C894]" />
              )}
            </button>

            {sections.map((sec) => {
              const isCurrent = activeSectionId === sec.id && (!isAtEntry || isExploring);
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => handleNavClick(sec.id)}
                  className={`relative cursor-pointer py-1.5 font-sans text-[13px] font-medium tracking-wide transition-colors whitespace-nowrap ${
                    isCurrent
                      ? 'text-[#FFFFFF]'
                      : 'text-[#DBD8CC]/70 hover:text-[#FFFFFF]'
                  }`}
                >
                  {sec.shortTitle}
                  {isCurrent && (
                    <span className="absolute inset-x-0 -bottom-0.5 h-[2px] bg-[#07C894]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* RIGHT: Notifications/Announcements + Circular Headphones + Compact Replay + Mobile Menu */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            {/* Announcements / Notifications Bell Button beside Sound */}
            <button
              type="button"
              onClick={handleOpenAnnouncements}
              aria-label="Important announcements and notifications"
              title="Announcements & Notifications"
              className={`relative inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border transition-all duration-200 sm:h-9 sm:w-9 ${
                announcementsOpen
                  ? 'border-[#07C894] bg-[#07C894] text-[#050606]'
                  : 'border-[#DBD8CC]/30 bg-[#050606]/80 text-[#DBD8CC]/80 hover:border-[#07C894] hover:text-[#07C894]'
              }`}
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              {!hasReadAnnouncements && announcements.length > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#41D54B] font-mono text-[9px] font-bold text-[#050606]"
                >
                  {announcements.length}
                </span>
              )}
            </button>

            {/* Circular Glowing Emerald Headphones Audio Toggle */}
            <AudioHeadphonesButton active={audioActive} onToggle={onToggleAudio} />

            {/* Compact Replay Intro Action (proportional & subtle) */}
            {showReplay && !isExploring && (
              <button
                type="button"
                onClick={onReplayIntro}
                title="Replay Intro Video"
                className="hidden h-8 cursor-pointer items-center gap-1.5 rounded-sm border border-[#DBD8CC]/25 bg-[#050606]/80 px-2.5 font-sans text-[10px] font-semibold tracking-[0.16em] text-[#DBD8CC]/80 uppercase transition-colors hover:border-[#07C894] hover:text-[#07C894] sm:inline-flex sm:h-9"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span className="hidden xl:inline">REPLAY</span>
              </button>
            )}

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen((prev) => !prev);
                setAnnouncementsOpen(false);
              }}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm border border-[#DBD8CC]/25 bg-[#050606]/80 text-[#DBD8CC] transition-colors hover:border-[#07C894] hover:text-[#07C894] lg:hidden sm:h-9 sm:w-9"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* ANNOUNCEMENTS & NOTIFICATIONS DRAWER */}
      <AnimatePresence>
        {announcementsOpen && (
          <motion.aside
            key="announcements-popover"
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            aria-label="Important Announcements"
            className="fixed top-16 right-3 z-[65] flex max-h-[75dvh] w-[min(92vw,390px)] flex-col overflow-hidden border border-[#07C894]/40 bg-[#080F09]/96 text-[#DBD8CC] shadow-[0_24px_64px_rgba(0,0,0,0.85)] sm:top-[70px] sm:right-7"
          >
            <div className="flex items-center justify-between border-b border-[#71826A]/25 px-4 py-3">
              <div>
                <p className="font-mono text-[10px] font-semibold tracking-[0.22em] text-[#07C894] uppercase">
                  LIVE DISPATCHES
                </p>
                <h3 className="font-display text-base font-semibold text-[#DBD8CC]">
                  Announcements & Updates
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setAnnouncementsOpen(false)}
                aria-label="Close announcements"
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center border border-[#71826A]/30 text-[#DBD8CC]/70 transition-colors hover:border-[#07C894] hover:text-[#07C894]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {announcements.map((item) => (
                <article
                  key={item.id}
                  className="border border-[#71826A]/25 bg-[#050606]/85 p-3.5 transition-colors hover:border-[#07C894]/45"
                >
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#B07D37] uppercase">
                      {item.priority === 'Pinned' ? 'PINNED · ' : ''}
                      {item.category}
                    </span>
                    <span className="font-mono text-[10px] text-[#71826A]">{item.timestamp}</span>
                  </div>
                  <h4 className="font-display text-sm font-semibold text-[#DBD8CC]">
                    {item.title}
                  </h4>
                  <p className="mt-1.5 font-sans text-xs leading-relaxed text-[#DBD8CC]/80">
                    {item.body}
                  </p>
                  {item.actionNote && (
                    <p className="mt-2 border-l-2 border-[#07C894] pl-2.5 font-sans text-[11px] font-medium text-[#07C894]">
                      {item.actionNote}
                    </p>
                  )}
                </article>
              ))}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* MOBILE SLIDE-DOWN NAVIGATION MENU */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            key="mobile-nav-drawer"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-0 top-14 z-[64] border-b border-[#07C894]/30 bg-[#050606]/98 px-4 py-4 shadow-[0_24px_50px_rgba(0,0,0,0.9)] lg:hidden sm:top-16"
          >
            <nav aria-label="Mobile navigation" className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleHomeClick}
                className={`cursor-pointer border px-3 py-2.5 text-left font-sans text-xs font-semibold tracking-wider uppercase transition-colors ${
                  isAtEntry && !isExploring
                    ? 'border-[#07C894] bg-[#152416] text-[#41D54B]'
                    : 'border-[#71826A]/25 text-[#DBD8CC]/85 hover:border-[#07C894]/50'
                }`}
              >
                00 · Tunnel Start
              </button>
              {sections.map((sec) => {
                const isCurrent = activeSectionId === sec.id && (!isAtEntry || isExploring);
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => handleNavClick(sec.id)}
                    className={`cursor-pointer border px-3 py-2.5 text-left font-sans text-xs font-semibold tracking-wider uppercase transition-colors ${
                      isCurrent
                        ? 'border-[#07C894] bg-[#152416] text-[#41D54B]'
                        : 'border-[#71826A]/25 text-[#DBD8CC]/85 hover:border-[#07C894]/50'
                    }`}
                  >
                    {sec.index} · {sec.shortTitle}
                  </button>
                );
              })}
            </nav>

            <div className="mt-3 flex items-center justify-between border-t border-[#71826A]/20 pt-3">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onReplayIntro();
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 font-sans text-[11px] font-semibold tracking-[0.18em] text-[#DBD8CC]/80 uppercase hover:text-[#07C894]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Replay Intro Video</span>
              </button>
              <span className="font-mono text-[10px] text-[#71826A]">14 DEC 2026</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
