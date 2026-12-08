import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { HeadphoneOff, Headphones } from 'lucide-react';

export interface BackgroundAudioHandle {
  playFromGesture: () => void;
  toggleAudio: () => void;
}

interface BackgroundAudioProps {
  /** Pause the background soundtrack while the intro video is actively playing */
  isSuspended: boolean;
  /** Report live sound active state upward so top-bar Headphones icon buttons stay in sync */
  onActiveChange?: (isActive: boolean) => void;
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

/**
 * Reusable architectural Headphones Audio ON/OFF icon button in the Doomsday palette.
 * Placed cleanly in the top bar of the entrance gate, tunnel, and section overlays.
 */
export const AudioHeadphonesButton: React.FC<{
  active: boolean;
  onToggle: () => void;
  className?: string;
}> = ({ active, onToggle, className = '' }) => (
  <button
    type="button"
    onClick={onToggle}
    aria-pressed={active}
    aria-label={active ? 'Turn website audio off' : 'Turn website audio on'}
    title={active ? 'Audio On — Click to Mute' : 'Audio Off — Click to Enable'}
    className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border transition-all duration-200 sm:h-9 sm:w-9 ${
      active
        ? 'border-[#07C894]/80 bg-[#07C894]/12 text-[#07C894] shadow-[0_0_16px_rgba(7,200,148,0.28)] hover:border-[#41D54B] hover:bg-[#07C894] hover:text-[#050606]'
        : 'border-[#DBD8CC]/30 bg-[#050606]/80 text-[#DBD8CC]/65 hover:border-[#07C894]/70 hover:text-[#DBD8CC]'
    } ${className}`}
  >
    {active ? (
      <Headphones className="h-4 w-4" aria-hidden="true" />
    ) : (
      <HeadphoneOff className="h-4 w-4" aria-hidden="true" />
    )}
  </button>
);

export const BackgroundAudio = forwardRef<BackgroundAudioHandle, BackgroundAudioProps>(
  function BackgroundAudio({ isSuspended, onActiveChange }, ref) {
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const [audioEnabled, setAudioEnabled] = useState<boolean>(loadAudioPreference);
    const [isPlaying, setIsPlaying] = useState<boolean>(false);

    const audioEnabledRef = useRef(audioEnabled);
    audioEnabledRef.current = audioEnabled;
    const isSuspendedRef = useRef(isSuspended);
    isSuspendedRef.current = isSuspended;
    const onActiveChangeRef = useRef(onActiveChange);
    onActiveChangeRef.current = onActiveChange;

    const activeSound = audioEnabled && isPlaying;

    useEffect(() => {
      onActiveChangeRef.current?.(activeSound);
    }, [activeSound]);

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

    const toggleAudio = useCallback(() => {
      const audio = audioRef.current;
      if (!audio) return;

      if (audioEnabledRef.current && !audio.paused) {
        audio.pause();
        setAudioEnabled(false);
        audioEnabledRef.current = false;
        setIsPlaying(false);
        return;
      }

      setAudioEnabled(true);
      audioEnabledRef.current = true;
      audio.loop = true;
      audio.volume = 0.65;
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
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
        toggleAudio,
      }),
      [toggleAudio]
    );

    useEffect(() => {
      try {
        window.localStorage.setItem(AUDIO_PREF_KEY, String(audioEnabled));
      } catch {
        // Ignore storage errors
      }
    }, [audioEnabled]);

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

    const handleEndedFallback = () => {
      const audio = audioRef.current;
      if (!audio || isSuspendedRef.current || !audioEnabledRef.current) return;
      audio.currentTime = 0;
      audio.play().catch(() => {});
    };

    return (
      <audio
        ref={audioRef}
        src={AUDIO_SRC}
        loop
        preload="auto"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={handleEndedFallback}
      />
    );
  }
);
