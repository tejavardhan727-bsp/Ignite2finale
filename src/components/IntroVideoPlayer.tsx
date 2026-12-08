import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { SkipForward } from 'lucide-react';

interface IntroVideoPlayerProps {
  isVisible: boolean;
  preferUnmuted?: boolean;
  onComplete: () => void;
}

const INTRO_VIDEO_SRC = '/assets/aistudio/new_intro_283d9b72.mp4';

export const IntroVideoPlayer: React.FC<IntroVideoPlayerProps> = ({
  isVisible,
  preferUnmuted = false,
  onComplete,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isMuted, setIsMuted] = useState<boolean>(!preferUnmuted);
  const [progress, setProgress] = useState<number>(0);
  const [needsTapToPlay, setNeedsTapToPlay] = useState<boolean>(false);

  useEffect(() => {
    if (!isVisible) return;
    const video = videoRef.current;
    if (!video) return;

    let cancelled = false;
    setProgress(0);
    setNeedsTapToPlay(false);
    video.currentTime = 0;

    const startPlayback = async () => {
      try {
        video.muted = false;
        setIsMuted(false);
        await video.play();
      } catch {
        if (cancelled) return;
        try {
          video.muted = true;
          setIsMuted(true);
          await video.play();
        } catch {
          if (!cancelled) {
            setNeedsTapToPlay(true);
          }
        }
      }
    };

    startPlayback();

    return () => {
      cancelled = true;
      video.pause();
    };
  }, [isVisible, preferUnmuted]);

  useEffect(() => {
    if (!isVisible) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onComplete();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isVisible, onComplete]);

  const handleToggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !video.muted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
    if (video.paused) {
      video.play().catch(() => {});
    }
  };

  const handleManualPlay = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = false;
    setIsMuted(false);
    setNeedsTapToPlay(false);
    video.play().catch(() => {});
  };

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video || !video.duration) return;
    setProgress(Math.min(1, video.currentTime / video.duration));
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="intro-video-stage"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{
            opacity: 0,
            transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
          }}
          transition={{ duration: 0.45 }}
          role="dialog"
          aria-modal="true"
          aria-label="IGNITE 2.0 Intro Video"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#050606] text-[#DBD8CC] select-none"
        >
          {/* Top-Left Clean Brand Lockup: Ig 2.0 | IGNITE 2.0 */}
          <motion.div
            exit={{ opacity: 0, y: -8, transition: { duration: 0.25 } }}
            className="pointer-events-none fixed top-4 left-4 z-20 flex items-center gap-2.5 sm:top-6 sm:left-7"
          >
            <img
              src="/assets/cutouts/ignite_logo.png"
              alt="Ig 2.0"
              draggable={false}
              className="h-7 w-auto opacity-95 sm:h-8"
            />
            <span className="h-5 w-px bg-[#DBD8CC]/30" aria-hidden="true" />
            <span className="font-display text-sm font-bold tracking-[0.18em] text-[#DBD8CC] uppercase sm:text-base">
              IGNITE <span className="text-[#07C894]">2.0</span>
            </span>
          </motion.div>

          {/* Exact current screen size on desktop (100vw x 100dvh object-cover) & exact 16:9 ratio on mobile */}
          <motion.div
            initial={{ scale: 1, filter: 'blur(0px) brightness(1)' }}
            animate={{ scale: 1, filter: 'blur(0px) brightness(1)' }}
            exit={{
              scale: 1.06,
              filter: 'blur(10px) brightness(1.3)',
              transition: { duration: 0.85, ease: [0.22, 1, 0.36, 1] },
            }}
            className="relative flex w-full items-center justify-center aspect-video md:aspect-auto md:h-dvh md:w-screen"
          >
            <video
              ref={videoRef}
              src={INTRO_VIDEO_SRC}
              playsInline
              preload="auto"
              onTimeUpdate={handleTimeUpdate}
              onEnded={onComplete}
              onError={onComplete}
              className="h-full w-full object-cover"
            />

            {needsTapToPlay && (
              <button
                type="button"
                onClick={handleManualPlay}
                className="absolute inset-0 z-10 flex cursor-pointer items-center justify-center bg-[#050606]/75"
              >
                <span className="border border-[#DBD8CC]/50 bg-[#050606]/90 px-6 py-2.5 font-sans text-[11px] font-semibold tracking-[0.22em] text-[#DBD8CC] uppercase transition-colors hover:border-[#07C894] hover:text-[#07C894]">
                  PLAY INTRO
                </span>
              </button>
            )}
          </motion.div>

          {/* Avengers: Doomsday Emerald Energy Surge Overlay triggered smoothly on exit */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.72 }}
            animate={{ opacity: 0, scale: 0.72 }}
            exit={{
              opacity: [0, 0.88, 0],
              scale: [0.72, 1.22, 1.55],
              transition: { duration: 0.88, times: [0, 0.42, 1], ease: [0.22, 1, 0.36, 1] },
            }}
            className="pointer-events-none fixed inset-0 z-30"
            style={{
              background:
                'radial-gradient(ellipse 68% 58% at 50% 50%, rgba(65, 213, 75, 0.72) 0%, rgba(7, 200, 148, 0.46) 36%, rgba(21, 36, 22, 0.85) 72%, rgba(5, 6, 6, 0.96) 100%)',
            }}
          />

          {/* Luminous Emerald Horizon Beam sweeping cleanly across center during video handoff */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scaleX: 0 }}
            animate={{ opacity: 0, scaleX: 0 }}
            exit={{
              opacity: [0, 1, 0],
              scaleX: [0.05, 1.15, 1.3],
              transition: { duration: 0.78, times: [0, 0.45, 1], ease: [0.22, 1, 0.36, 1] },
            }}
            className="pointer-events-none fixed inset-x-0 top-1/2 z-40 h-[2px] -translate-y-1/2"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(7,200,148,0.85) 28%, rgba(219,216,204,1) 50%, rgba(65,213,75,0.85) 72%, transparent 100%)',
              boxShadow:
                '0 0 28px 6px rgba(65, 213, 75, 0.85), 0 0 70px 16px rgba(7, 200, 148, 0.45)',
            }}
          />

          {/* Simple, compact, minimal Top-Right Controls: Emoji-only Sound + Compact Skip Intro */}
          <motion.div
            exit={{ opacity: 0, y: -8, transition: { duration: 0.2 } }}
            className="fixed top-4 right-4 z-20 flex items-center gap-2 sm:top-6 sm:right-7"
          >
            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={isMuted ? 'Unmute intro audio' : 'Mute intro audio'}
              title={isMuted ? 'Sound Off' : 'Sound On'}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#DBD8CC]/30 bg-[#050606]/75 text-sm leading-none transition-colors hover:border-[#07C894] sm:h-9 sm:w-9"
            >
              <span aria-hidden="true">{isMuted ? '🔇' : '🔊'}</span>
            </button>

            <button
              type="button"
              onClick={onComplete}
              className="group inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-sm border border-[#DBD8CC]/30 bg-[#050606]/75 px-3 font-sans text-[10px] font-medium tracking-[0.2em] text-[#DBD8CC]/90 uppercase transition-colors hover:border-[#07C894] hover:text-[#07C894] sm:h-9 sm:px-3.5"
            >
              <span>SKIP INTRO</span>
              <SkipForward
                className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          </motion.div>

          {/* Minimal Bottom Hairline Progress Indicator */}
          <motion.div
            aria-hidden="true"
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
            className="pointer-events-none fixed inset-x-0 bottom-0 z-20 h-[2px] bg-white/10"
          >
            <div
              className="h-full bg-[#07C894] transition-[width] duration-150 ease-linear"
              style={{ width: `${(progress * 100).toFixed(2)}%` }}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
