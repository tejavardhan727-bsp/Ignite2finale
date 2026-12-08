import React, { useState } from 'react';
import { Briefcase, Building2, ChevronRight, X } from 'lucide-react';
import type { JudgeProfile } from '../../types/portal';

interface JudgesPanelSectionProps {
  judges: JudgeProfile[];
}

const JudgePortraitFrame: React.FC<{ seatCode: string; index: number }> = ({
  seatCode,
  index,
}) => (
  <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-lg border border-white/[0.08] bg-[#070B09]">
    <div
      aria-hidden="true"
      className="absolute inset-0"
      style={{
        background:
          'radial-gradient(circle at 50% 35%, rgba(16, 185, 129, 0.14) 0%, rgba(6, 78, 59, 0.06) 44%, rgba(6, 8, 7, 0.96) 85%)',
      }}
    />
    <svg
      viewBox="0 0 240 180"
      className="relative z-10 h-full w-full"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Subtle architectural framing lines */}
      <line x1="24" y1="24" x2="216" y2="24" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
      <line x1="24" y1="156" x2="216" y2="156" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
      <circle
        cx="120"
        cy="88"
        r="46"
        stroke="rgba(52, 211, 153, 0.25)"
        strokeWidth="1"
        strokeDasharray="3 5"
      />
      {/* Refined minimalist portrait silhouette emblem (no fabricated likeness) */}
      <circle
        cx="120"
        cy="74"
        r="16"
        fill="rgba(16, 185, 129, 0.08)"
        stroke="rgba(110, 231, 183, 0.65)"
        strokeWidth="1.2"
      />
      <path
        d="M90 124 C90 106, 102 97, 120 97 C138 97, 150 106, 150 124"
        fill="rgba(16, 185, 129, 0.06)"
        stroke="rgba(110, 231, 183, 0.65)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
    <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between font-mono text-[10px] tracking-wider text-[#8DA096]">
      <span>{seatCode}</span>
      <span>PORTRAIT 0{index + 1}</span>
    </div>
  </div>
);

export const JudgesPanelSection: React.FC<JudgesPanelSectionProps> = ({ judges }) => {
  const [selectedJudge, setSelectedJudge] = useState<JudgeProfile | null>(null);

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs text-[#8D9D94]">
            <span className="font-mono tabular-nums text-emerald-300">
              {judges.length} Evaluation Seats
            </span>
            <span aria-hidden="true">·</span>
            <span>Industry, Research &amp; Venture Adjudication</span>
          </div>
          <p className="max-w-2xl text-sm leading-relaxed text-[#B2C0B8]">
            Official jury seats for IGNITE 2.0. Structured placeholders preserve layout integrity
            until confirmed judge photographs and institutional biographies are published.
          </p>
        </div>
      </div>

      {/* 3-in-a-Row Editorial Profile Grid (Desktop 1440px baseline) */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {judges.map((judge, idx) => (
          <article
            key={judge.id}
            className="group flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#0B110E] p-5 transition-colors hover:border-emerald-400/35"
          >
            <div className="space-y-4">
              <JudgePortraitFrame seatCode={judge.seatCode} index={idx} />

              <div className="space-y-1.5">
                <div className="text-xs font-medium text-emerald-300/90">{judge.domain}</div>
                <h4 className="font-display text-lg font-semibold leading-snug text-[#F4F8F6]">
                  {judge.name}
                </h4>
                <p className="text-xs font-medium text-[#C0CEC6]">{judge.designation}</p>
              </div>

              <div className="space-y-1.5 border-t border-white/[0.07] pt-3 text-xs text-[#8E9F96]">
                <div className="flex items-center gap-2">
                  <Building2 className="h-3.5 w-3.5 shrink-0 text-emerald-400/75" aria-hidden="true" />
                  <span className="truncate">{judge.organization}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Briefcase className="h-3.5 w-3.5 shrink-0 text-emerald-400/75" aria-hidden="true" />
                  <span className="truncate">{judge.experience}</span>
                </div>
              </div>

              <p className="line-clamp-3 text-xs leading-relaxed text-[#9BA9A1]">
                {judge.biography}
              </p>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-white/[0.07] pt-3.5">
              <span className="text-[11px] text-[#7D8D84]">
                {judge.evaluationFocus.slice(0, 2).join(' · ')}
              </span>
              <button
                type="button"
                onClick={() => setSelectedJudge(judge)}
                className="inline-flex items-center gap-1 text-xs font-medium text-emerald-300 transition-colors hover:text-emerald-200 whitespace-nowrap shrink-0"
              >
                Full Bio
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Expandable Biography Detail Drawer */}
      {selectedJudge && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Biography of ${selectedJudge.name}`}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4"
          onClick={() => setSelectedJudge(null)}
        >
          <div
            className="w-full max-w-xl rounded-2xl border border-emerald-400/30 bg-[#090F0C] p-6 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-5">
              <div className="space-y-1">
                <div className="font-mono text-xs text-emerald-300">{selectedJudge.seatCode}</div>
                <h4 className="font-display text-2xl font-semibold text-[#F6FAF8]">
                  {selectedJudge.name}
                </h4>
                <p className="text-sm text-[#B7C6BE]">{selectedJudge.designation}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedJudge(null)}
                aria-label="Close judge biography"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.1] text-[#B7C6BE] transition-colors hover:border-emerald-400/40 hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 space-y-5">
              <dl className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
                <div>
                  <dt className="text-[#7D8E85]">Organization</dt>
                  <dd className="mt-1 text-sm text-[#E8F1EC]">{selectedJudge.organization}</dd>
                </div>
                <div>
                  <dt className="text-[#7D8E85]">Experience</dt>
                  <dd className="mt-1 text-sm text-[#E8F1EC]">{selectedJudge.experience}</dd>
                </div>
              </dl>

              <div className="space-y-2 border-t border-white/[0.08] pt-5">
                <div className="text-xs font-medium text-emerald-300">Panel Biography</div>
                <p className="text-sm leading-relaxed text-[#BCCAC2]">{selectedJudge.biography}</p>
              </div>

              <div className="space-y-2 border-t border-white/[0.08] pt-5">
                <div className="text-xs font-medium text-[#8C9C93]">Primary Evaluation Focus</div>
                <div className="text-sm text-[#E5EFE9]">
                  {selectedJudge.evaluationFocus.join('  ·  ')}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
