import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, Clock, MapPin, Play, Pause, RotateCcw, ShieldCheck } from 'lucide-react';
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
const EIGHT_HOURS_SECONDS = 8 * 60 * 60; // 28,800 seconds
const COMPETITION_END_MS = COMPETITION_START_MS + EIGHT_HOURS_SECONDS * 1000;

function formatHMS(totalSeconds: number) {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(clamped / 3600);
  const mins = Math.floor((clamped % 3600) / 60);
  const secs = clamped % 60;
  return {
    hrs: String(hrs).padStart(2, '0'),
    mins: String(mins).padStart(2, '0'),
    secs: String(secs).padStart(2, '0'),
  };
}

function formatDaysCountdown(diffMs: number) {
  const totalSec = Math.max(0, Math.floor(diffMs / 1000));
  const days = Math.floor(totalSec / 86400);
  const hrs = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return `${days}d ${String(hrs).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
}

// Smooth S-curve X-offsets (in SVG viewBox 0..200 coordinates) for the sweeping road spine
const CURVE_X_OFFSETS = [116, 78, 126, 74, 122, 80, 124, 76];

export const EventTimelineSection: React.FC<EventTimelineSectionProps> = ({
  events,
  eventConfig,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('All');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [previewRunning, setPreviewRunning] = useState<boolean>(false);
  const [previewRemainingSec, setPreviewRemainingSec] = useState<number>(EIGHT_HOURS_SECONDS);

  useEffect(() => {
    const id = window.setInterval(() => {
      setNowMs(Date.now());
      setPreviewRemainingSec((prev) => (previewRunning && prev > 0 ? prev - 1 : prev));
    }, 1000);
    return () => window.clearInterval(id);
  }, [previewRunning]);

  const filteredEvents = useMemo(() => {
    if (selectedCategory === 'All') return events;
    return events.filter((ev) => ev.category === selectedCategory);
  }, [events, selectedCategory]);

  // Compute real-time status relative to 14 Dec 2026 9:00 AM IST -> 5:00 PM IST (8-Hour Competition Timer)
  const timerState = useMemo(() => {
    if (previewRunning || previewRemainingSec < EIGHT_HOURS_SECONDS) {
      const elapsed = EIGHT_HOURS_SECONDS - previewRemainingSec;
      return {
        mode: 'preview' as const,
        label: previewRunning ? '8-HOUR SPRINT TIMER · LIVE PREVIEW' : '8-HOUR SPRINT TIMER · PAUSED',
        remainingSec: previewRemainingSec,
        progressPct: Math.min(100, (elapsed / EIGHT_HOURS_SECONDS) * 100),
        subline: 'Official timer arms automatically at 9:00 AM on 14 December 2026',
      };
    }

    if (nowMs < COMPETITION_START_MS) {
      return {
        mode: 'upcoming' as const,
        label: '8-HOUR COMPETITION CLOCK · ARMED FOR 9:00 AM',
        remainingSec: EIGHT_HOURS_SECONDS,
        progressPct: 0,
        subline: `Ignition in ${formatDaysCountdown(COMPETITION_START_MS - nowMs)} · 14 Dec 2026, 09:00 AM IST`,
      };
    }

    if (nowMs <= COMPETITION_END_MS) {
      const remSec = Math.max(0, Math.floor((COMPETITION_END_MS - nowMs) / 1000));
      const elapsed = EIGHT_HOURS_SECONDS - remSec;
      return {
        mode: 'live' as const,
        label: '8-HOUR COMPETITION TIMER · LIVE NOW',
        remainingSec: remSec,
        progressPct: Math.min(100, (elapsed / EIGHT_HOURS_SECONDS) * 100),
        subline: '9:00 AM – 5:00 PM Sprint Window · AICTE IDEA Lab, PESCE, Mandya',
      };
    }

    return {
      mode: 'complete' as const,
      label: '8-HOUR COMPETITION SPRINT · COMPLETED',
      remainingSec: 0,
      progressPct: 100,
      subline: 'Proceed to Valedictory and Prize Distribution (5:45 – 6:30 PM)',
    };
  }, [nowMs, previewRunning, previewRemainingSec]);

  const clock = formatHMS(timerState.remainingSec);

  // Build continuous glowing SVG cubic Bézier S-curve path connecting all visible stages
  const curveSvgData = useMemo(() => {
    const count = filteredEvents.length;
    if (count === 0) return { pathD: '', height: 200, points: [] as Array<{ x: number; y: number }> };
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

    return { pathD: d, height: totalH, points };
  }, [filteredEvents]);

  return (
    <div className="space-y-10">
      {/* MONUMENTAL EDITORIAL HEADER MATCHING "THE ROAD TO DOOMSDAY." REFERENCE */}
      <div className="mx-auto max-w-3xl text-center">
        <p className="font-mono text-[11px] font-semibold tracking-[0.34em] text-[#B07D37] uppercase sm:text-xs">
          EVENT SCHEDULE
        </p>
        <h3 className="mt-2 font-display text-4xl font-bold tracking-[0.04em] text-[#FFFFFF] uppercase [text-shadow:0_0_28px_rgba(65,213,75,0.42)] sm:text-5xl md:text-6xl">
          THE ROAD TO DOOMSDAY.
        </h3>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 font-mono text-xs text-[#DBD8CC]/85">
          <span className="inline-flex items-center gap-1.5 text-[#07C894]">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            14 December 2026
          </span>
          <span aria-hidden="true" className="text-[#71826A]">
            ·
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-[#B07D37]" aria-hidden="true" />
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

      {/* LIVE 8-HOUR COMPETITION TIMER ANCHORED TO 14 DEC 2026 · 9:00 AM */}
      <section
        aria-label="8-Hour Competition Timer"
        className="mx-auto max-w-3xl border border-[#B07D37]/45 bg-[#050606]/78 p-5 shadow-[0_18px_50px_rgba(0,0,0,0.65)] sm:p-6"
      >
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="text-center sm:text-left">
            <p className="font-mono text-[10px] font-semibold tracking-[0.26em] text-[#B07D37] uppercase">
              {timerState.label}
            </p>
            <p className="mt-1 font-sans text-xs text-[#DBD8CC]/80">{timerState.subline}</p>
          </div>

          {/* Digital 8-Hour Tabular Readout */}
          <div className="flex items-center gap-2 font-mono text-3xl font-bold tabular-nums text-[#FFFFFF] sm:text-4xl">
            <div className="border border-[#07C894]/40 bg-[#0A130C]/90 px-3 py-1.5 text-[#41D54B]">
              {clock.hrs}
            </div>
            <span className="text-[#B07D37]">:</span>
            <div className="border border-[#07C894]/40 bg-[#0A130C]/90 px-3 py-1.5 text-[#DBD8CC]">
              {clock.mins}
            </div>
            <span className="text-[#B07D37]">:</span>
            <div className="border border-[#07C894]/40 bg-[#0A130C]/90 px-3 py-1.5 text-[#07C894]">
              {clock.secs}
            </div>
          </div>
        </div>

        {/* Progress Bar + Interactive Preview Controls */}
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="h-1.5 flex-1 overflow-hidden bg-[#152416]">
            <div
              className="h-full bg-gradient-to-r from-[#B07D37] via-[#41D54B] to-[#07C894] transition-all duration-500"
              style={{ width: `${Math.max(2, timerState.progressPct)}%` }}
            />
          </div>

          <div className="flex items-center justify-center gap-2 sm:justify-end">
            <button
              type="button"
              onClick={() => setPreviewRunning((prev) => !prev)}
              className="inline-flex cursor-pointer items-center gap-1.5 border border-[#07C894]/50 bg-[#152416]/90 px-3 py-1.5 font-mono text-[10px] font-semibold tracking-[0.16em] text-[#DBD8CC] uppercase transition-colors hover:border-[#41D54B] hover:bg-[#41D54B] hover:text-[#050606]"
            >
              {previewRunning ? (
                <>
                  <Pause className="h-3 w-3" aria-hidden="true" />
                  <span>Pause Clock</span>
                </>
              ) : (
                <>
                  <Play className="h-3 w-3" aria-hidden="true" />
                  <span>Test 8H Timer</span>
                </>
              )}
            </button>
            {(previewRunning || previewRemainingSec < EIGHT_HOURS_SECONDS) && (
              <button
                type="button"
                onClick={() => {
                  setPreviewRunning(false);
                  setPreviewRemainingSec(EIGHT_HOURS_SECONDS);
                }}
                aria-label="Reset 8-hour timer preview"
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center border border-[#71826A]/40 bg-[#050606]/80 text-[#DBD8CC]/75 transition-colors hover:border-[#B07D37] hover:text-[#B07D37]"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* INTERACTIVE CATEGORY FILTER BAR */}
      <div className="flex justify-center">
        <div
          role="tablist"
          aria-label="Filter timeline phases"
          className="flex flex-wrap items-center justify-center gap-1 border border-[#71826A]/30 bg-[#050606]/82 p-1"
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
                    : 'text-[#DBD8CC]/75 hover:text-[#FFFFFF]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* CURVED S-WAVE GLOWING TIMELINE (DESKTOP) + CLEAN CURVED SPINE (MOBILE) */}
      {filteredEvents.length === 0 ? (
        <div className="mx-auto max-w-xl border border-[#71826A]/30 bg-[#050606]/82 px-6 py-12 text-center">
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

            {/* Subtle dashed outer track echo */}
            <path
              d={curveSvgData.pathD}
              fill="none"
              stroke="rgba(176,125,55,0.22)"
              strokeWidth="12"
              strokeLinecap="round"
            />
            {/* Glowing primary golden-emerald curve */}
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
              // Convert SVG x (0..200) inside 220px center band to horizontal pixel shift from center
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
                    className={`absolute top-1/2 left-1/2 z-10 hidden h-10 w-10 items-center justify-center rounded-full border-2 bg-[#050606] font-mono text-xs font-bold tabular-nums md:flex ${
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
                    className={`absolute top-5 left-0 z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 bg-[#050606] font-mono text-xs font-bold tabular-nums md:hidden ${
                      isHighlight
                        ? 'border-[#41D54B] text-[#41D54B]'
                        : 'border-[#F59E0B] text-[#FFFFFF]'
                    }`}
                  >
                    {item.phaseNumber}
                  </div>

                  {/* Card Container alternating Left (cols 1-5) and Right (cols 8-12) */}
                  <div
                    className={`${
                      isLeftCard
                        ? 'md:col-span-5 md:col-start-1'
                        : 'md:col-span-5 md:col-start-8'
                    }`}
                  >
                    <article
                      className={`group border bg-[#050606]/78 p-5 transition-all duration-300 ${
                        isHighlight
                          ? 'border-[#41D54B]/45 shadow-[0_12px_36px_rgba(0,0,0,0.65),0_0_24px_rgba(65,213,75,0.12)] hover:border-[#41D54B]'
                          : 'border-[#B07D37]/32 shadow-[0_12px_32px_rgba(0,0,0,0.6)] hover:border-[#07C894]/70'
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

                      <h4 className="mt-2 font-display text-xl font-bold tracking-wide text-[#FFFFFF] uppercase">
                        {item.title}
                      </h4>

                      <p className="mt-2 font-sans text-xs leading-relaxed text-[#DBD8CC]/82 sm:text-[13px]">
                        {item.description}
                      </p>

                      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#71826A]/22 pt-3 text-[11px] text-[#71826A]">
                        <span className="inline-flex items-center gap-1.5 text-[#DBD8CC]/75">
                          <MapPin className="h-3.5 w-3.5 text-[#07C894]" aria-hidden="true" />
                          {item.venue}
                        </span>
                        <span className="font-mono uppercase text-[#B07D37]">
                          {item.duration}
                        </span>
                      </div>

                      {item.highlights.length > 0 && (
                        <ul className="mt-2.5 space-y-1">
                          {item.highlights.map((pt) => (
                            <li
                              key={pt}
                              className="flex items-start gap-2 font-sans text-[11px] text-[#DBD8CC]/75"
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

      {/* OFFICIAL "BEFORE YOU COME" CHECKLIST FROM PDF + ORGANISERS PARTNERSHIP HIGHLIGHT */}
      <div className="grid grid-cols-1 gap-6 pt-4 lg:grid-cols-12">
        <div className="border border-[#07C894]/35 bg-[#050606]/82 p-5 lg:col-span-5">
          <div className="flex items-center gap-2 text-[#41D54B]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span className="font-mono text-[11px] font-semibold tracking-[0.22em] uppercase">
              BEFORE YOU COME
            </span>
          </div>
          <ul className="mt-3 space-y-2.5 font-sans text-xs leading-relaxed text-[#DBD8CC]/88">
            <li className="flex items-start gap-2">
              <span className="text-[#07C894]">01.</span>
              <span>Carry your valid college ID card for 8:00 AM registration & check-in.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-[#07C894]">02.</span>
              <span>Arrive with a working prototype prepared for Mentoring Round 1 at 10:00 AM.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-[#07C894]">03.</span>
              <span>Venue: AICTE IDEA Lab, P.E.S. College of Engineering, Mandya · 14 Dec 2026.</span>
            </li>
          </ul>
        </div>

        <div className="border border-[#B07D37]/35 bg-[#050606]/82 p-5 lg:col-span-7">
          <p className="font-mono text-[11px] font-semibold tracking-[0.22em] text-[#B07D37] uppercase">
            ORGANISED &amp; SUPPORTED BY
          </p>
          <div className="mt-4 grid grid-cols-2 items-center gap-4 sm:grid-cols-5">
            {ORGANISER_PARTNERS.map((partner) => (
              <div
                key={partner.id}
                className="flex flex-col items-center justify-center gap-1.5 border border-[#71826A]/20 bg-[#0A110B]/85 px-2.5 py-3 text-center"
              >
                <img
                  src={partner.logoSrc}
                  alt={partner.name}
                  draggable={false}
                  className="h-8 w-auto max-w-[96px] object-contain"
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
