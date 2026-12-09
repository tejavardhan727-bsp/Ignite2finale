import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Calendar, Clock, MapPin, ShieldCheck } from 'lucide-react';
import { ORGANISER_PARTNERS } from '../../data/portalData';
import type { EventMetaConfig, TimelineEvent } from '../../types/portal';

interface EventTimelineSectionProps {
  events: TimelineEvent[];
  eventConfig: EventMetaConfig;
}

type CategoryFilter = 'All' | TimelineEvent['category'];

const FILTER_OPTIONS: CategoryFilter[] = [
  'All',
  'Registration',
  'Ceremony',
  'Technical',
  'Competition',
  'Break',
  'Finale',
];

// Official competition sprint start: 14 December 2026 at 9:00 AM IST (+05:30), 8-hour duration (to 5:00 PM)
const COMPETITION_START_MS = new Date('2026-12-14T09:00:00+05:30').getTime();
const EIGHT_HOURS_MS = 8 * 60 * 60 * 1000;
const COMPETITION_END_MS = COMPETITION_START_MS + EIGHT_HOURS_MS;

// Smooth S-curve X-offsets (in SVG viewBox 0..200 coordinates) for the sweeping road spine
const CURVE_X_OFFSETS = [116, 78, 126, 74, 122, 80, 124, 76];

interface SplitFlapTileProps {
  value: string;
  label: string;
}

/**
 * Mechanical 3D split-flap countdown tile styled directly after the user's timer reference:
 * dark metallic split card with center hinge line, 3D flip-down motion on change, and warm gold formal label.
 */
