import React, { useEffect, useMemo, useRef, useState } from 'react';

export interface ComicGlitchTextProps {
  children: string;
  className?: string;
  /** Controls when the comic glitch reveal fires (defaults to true) */
  active?: boolean;
  /** Initial delay in seconds before word-by-word reveal begins */
  delay?: number;
  /** Words to emphasize with Doomsday glowing emerald accent */
  highlightWords?: string[];
  /** Enable periodic comic print-misregistration glitch pulses after reveal */
  periodicGlitch?: boolean;
}

const GLITCH_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&/?!';

function scrambleWord(word: string, seed: number): string {
  return word
    .split('')
    .map((ch, idx) => {
      if (ch === ' ' || ch === '?' || ch === '!') return ch;
      const code = Math.abs((seed * 31 + idx * 17) % GLITCH_CHARS.length);
      return GLITCH_CHARS[code];
    })
    .join('');
}

interface WordGlitchState {
  revealed: boolean;
  glitchPhase: number; // 0 = locked clean, 1..3 = stepped 24fps comic tear frames
  scrambled: string;
}

/**
 * Spider-Verse / Comic-Book 24fps stepped glitch text reveal with print misregistration,
 * horizontal torn slices, halftone burst accent, and chromatic Doomsday offset ghosts.
 */
