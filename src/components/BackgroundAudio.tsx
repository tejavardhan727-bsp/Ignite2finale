import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Volume2, VolumeX } from 'lucide-react';

export interface BackgroundAudioHandle {
  playFromGesture: () => void;
}

interface BackgroundAudioProps {
  /** Pause the background soundtrack while the intro video is actively playing */
  isSuspended: boolean;
}

const AUDIO_SRC = '/assets/aistudio/audio_theme_b4e5860e.mpeg';
const AUDIO_PREF_KEY = 'ignite_2_audio_enabled_v1';

function loadAudioPreference(): boolean {
  try {
    const saved = window.localStorage.getItem(AUDIO_PREF_KEY);
    if (saved === 'false') return false;
    if (saved === 'true') return true;
  } catch {
    // Ignore storage errors in restricted frames
  }
  return true;
}

export const BackgroundAudio = forwardRef<BackgroundAudioHandle, BackgroundAudioProps>(
  function BackgroundAudio({ isSuspended }, ref) {
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const [audioEnabled, setAudioEnabled] = useState<boolean>(loadAudioPreference);
    const [isPlaying, setIsPlaying] = useState<boolean>(false);

    const audioEnabledRef = useRef(audioEnabled);
    audioEnabledRef.current = audioEnabled;
    const isSuspendedRef = useRef(isSuspended);
    isSuspendedRef.current = isSuspended;

    const attemptPlay = useCallback(() => {
      const audio = audioRef.current;
      if (!audio || !audioEnabledRef.current) return;
      audio.loop = true;
      audio.volume = 0.65;
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setIsPlaying(true);
          })
          .catch(() => {
            setIsPlaying(false);
          });
      }
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        playFromGesture: () => {
          if (!audioEnabledRef.current) return;
          const audio = audioRef.current;
          if (!audio) return;
          audio.loop = true;
          audio.volume = 0.65;
          if (!audio.paused) {
            setIsPlaying(true);
            return;
          }
          audio
            .play()
            .then(() => setIsPlaying(true))
            .catch(() => setIsPlaying(false));
        },
      }),
      []
    );

    // Persist user's audio on/off preference
    useEffect(() => {
      try {
        window.localStorage.setItem(AUDIO_PREF_KEY, String(audioEnabled));
      } catch {
        // Ignore storage errors
      }
    }, [audioEnabled]);

    // Synchronize playback with suspended state (intro video) and audioEnabled toggle
    useEffect(() => {
      const audio = audioRef.current;
      if (!audio) return;

      if (isSuspended || !audioEnabled) {
        audio.pause();
        setIsPlaying(false);
        return;
      }

      attemptPlay();
    }, [isSuspended, audioEnabled, attemptPlay]);

    // If browser autoplay policy blocked initial playback, unlock on the very next interaction
    useEffect(() => {
      if (isSuspended || !audioEnabled || isPlaying) return;

      const handleUnlock = () => {
        if (!isSuspendedRef.current && audioEnabledRef.current) {
          attemptPlay();
        }
      };

      window.addEventListener('pointerdown', handleUnlock, { passive: true });
      window.addEventListener('keydown', handleUnlock, { passive: true });
      window.addEventListener('touchstart', handleUnlock, { passive: true });

      return () => {
        window.removeEventListener('pointerdown', handleUnlock);
        window.removeEventListener('keydown', handleUnlock);
        window.removeEventListener('touchstart', handleUnlock);
      };
    }, [isSuspended, audioEnabled, isPlaying, attemptPlay]);

    const handleToggleAudio = () => {
      const audio = audioRef.current;
      if (!audio) return;

      // If audio is enabled and actively playing -> turn OFF
      if (audioEnabled && !audio.paused) {
        audio.pause();
        setAudioEnabled(false);
        setIsPlaying(false);
        return;
      }

      // Otherwise turn ON and start looping immediately inside click gesture
      setAudioEnabled(true);
      audioEnabledRef.current = true;
      audio.loop = true;
      audio.volume = 0.65;
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    };

    const handleEndedFallback = () => {
      const audio = audioRef.current;
      if (!audio || isSuspendedRef.current || !audioEnabledRef.current) return;
      audio.currentTime = 0;
      audio.play().catch(() => {});
    };

    const activeSound = audioEnabled && isPlaying;

    return (
      <>
        <audio
          ref={audioRef}
          src={AUDIO_SRC}
          loop
          preload="auto"
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={handleEndedFallback}
        />

        <AnimatePresence>
          {!isSuspended && (
            <motion.button
              key="website-audio-toggle"
              type="button"
              onClick={handleToggleAudio}
              aria-pressed={activeSound}
              aria-label={activeSound ? 'Turn website audio off' : 'Turn website audio on'}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className={`group fixed right-6 bottom-6 z-[60] inline-flex cursor-pointer items-center gap-2 border px-4 py-2 font-sans text-[11px] font-semibold tracking-[0.22em] uppercase transition-colors sm:right-9 sm:bottom-9 ${
                activeSound
                  ? 'border-[#41D54B]/70 bg-[#152416]/95 text-[#DBD8CC] shadow-[0_0_24px_rgba(65,213,75,0.28)] hover:border-[#41D54B] hover:bg-[#41D54B] hover:text-[#050606]'
                  : 'border-[#71826A]/55 bg-[#050606]/90 text-[#DBD8CC]/80 hover:border-[#38A88E] hover:bg-[#152416] hover:text-[#DBD8CC]'
              }`}
            >
              {activeSound ? (
                <>
                  <Volume2 className="h-3.5 w-3.5 text-[#41D54B] group-hover:text-[#050606]" aria-hidden="true" />
                  <span>AUDIO ON</span>
                </>
              ) : (
                <>
                  <VolumeX className="h-3.5 w-3.5 text-[#71826A]" aria-hidden="true" />
                  <span>AUDIO OFF</span>
                </>
              )}
            </motion.button>
          )}
        </AnimatePresence>
      </>
    );
  }
);
