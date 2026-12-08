import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { SkipForward, Volume2, VolumeX } from 'lucide-react';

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
          className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-black text-white select-none"
        >
          {/* Responsive Video Frame: Exact 16:9 ratio on mobile, screen-adaptive on larger displays */}
          <motion.div
            initial={{ scale: 1, filter: 'blur(0px) brightness(1)' }}
            animate={{ scale: 1, filter: 'blur(0px) brightness(1)' }}
            exit={{
              scale: 1.08,
              filter: 'blur(10px) brightness(1.35)',
              transition: { duration: 0.85, ease: [0.22, 1, 0.36, 1] },
            }}
            className="relative flex w-full items-center justify-center aspect-video md:aspect-auto md:h-full md:w-full"
          >
            <video
              ref={videoRef}
              src={INTRO_VIDEO_SRC}
              playsInline
              preload="auto"
              onTimeUpdate={handleTimeUpdate}
              onEnded={onComplete}
              onError={onComplete}
              className="h-full w-full object-cover md:object-contain"
            />

            {/* Fallback tap trigger only if browser blocks both unmuted and muted autoplay */}
            {needsTapToPlay && (
              <button
                type="button"
                onClick={handleManualPlay}
                className="absolute inset-0 z-10 flex cursor-pointer items-center justify-center bg-black/75"
              >
                <span className="border border-emerald-400/75 bg-black/90 px-8 py-3.5 font-sans text-xs font-semibold tracking-[0.26em] text-emerald-100 uppercase transition-colors hover:bg-emerald-400 hover:text-black">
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
                'radial-gradient(ellipse 68% 58% at 50% 50%, rgba(110, 231, 183, 0.72) 0%, rgba(16, 185, 129, 0.46) 36%, rgba(4, 24, 15, 0.82) 72%, rgba(2, 6, 4, 0.96) 100%)',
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
                'linear-gradient(90deg, transparent 0%, rgba(16,185,129,0.7) 20%, rgba(209,250,229,1) 50%, rgba(16,185,129,0.7) 80%, transparent 100%)',
              boxShadow:
                '0 0 28px 6px rgba(16, 185, 129, 0.85), 0 0 70px 16px rgba(52, 211, 153, 0.45)',
            }}
          />

          {/* Bottom-Right Controls: Sound Toggle + Skip Intro */}
          <motion.div
            exit={{ opacity: 0, y: 10, transition: { duration: 0.25 } }}
            className="fixed right-5 bottom-6 z-20 flex items-center gap-3 sm:right-8 sm:bottom-8"
          >
            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={isMuted ? 'Unmute intro audio' : 'Mute intro audio'}
              className="inline-flex cursor-pointer items-center gap-2 border border-white/30 bg-black/80 px-4 py-2.5 font-sans text-[11px] font-medium tracking-[0.2em] text-white/90 uppercase transition-colors hover:border-emerald-300 hover:bg-emerald-300 hover:text-black"
            >
              {isMuted ? (
                <>
                  <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>UNMUTE</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>SOUND ON</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onComplete}
              className="group inline-flex cursor-pointer items-center gap-2 border border-emerald-400/65 bg-black/85 px-6 py-2.5 font-sans text-[11px] font-semibold tracking-[0.26em] text-emerald-50 uppercase transition-colors hover:border-emerald-300 hover:bg-emerald-300 hover:text-[#04120B] sm:text-xs"
            >
              <span>SKIP INTRO</span>
              <SkipForward
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          </motion.div>

          {/* Minimal Bottom Hairline Progress Indicator in Doomsday Emerald */}
          <motion.div
            aria-hidden="true"
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
            className="pointer-events-none fixed inset-x-0 bottom-0 z-20 h-[2px] bg-white/10"
          >
            <div
              className="h-full bg-gradient-to-r from-emerald-500 via-emerald-300 to-emerald-100 transition-[width] duration-150 ease-linear shadow-[0_0_12px_rgba(52,211,153,0.85)]"
              style={{ width: `${(progress * 100).toFixed(2)}%` }}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
