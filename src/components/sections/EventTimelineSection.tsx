import React, { useMemo, useState } from 'react';
import { Clock, MapPin } from 'lucide-react';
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

export const EventTimelineSection: React.FC<EventTimelineSectionProps> = ({
  events,
  eventConfig,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('All');

  const filteredEvents = useMemo(() => {
    if (selectedCategory === 'All') return events;
    return events.filter((ev) => ev.category === selectedCategory);
  }, [events, selectedCategory]);

  return (
    <div className="space-y-8">
      {/* Schedule Overview Strip */}
      <div className="flex flex-col justify-between gap-5 border-b border-white/[0.08] pb-6 lg:flex-row lg:items-end">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#8D9D94]">
            <span className="font-mono text-emerald-300">8-Hour Master Runsheet</span>
            <span aria-hidden="true">·</span>
            <span>{eventConfig.eventDateDisplay}</span>
          </div>
          <p className="max-w-2xl text-sm leading-relaxed text-[#B2C0B8]">
            Chronological schedule covering check-in, inauguration, technical calibration,
            competition evaluation, hospitality breaks, and final prize distribution. All time
            markers are structured as editable placeholders ready for official venue times.
          </p>
        </div>

        {/* Interactive Category Segmented Filter */}
        <div
          role="tablist"
          aria-label="Filter timeline phases"
          className="flex flex-wrap items-center gap-1 rounded-lg border border-white/[0.08] bg-[#0B100E] p-1"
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
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-emerald-500 text-[#04120C]'
                    : 'text-[#96A59D] hover:text-[#EEF5F1]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Chronological Timeline List */}
      {filteredEvents.length === 0 ? (
        <div className="rounded-xl border border-white/[0.08] bg-[#0B100E] px-6 py-12 text-center">
          <p className="text-sm font-medium text-[#E5EFE9]">
            No schedule blocks match the selected category.
          </p>
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className="mt-4 text-xs font-medium text-emerald-300 underline underline-offset-4 hover:text-emerald-200"
          >
            Show complete 8-hour schedule
          </button>
        </div>
      ) : (
        <ol className="relative space-y-0">
          {filteredEvents.map((item, idx) => {
            const isLast = idx === filteredEvents.length - 1;
            const isCompetitionOrFinale =
              item.category === 'Competition' || item.category === 'Finale';

            return (
              <li
                key={item.id}
                className="relative grid grid-cols-1 gap-4 pb-8 pl-8 md:grid-cols-12 md:gap-8 md:pl-0"
              >
                {/* Vertical Timeline Spine (Mobile left, Desktop column 4 edge) */}
                {!isLast && (
                  <span
                    aria-hidden="true"
                    className="absolute left-[11px] top-6 bottom-0 w-px bg-gradient-to-b from-emerald-400/40 via-white/[0.1] to-white/[0.05] md:left-[calc(33.333%-1px)]"
                  />
                )}

                {/* Node Anchor */}
                <span
                  aria-hidden="true"
                  className={`absolute left-[6px] top-2 h-[11px] w-[11px] rounded-full border md:left-[calc(33.333%-6px)] ${
                    isCompetitionOrFinale
                      ? 'border-emerald-300 bg-emerald-500/80'
                      : 'border-emerald-400/50 bg-[#0A1410]'
                  }`}
                />

                {/* Left Column: Time Window & Duration */}
                <div className="space-y-1 md:col-span-4 md:pr-8 md:text-right">
                  <div className="font-mono text-xs tabular-nums text-emerald-300">
                    Phase {item.phaseNumber} · {item.relativeWindow}
                  </div>
                  <div className="text-xs font-medium text-[#DCE6E0]">{item.timeLabel}</div>
                  <div className="inline-flex items-center gap-1.5 text-xs text-[#809087] md:justify-end">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="font-mono tabular-nums">{item.duration}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.category}</span>
                  </div>
                </div>

                {/* Right Column: Phase Card */}
                <div className="rounded-xl border border-white/[0.08] bg-[#0B110E] p-5 md:col-span-8 md:ml-4">
                  <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                    <h4 className="font-display text-lg font-semibold text-[#F4F8F6]">
                      {item.title}
                    </h4>
                    <div className="inline-flex items-center gap-1.5 text-xs text-[#98A79F] shrink-0">
                      <MapPin className="h-3.5 w-3.5 text-emerald-400/80" aria-hidden="true" />
                      <span>{item.venue}</span>
                    </div>
                  </div>

                  <p className="mt-2.5 text-sm leading-relaxed text-[#AAB8B0]">
                    {item.description}
                  </p>

                  {item.highlights.length > 0 && (
                    <ul className="mt-4 grid grid-cols-1 gap-1.5 border-t border-white/[0.07] pt-3.5 sm:grid-cols-2">
                      {item.highlights.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-2 text-xs text-[#8D9E95]"
                        >
                          <span aria-hidden="true" className="mt-0.5 text-emerald-400">
                            –
                          </span>
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
};
