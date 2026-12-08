import React, { useState } from 'react';
import { CheckSquare, Clock, MapPin, Mic, Square } from 'lucide-react';
import type { ParticipantTeam, PitchingSlot } from '../../types/portal';

interface PitchingSlotsSectionProps {
  team: ParticipantTeam | null;
  slots: PitchingSlot[];
  totalTeams: number;
}

const STAGE_CHECKLIST = [
  { id: 'deck', label: 'Final backup presentation (PDF/PPTX) verified at Stage AV Desk' },
  { id: 'adapters', label: 'HDMI / USB-C display output and live demo fallback tested' },
  { id: 'wing', label: 'Entire team assembled at Stage Left Holding Wing 15 min prior' },
  { id: 'roles', label: 'Speaker handoff and 3-minute Jury Q&A lead designated' },
];

export const PitchingSlotsSection: React.FC<PitchingSlotsSectionProps> = ({
  team,
  slots,
  totalTeams,
}) => {
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  const assignedSlot = slots.find((s) => s.status === 'Assigned');
  const previousSlot = slots.filter((s) => s.status === 'Previous').slice(-1)[0];
  const upcomingSlot = slots.find((s) => s.status === 'Upcoming');

  const toggleChecklist = (id: string) => {
    setCheckedItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  if (!team || !assignedSlot) {
    return (
      <div className="rounded-xl border border-white/[0.08] bg-[#0B100E] px-6 py-14 text-center">
        <Mic className="mx-auto h-8 w-8 text-emerald-400/60" aria-hidden="true" />
        <p className="mt-3 font-display text-lg font-semibold text-[#F2F7F4]">
          Pitching Slot Not Assigned Yet
        </p>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-[#8E9E95]">
          Load a finalist team profile to view your stage sequence, reporting call, and live
          queue indicators.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-9">
      {/* Prominent Assigned Pitching Slot Spotlight */}
      <div className="rounded-xl border border-emerald-400/40 bg-gradient-to-br from-[#0D1E17] via-[#0A130F] to-[#080C0A] p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <span className="font-mono tabular-nums font-medium text-emerald-300">
                Your Assigned Pitching Slot · {assignedSlot.slotCode}
              </span>
              <span aria-hidden="true" className="text-white/25">
                ·
              </span>
              <span className="font-mono tabular-nums text-[#C8D7CF]">
                Sequence #{assignedSlot.sequenceNumber} of {totalTeams}
              </span>
            </div>

            <h3 className="font-display text-2xl font-semibold tracking-tight text-[#F6FAF8] sm:text-3xl">
              {assignedSlot.teamLabel}
            </h3>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-[#BDD0C6]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                {assignedSlot.venue}
              </span>
              <span aria-hidden="true" className="hidden text-white/20 sm:inline">
                ·
              </span>
              <span className="text-[#9AB0A4]">{assignedSlot.stageWing}</span>
            </div>
          </div>

          <div className="shrink-0 rounded-lg border border-emerald-400/25 bg-[#060C09]/80 px-5 py-4">
            <div className="text-[11px] font-medium text-[#8AA094]">Reporting Call</div>
            <div className="mt-1 font-mono text-base font-semibold tabular-nums text-emerald-300">
              {assignedSlot.reportingTime}
            </div>
          </div>
        </div>

        {/* Duration & Stage Pacing Breakdown */}
        <dl className="mt-7 grid grid-cols-1 gap-5 border-t border-white/[0.09] pt-6 sm:grid-cols-3">
          <div>
            <dt className="text-xs text-[#899E92]">Presentation Duration</dt>
            <dd className="mt-1 font-mono text-xl font-semibold tabular-nums text-[#F4F9F6]">
              {assignedSlot.presentationDuration}
            </dd>
            <p className="mt-0.5 text-xs text-[#7E9287]">
              Strict timer countdown with 1-minute warning chime
            </p>
          </div>

          <div>
            <dt className="text-xs text-[#899E92]">Jury Q&amp;A Duration</dt>
            <dd className="mt-1 font-mono text-xl font-semibold tabular-nums text-[#F4F9F6]">
              {assignedSlot.qaDuration}
            </dd>
            <p className="mt-0.5 text-xs text-[#7E9287]">
              Live technical &amp; architecture questioning by panel
            </p>
          </div>

          <div>
            <dt className="text-xs text-[#899E92]">Adjacent Queue Window</dt>
            <dd className="mt-1 text-sm font-medium text-[#E5EFE9]">
              Prev: <span className="font-mono text-[#A6B8AE]">{previousSlot?.slotCode ?? '—'}</span>
              <span aria-hidden="true" className="mx-2 text-white/20">
                /
              </span>
              Next: <span className="font-mono text-emerald-300">{upcomingSlot?.slotCode ?? '—'}</span>
            </dd>
            <p className="mt-1 text-xs text-[#7E9287]">
              Track live transition speed with your assigned volunteer
            </p>
          </div>
        </dl>
      </div>

      {/* Sequence Queue & Readiness Split */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Live Stage Sequence Queue */}
        <div className="space-y-4 lg:col-span-7">
          <div className="flex items-baseline justify-between">
            <h4 className="font-display text-lg font-semibold text-[#F4F8F6]">
              Stage Pitching Sequence
            </h4>
            <span className="text-xs text-[#83948B]">Previous · Assigned · Upcoming</span>
          </div>

          <div className="divide-y divide-white/[0.07] rounded-xl border border-white/[0.08] bg-[#0A100D]">
            {slots.map((slot) => {
              const isAssigned = slot.status === 'Assigned';
              const isPrevious = slot.status === 'Previous';

              return (
                <div
                  key={slot.id}
                  className={`flex flex-col justify-between gap-2 px-5 py-4 sm:flex-row sm:items-center ${
                    isAssigned ? 'bg-emerald-500/[0.09]' : ''
                  }`}
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <span
                      className={`font-mono text-xs font-semibold tabular-nums shrink-0 ${
                        isAssigned
                          ? 'text-emerald-300'
                          : isPrevious
                            ? 'text-[#6D7C74]'
                            : 'text-[#A2B2A9]'
                      }`}
                    >
                      #{String(slot.sequenceNumber).padStart(2, '0')}
                    </span>

                    <div className="min-w-0">
                      <div
                        className={`truncate text-sm font-medium ${
                          isAssigned
                            ? 'text-[#F6FAF8]'
                            : isPrevious
                              ? 'text-[#84948B]'
                              : 'text-[#D6E2DC]'
                        }`}
                      >
                        {slot.teamLabel}
                      </div>
                      <div className="mt-0.5 font-mono text-[11px] text-[#788880]">
                        {slot.teamId} · {slot.presentationDuration} pitch + {slot.qaDuration} Q&amp;A
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 sm:text-right shrink-0">
                    <span className="inline-flex items-center gap-1 font-mono text-xs tabular-nums text-[#9AA9A1]">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      {slot.reportingTime}
                    </span>
                    <span
                      className={`text-xs font-medium ${
                        isAssigned
                          ? 'text-emerald-300'
                          : isPrevious
                            ? 'text-[#6F7E76]'
                            : 'text-[#A6B7AE]'
                      }`}
                    >
                      {isAssigned ? 'Your Slot' : slot.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Interactive Pre-Stage Readiness Checklist */}
        <div className="space-y-4 lg:col-span-5">
          <div className="flex items-baseline justify-between">
            <h4 className="font-display text-lg font-semibold text-[#F4F8F6]">
              Stage Readiness Checklist
            </h4>
            <span className="font-mono text-xs tabular-nums text-emerald-300">
              {Object.values(checkedItems).filter(Boolean).length}/{STAGE_CHECKLIST.length} Ready
            </span>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#0B110E] p-5">
            <div className="divide-y divide-white/[0.07]">
              {STAGE_CHECKLIST.map((item) => {
                const checked = Boolean(checkedItems[item.id]);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleChecklist(item.id)}
                    className="flex w-full items-start gap-3 py-3.5 text-left transition-colors first:pt-0 last:pb-0 hover:text-[#F6FAF8]"
                  >
                    {checked ? (
                      <CheckSquare
                        className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                        aria-hidden="true"
                      />
                    ) : (
                      <Square
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#6F8077]"
                        aria-hidden="true"
                      />
                    )}
                    <span
                      className={`text-sm leading-snug ${
                        checked ? 'text-[#899990] line-through' : 'text-[#D6E2DC]'
                      }`}
                    >
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