export const ComicGlitchText: React.FC<ComicGlitchTextProps> = ({
  children,
  className = '',
  active = true,
  delay = 0,
  highlightWords = [],
  periodicGlitch = true,
}) => {
  const words = useMemo(
    () =>
      children
        .trim()
        .split(/\s+/)
        .filter(Boolean),
    [children]
  );

  const highlightSet = useMemo(
    () => new Set(highlightWords.map((w) => w.toUpperCase())),
    [highlightWords]
  );

  const [reducedMotion, setReducedMotion] = useState(false);
  const [wordStates, setWordStates] = useState<WordGlitchState[]>(() =>
    words.map((w) => ({ revealed: false, glitchPhase: 0, scrambled: w }))
  );

  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];

    if (!active) {
      setWordStates(words.map((w) => ({ revealed: false, glitchPhase: 0, scrambled: w })));
      return;
    }

    if (reducedMotion) {
      setWordStates(words.map((w) => ({ revealed: true, glitchPhase: 0, scrambled: w })));
      return;
    }

    // 24fps stepped comic cadence (~42ms per comic frame)
    const FRAME_MS = 42;
    const WORD_STAGGER_MS = 155;
    const baseDelayMs = Math.max(0, Math.round(delay * 1000));

    words.forEach((word, idx) => {
      const startMs = baseDelayMs + idx * WORD_STAGGER_MS;

      // Frame 1: hard scrambled comic flash + heavy misregistration slice
      timersRef.current.push(
        window.setTimeout(() => {
          setWordStates((prev) => {
            const next = [...prev];
            next[idx] = {
              revealed: true,
              glitchPhase: 1,
              scrambled: scrambleWord(word, idx + 3),
            };
            return next;
          });
        }, startMs)
      );

      // Frame 2: second 24fps tear frame with partial character snap
      timersRef.current.push(
        window.setTimeout(() => {
          setWordStates((prev) => {
            const next = [...prev];
            const partial = word
              .split('')
              .map((ch, cIdx) => (cIdx % 2 === 0 ? ch : scrambleWord(ch, idx + cIdx + 7)))
              .join('');
            next[idx] = {
              revealed: true,
              glitchPhase: 2,
              scrambled: partial,
            };
            return next;
          });
        }, startMs + FRAME_MS * 2)
      );

      // Frame 3: real word with sharp comic chromatic snap-back
      timersRef.current.push(
        window.setTimeout(() => {
          setWordStates((prev) => {
            const next = [...prev];
            next[idx] = {
              revealed: true,
              glitchPhase: 3,
              scrambled: word,
            };
            return next;
          });
        }, startMs + FRAME_MS * 4)
      );

      // Frame 4: clean locked comic ink
      timersRef.current.push(
        window.setTimeout(() => {
          setWordStates((prev) => {
            const next = [...prev];
            next[idx] = {
              revealed: true,
              glitchPhase: 0,
              scrambled: word,
            };
            return next;
          });
        }, startMs + FRAME_MS * 6)
      );
    });

    // Subtle periodic comic-panel misregistration twitch on a single word
    let intervalId = 0;
    if (periodicGlitch && words.length > 0) {
      const settleAt = baseDelayMs + words.length * WORD_STAGGER_MS + 700;
      timersRef.current.push(
        window.setTimeout(() => {
          let tickCount = 0;
          intervalId = window.setInterval(() => {
            tickCount += 1;
            const targetIdx = tickCount % words.length;
            const targetWord = words[targetIdx];

            setWordStates((prev) => {
              const next = [...prev];
              if (!next[targetIdx]) return prev;
              next[targetIdx] = {
                revealed: true,
                glitchPhase: 2,
                scrambled: scrambleWord(targetWord, tickCount + 11),
              };
              return next;
            });

            timersRef.current.push(
              window.setTimeout(() => {
                setWordStates((prev) => {
                  const next = [...prev];
                  if (!next[targetIdx]) return prev;
                  next[targetIdx] = {
                    revealed: true,
                    glitchPhase: 3,
                    scrambled: targetWord,
                  };
                  return next;
                });
              }, 55)
            );

            timersRef.current.push(
              window.setTimeout(() => {
                setWordStates((prev) => {
                  const next = [...prev];
                  if (!next[targetIdx]) return prev;
                  next[targetIdx] = {
                    revealed: true,
                    glitchPhase: 0,
                    scrambled: targetWord,
                  };
                  return next;
                });
              }, 125)
            );
          }, 2600);
        }, settleAt)
      );
    }

    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
      if (intervalId) window.clearInterval(intervalId);
    };
  }, [active, delay, periodicGlitch, reducedMotion, words]);

  return (
    <span
      className={`inline-flex flex-wrap items-center justify-center gap-x-[0.34em] gap-y-[0.06em] ${className}`}
      aria-label={children}
    >
      {words.map((word, idx) => {
        const st = wordStates[idx] ?? { revealed: false, glitchPhase: 0, scrambled: word };
        const isHighlighted = highlightSet.has(word.toUpperCase());
        const phase = st.glitchPhase;
        const displayText = phase === 1 || phase === 2 ? st.scrambled : word;

        // Stepped 24fps comic horizontal tear & print misregistration offsets
        const mainTransform =
          phase === 1
            ? 'translate3d(-5px, -3px, 0) skewX(-10deg) scale(1.04)'
            : phase === 2
              ? 'translate3d(4px, 2px, 0) skewX(7deg) scale(0.98)'
              : phase === 3
                ? 'translate3d(-2px, 0px, 0) skewX(-3deg)'
                : 'translate3d(0, 0, 0)';

        const topSliceShift = phase === 1 ? '8px' : phase === 2 ? '-7px' : phase === 3 ? '3px' : '0px';
        const botSliceShift = phase === 1 ? '-9px' : phase === 2 ? '6px' : phase === 3 ? '-3px' : '0px';

        return (
          <span
            key={`${word}-${idx}`}
            aria-hidden="true"
            className="relative inline-block py-0.5"
            style={{
              opacity: st.revealed ? 1 : 0,
              transform: st.revealed ? mainTransform : 'translate3d(0, 26%, 0) scale(0.94)',
              transition:
                phase > 0
                  ? 'none'
                  : 'opacity 140ms steps(3, end), transform 180ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            {/* Comic halftone / panel flash burst on glitch frames */}
            {phase > 0 && (
              <span
                className="pointer-events-none absolute -inset-x-2 -inset-y-1 -z-10"
                style={{
                  backgroundImage:
                    phase === 1
                      ? 'radial-gradient(rgba(65,213,75,0.48) 1.5px, transparent 1.5px)'
                      : 'radial-gradient(rgba(7,200,148,0.34) 1.3px, transparent 1.3px)',
                  backgroundSize: '7px 7px',
                  border:
                    phase === 1
                      ? '1.5px solid rgba(219,216,204,0.65)'
                      : '1px solid rgba(65,213,75,0.45)',
                  transform: phase === 1 ? 'skewX(-6deg) scale(1.02)' : 'skewX(4deg)',
                }}
              />
            )}

            {/* Print misregistration Ghost Layer 1 (Electric Comic Cyan/Teal + Top Torn Slice) */}
            {phase > 0 && (
              <span
                className="pointer-events-none absolute inset-0 select-none text-[#07C894]"
                style={{
                  transform: `translate3d(${topSliceShift}, -2px, 0)`,
                  clipPath: 'inset(0% 0% 48% 0%)',
                  opacity: 0.92,
                }}
              >
                {displayText}
              </span>
            )}

            {/* Print misregistration Ghost Layer 2 (Comic Crimson/Gold + Bottom Torn Slice) */}
            {phase > 0 && (
              <span
                className="pointer-events-none absolute inset-0 select-none text-[#B07D37]"
                style={{
                  transform: `translate3d(${botSliceShift}, 2px, 0)`,
                  clipPath: 'inset(48% 0% 0% 0%)',
                  opacity: 0.9,
                }}
              >
                {displayText}
              </span>
            )}

            {/* Subtle persistent comic ink print-offset shadow on locked state */}
            <span
              className="pointer-events-none absolute inset-0 -z-10 select-none"
              style={{
                transform: 'translate3d(3px, 3px, 0)',
                color: isHighlighted ? 'rgba(29, 118, 28, 0.85)' : 'rgba(56, 168, 142, 0.35)',
                opacity: st.revealed ? 1 : 0,
              }}
            >
              {displayText}
            </span>

            {/* Primary crisp comic headline ink */}
            <span
              className={
                isHighlighted
                  ? 'relative inline-block text-[#41D54B] [text-shadow:0_0_38px_rgba(7,200,148,0.58)]'
                  : 'relative inline-block'
              }
            >
              {displayText}
            </span>
          </span>
        );
      })}
    </span>
  );
};