const SplitFlapTile: React.FC<SplitFlapTileProps> = ({ value, label }) => {
  const prevRef = useRef(value);
  const [prevVal, setPrevVal] = useState(value);
  const [flipKey, setFlipKey] = useState(0);

  useEffect(() => {
    if (value !== prevRef.current) {
      setPrevVal(prevRef.current);
      prevRef.current = value;
      setFlipKey((k) => k + 1);
    }
  }, [value]);

  return (
    <div className="flex flex-col items-center">
      <div
        className="relative h-[74px] w-[72px] select-none overflow-hidden rounded-xl border border-white/[0.14] bg-[#141515] shadow-[0_14px_30px_rgba(0,0,0,0.78),inset_0_1px_0_rgba(255,255,255,0.12)] sm:h-[104px] sm:w-[104px] md:h-[116px] md:w-[116px]"
        style={{ perspective: '620px' }}
      >
        {/* Top metallic sheen half */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/[0.10] via-white/[0.03] to-black/20"
        />

        {/* Bottom deeper obsidian half */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-b from-[#0C0D0D] to-[#171918]"
        />

        {/* Static Current Digit Underneath */}
        <div className="absolute inset-0 flex items-center justify-center font-mono text-3xl font-bold tracking-tight tabular-nums text-[#E8EAE6] sm:text-5xl md:text-[54px]">
          {value}
        </div>

        {/* Animated Upper Flap Flipping Down Whenever Digit Changes */}
        <AnimatePresence mode="popLayout">
          <motion.div
            key={`${label}-${flipKey}`}
            initial={{ rotateX: 0, opacity: 1 }}
            animate={{ rotateX: -95, opacity: 0.2 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            style={{
              transformOrigin: '50% 100%',
              backfaceVisibility: 'hidden',
            }}
            className="pointer-events-none absolute inset-x-0 top-0 h-1/2 overflow-hidden border-b border-black/80 bg-gradient-to-b from-[#2A2C2B] to-[#191B1A]"
          >
            <div className="flex h-[74px] w-full items-center justify-center font-mono text-3xl font-bold tracking-tight tabular-nums text-[#E8EAE6] sm:h-[104px] sm:text-5xl md:h-[116px] md:text-[54px]">
              {prevVal}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Mechanical Center Hinge Split Line + Subtle Side Rivets */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 z-20 h-[2px] -translate-y-1/2 bg-black/90 shadow-[0_1px_0_rgba(255,255,255,0.08)]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1 z-20 h-2.5 w-[3px] -translate-y-1/2 rounded-full bg-[#3A3D3B]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-1 z-20 h-2.5 w-[3px] -translate-y-1/2 rounded-full bg-[#3A3D3B]"
        />
      </div>

      {/* Warm Golden Formal Label Beneath Each Split-Flap Tile */}
      <span className="mt-2.5 font-sans text-[10px] font-semibold tracking-[0.24em] text-[#D8A74A] uppercase sm:text-xs">
        {label}
      </span>
    </div>
  );
};

export const EventTimelineSection: React.FC<EventTimelineSectionProps> = ({
  events,
  eventConfig,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('All');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const filteredEvents = useMemo(() => {
    if (selectedCategory === 'All') return events;
    return events.filter((ev) => ev.category === selectedCategory);
  }, [events, selectedCategory]);

  // Live countdown to 14 Dec 2026 9:00 AM IST, then live 8-hour competition countdown (9:00 AM -> 5:00 PM)
  const countdown = useMemo(() => {
    if (nowMs < COMPETITION_START_MS) {
      const totalSec = Math.max(0, Math.floor((COMPETITION_START_MS - nowMs) / 1000));
      const days = Math.floor(totalSec / 86400);
      const hrs = Math.floor((totalSec % 86400) / 3600);
      const mins = Math.floor((totalSec % 3600) / 60);
      const secs = totalSec % 60;
      return {
        heading: 'COUNTDOWN TO IGNITE 2.0 · 9:00 AM START',
        days: String(days).padStart(2, '0'),
        hours: String(hrs).padStart(2, '0'),
        minutes: String(mins).padStart(2, '0'),
        seconds: String(secs).padStart(2, '0'),
        subline: '8-Hour Competition Timer launches automatically at 9:00 AM on 14 December 2026',
        progressPct: 0,
      };
    }

    if (nowMs <= COMPETITION_END_MS) {
      const remSec = Math.max(0, Math.floor((COMPETITION_END_MS - nowMs) / 1000));
      const hrs = Math.floor(remSec / 3600);
      const mins = Math.floor((remSec % 3600) / 60);
      const secs = remSec % 60;
      const elapsedPct = ((EIGHT_HOURS_MS - remSec * 1000) / EIGHT_HOURS_MS) * 100;
      return {
        heading: '8-HOUR COMPETITION SPRINT · LIVE',
        days: '00',
        hours: String(hrs).padStart(2, '0'),
        minutes: String(mins).padStart(2, '0'),
        seconds: String(secs).padStart(2, '0'),
        subline: '9:00 AM – 5:00 PM Competition Window · AICTE IDEA Lab, PESCE, Mandya',
        progressPct: Math.min(100, Math.max(0, elapsedPct)),
      };
    }

    return {
      heading: '8-HOUR COMPETITION SPRINT · COMPLETE',
      days: '00',
      hours: '00',
      minutes: '00',
      seconds: '00',
      subline: 'Proceed to Valedictory and Prize Distribution (5:45 – 6:30 PM)',
      progressPct: 100,
    };
  }, [nowMs]);

  // Build continuous glowing SVG cubic Bézier S-curve path connecting all visible stages
  const curveSvgData = useMemo(() => {
    const count = filteredEvents.length;
    if (count === 0) return { pathD: '', height: 200 };
    const rowH = 220;
    const topPad = 110;
    const totalH = Math.max(260, (count - 1) * rowH + topPad * 2);
    const points = filteredEvents.map((_, i) => ({
      x: CURVE_X_OFFSETS[i % CURVE_X_OFFSETS.length],
      y: topPad + i * rowH,
    }));

    let d = `M ${points[0].x} ${Math.max(12, points[0].y - 78)} L ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i];
      const p1 = points[i + 1];
      const midY = (p0.y + p1.y) / 2;
      d += ` C ${p0.x} ${midY}, ${p1.x} ${midY}, ${p1.x} ${p1.y}`;
    }
    const last = points[points.length - 1];
    d += ` L ${last.x} ${Math.min(totalH - 12, last.y + 78)}`;

    return { pathD: d, height: totalH };
  }, [filteredEvents]);

  return (
    <div className="space-y-12">
      {/* MONUMENTAL EDITORIAL HEADER MATCHING "THE ROAD TO DOOMSDAY." REFERENCE */}
      <div className="mx-auto max-w-3xl text-center">
        <p className="font-mono text-[11px] font-semibold tracking-[0.34em] text-[#D8A74A] uppercase sm:text-xs">
          EVENT SCHEDULE
        </p>
        <h3 className="mt-2 font-display text-4xl font-bold tracking-[0.06em] text-[#FFFFFF] uppercase [text-shadow:0_0_28px_rgba(65,213,75,0.38)] sm:text-5xl md:text-6xl">
          THE ROAD TO DOOMSDAY.
        </h3>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 font-mono text-xs text-[#DBD8CC]/88">
          <span className="inline-flex items-center gap-1.5 text-[#07C894]">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            14 December 2026
          </span>
          <span aria-hidden="true" className="text-[#71826A]">
            ·
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-[#D8A74A]" aria-hidden="true" />
            {eventConfig.venueDisplay}
          </span>
          <span aria-hidden="true" className="text-[#71826A]">
            ·
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-[#41D54B]" aria-hidden="true" />
            8:00 AM – 6:30 PM
          </span>
        </div>
      </div>

      {/* ANIMATED MECHANICAL SPLIT-FLAP COUNTDOWN TIMER (Matches attached timer model; NO test button!) */}
      <motion.section
        aria-label="Event Countdown Timer"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto max-w-3xl rounded-xl border border-[#B07D37]/30 bg-[#050606]/48 px-4 py-6 text-center shadow-[0_20px_54px_rgba(0,0,0,0.65)] sm:px-8 sm:py-7"
      >
        <p className="font-display text-xs font-semibold tracking-[0.3em] text-[#F2F0E8] uppercase sm:text-sm">
          {countdown.heading}
        </p>

        <div className="mt-5 flex items-center justify-center gap-3 sm:gap-5 md:gap-6">
          <SplitFlapTile value={countdown.days} label="DAYS" />
          <SplitFlapTile value={countdown.hours} label="HOURS" />
          <SplitFlapTile value={countdown.minutes} label="MINUTES" />
          <SplitFlapTile value={countdown.seconds} label="SECONDS" />
        </div>

        <p className="mt-5 font-sans text-xs text-[#DBD8CC]/75">{countdown.subline}</p>

        {countdown.progressPct > 0 && (
          <div className="mx-auto mt-3.5 h-1 max-w-md overflow-hidden rounded-full bg-[#152416]">
            <div
              className="h-full bg-gradient-to-r from-[#D8A74A] via-[#41D54B] to-[#07C894] transition-all duration-700"
              style={{ width: `${countdown.progressPct}%` }}
            />
          </div>
        )}
      </motion.section>

      {/* INTERACTIVE CATEGORY FILTER BAR */}
      <div className="flex justify-center">
        <div
          role="tablist"
          aria-label="Filter timeline phases"
          className="flex flex-wrap items-center justify-center gap-1 border border-[#71826A]/30 bg-[#050606]/60 p-1"
        >
          {FILTER_OPTIONS.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat)}
                className={`cursor-pointer px-3 py-1.5 font-sans text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#41D54B] font-semibold text-[#050606]'
                    : 'text-[#DBD8CC]/80 hover:text-[#FFFFFF]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* CURVED S-WAVE GLOWING TIMELINE WITH TRANSPARENT CARDS OVER SPINNING J.A.R.V.I.S. */}
      {filteredEvents.length === 0 ? (
        <div className="mx-auto max-w-xl border border-[#71826A]/30 bg-[#050606]/55 px-6 py-12 text-center">
          <p className="text-sm font-medium text-[#DBD8CC]">
            No schedule blocks match the selected category.
          </p>
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className="mt-4 cursor-pointer text-xs font-medium text-[#07C894] underline underline-offset-4 hover:text-[#41D54B]"
          >
            Show complete 16-session agenda
          </button>
        </div>
      ) : (
        <div className="relative mx-auto max-w-[1080px]">
          {/* Continuous Luminous S-Wave SVG Spine running down center on desktop */}
          <svg
            aria-hidden="true"
            viewBox={`0 0 200 ${curveSvgData.height}`}
            preserveAspectRatio="none"
            className="pointer-events-none absolute top-0 left-1/2 hidden h-full w-[220px] -translate-x-1/2 md:block"
          >
            <defs>
              <linearGradient id="doomsdayCurveGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#F59E0B" />
                <stop offset="35%" stopColor="#B07D37" />
                <stop offset="68%" stopColor="#41D54B" />
                <stop offset="100%" stopColor="#07C894" />
              </linearGradient>
              <filter id="doomsdayCurveGlow" x="-30%" y="-5%" width="160%" height="110%">
                <feGaussianBlur stdDeviation="4.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <path
              d={curveSvgData.pathD}
              fill="none"
              stroke="rgba(176,125,55,0.22)"
              strokeWidth="12"
              strokeLinecap="round"
            />
            <path
              d={curveSvgData.pathD}
              fill="none"
              stroke="url(#doomsdayCurveGrad)"
              strokeWidth="3.2"
              strokeLinecap="round"
              filter="url(#doomsdayCurveGlow)"
            />
          </svg>

          {/* Mobile vertical glowing spine */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-4 bottom-4 left-[19px] w-[2px] bg-gradient-to-b from-[#F59E0B] via-[#41D54B] to-[#07C894] md:hidden"
          />

          <ol className="relative space-y-6 md:space-y-0">
            {filteredEvents.map((item, idx) => {
              const isLeftCard = idx % 2 === 0;
              const isHighlight =
                item.category === 'Competition' ||
                item.category === 'Finale' ||
                item.phaseNumber === '02';
              const curveX = CURVE_X_OFFSETS[idx % CURVE_X_OFFSETS.length];
              const nodeShiftPx = ((curveX - 100) / 100) * 110;

              return (
                <li
                  key={item.id}
                  className="relative pl-12 md:grid md:min-h-[220px] md:grid-cols-12 md:items-center md:gap-4 md:pl-0"
                >
                  {/* Desktop Circular Stage Node pinned directly along the curved S-wave spine */}
                  <div
                    aria-hidden="true"
                    style={{ transform: `translate(calc(-50% + ${nodeShiftPx}px), -50%)` }}
                    className={`absolute top-1/2 left-1/2 z-10 hidden h-10 w-10 items-center justify-center rounded-full border-2 bg-[#040505] font-mono text-xs font-bold tabular-nums md:flex ${
                      isHighlight
                        ? 'border-[#41D54B] text-[#41D54B] shadow-[0_0_20px_rgba(65,213,75,0.55)]'
                        : 'border-[#F59E0B] text-[#FFFFFF] shadow-[0_0_16px_rgba(245,158,11,0.45)]'
                    }`}
                  >
                    {item.phaseNumber}
                  </div>

                  {/* Mobile Circular Stage Node */}
                  <div
                    aria-hidden="true"
                    className={`absolute top-5 left-0 z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 bg-[#040505] font-mono text-xs font-bold tabular-nums md:hidden ${
                      isHighlight
                        ? 'border-[#41D54B] text-[#41D54B]'
                        : 'border-[#F59E0B] text-[#FFFFFF]'
                    }`}
                  >
                    {item.phaseNumber}
                  </div>

                  {/* Transparent Timeline Stage Card allowing J.A.R.V.I.S. hologram to shine cleanly behind */}
                  <div
                    className={`${
                      isLeftCard
                        ? 'md:col-span-5 md:col-start-1'
                        : 'md:col-span-5 md:col-start-8'
                    }`}
                  >
                    <article
                      className={`group rounded-lg border bg-[#060807]/42 p-5 backdrop-blur-[2px] transition-all duration-300 ${
                        isHighlight
                          ? 'border-[#41D54B]/45 shadow-[0_12px_36px_rgba(0,0,0,0.55)] hover:border-[#41D54B]'
                          : 'border-[#B07D37]/34 shadow-[0_12px_32px_rgba(0,0,0,0.5)] hover:border-[#07C894]/70'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-semibold tracking-[0.2em] text-[#F59E0B] uppercase">
                          STAGE {item.phaseNumber}
                        </span>
                        <span className="font-mono text-xs font-semibold tracking-[0.06em] text-[#07C894]">
                          {item.timeLabel}
                        </span>
                      </div>

                      <h4 className="mt-2 font-display text-lg font-bold tracking-[0.04em] text-[#FFFFFF] uppercase sm:text-xl">
                        {item.title}
                      </h4>

                      <p className="mt-2 font-sans text-xs leading-relaxed text-[#DBD8CC]/88 sm:text-[13px]">
                        {item.description}
                      </p>

                      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#71826A]/24 pt-3 text-[11px] text-[#71826A]">
                        <span className="inline-flex items-center gap-1.5 text-[#DBD8CC]/82">
                          <MapPin className="h-3.5 w-3.5 text-[#07C894]" aria-hidden="true" />
                          {item.venue}
                        </span>
                        <span className="font-mono uppercase text-[#D8A74A]">
                          {item.duration}
                        </span>
                      </div>

                      {item.highlights.length > 0 && (
                        <ul className="mt-2.5 space-y-1">
                          {item.highlights.map((pt) => (
                            <li
                              key={pt}
                              className="flex items-start gap-2 font-sans text-[11px] text-[#DBD8CC]/80"
                            >
                              <span aria-hidden="true" className="text-[#41D54B]">
                                ›
                              </span>
                              <span>{pt}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </article>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      )}

      {/* OFFICIAL "BEFORE YOU COME" CHECKLIST + BACKGROUND-FREE ORGANISERS SHOWCASE */}
      <div className="grid grid-cols-1 gap-6 pt-4 lg:grid-cols-12">
        <div className="rounded-lg border border-[#07C894]/35 bg-[#060807]/52 p-5 lg:col-span-5">
          <div className="flex items-center gap-2 text-[#41D54B]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span className="font-mono text-[11px] font-semibold tracking-[0.22em] uppercase">
              BEFORE YOU COME
            </span>
          </div>
          <ul className="mt-3 space-y-2.5 font-sans text-xs leading-relaxed text-[#DBD8CC]/88">
            <li className="flex items-start gap-2">
              <span className="font-mono text-[#07C894]">01.</span>
              <span>Carry your valid college ID card for 8:00 AM registration &amp; check-in.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-mono text-[#07C894]">02.</span>
              <span>Arrive with a working prototype prepared for Mentoring Round 1 at 10:00 AM.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-mono text-[#07C894]">03.</span>
              <span>Venue: AICTE IDEA Lab, P.E.S. College of Engineering, Mandya · 14 Dec 2026.</span>
            </li>
          </ul>
        </div>

        <div className="rounded-lg border border-[#B07D37]/35 bg-[#060807]/52 p-5 lg:col-span-7">
          <p className="font-mono text-[11px] font-semibold tracking-[0.22em] text-[#D8A74A] uppercase">
            ORGANISED &amp; SUPPORTED BY
          </p>
          <div className="mt-4 grid grid-cols-2 items-center gap-4 sm:grid-cols-5">
            {ORGANISER_PARTNERS.map((partner) => (
              <div
                key={partner.id}
                className="flex flex-col items-center justify-center gap-2 px-2 py-2.5 text-center"
              >
                <img
                  src={partner.logoSrc}
                  alt={partner.name}
                  draggable={false}
                  className="h-9 w-auto max-w-[106px] object-contain"
                />
                <span className="font-mono text-[9px] tracking-[0.12em] text-[#71826A] uppercase">
                  {partner.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
