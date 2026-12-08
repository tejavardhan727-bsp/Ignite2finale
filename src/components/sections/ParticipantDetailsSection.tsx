import React from 'react';
import { CheckCircle2, Clock, Mail, Phone, ShieldCheck, SlidersHorizontal, UserCheck } from 'lucide-react';
import type { ParticipantTeam } from '../../types/portal';

interface ParticipantDetailsSectionProps {
  team: ParticipantTeam | null;
  onOpenEditor?: () => void;
}

export const ParticipantDetailsSection: React.FC<ParticipantDetailsSectionProps> = ({
  team,
  onOpenEditor,
}) => {
  if (!team) {
    return (
      <div className="rounded-xl border border-white/[0.08] bg-[#0B100E] px-6 py-16 text-center">
        <p className="font-display text-xl font-semibold text-[#F2F7F4]">
          No Finalist Team Assigned Yet
        </p>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#8E9E95]">
          Finalist team credentials will appear here once assigned by the organizing committee.
        </p>
        {onOpenEditor && (
          <button
            type="button"
            onClick={onOpenEditor}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-[#04120C] transition-colors hover:bg-emerald-400"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            Configure Team Data
          </button>
        )}
      </div>
    );
  }

  const leader = team.members.find((m) => m.isLeader) ?? team.members[0];

  const renderStatus = () => {
    if (team.registrationStatus === 'Confirmed Finalist') {
      return (
        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-300">
          <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
          Confirmed Finalist
        </span>
      );
    }
    if (team.registrationStatus === 'Check-In Required') {
      return (
        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-300">
          <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
          Check-In Required
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#C5D2CB]">
        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
        {team.registrationStatus}
      </span>
    );
  };

  return (
    <div className="space-y-10">
      {/* Primary Dossier Identity Header */}
      <div className="flex flex-col justify-between gap-6 border-b border-white/[0.08] pb-8 lg:flex-row lg:items-end">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#8D9D94]">
            <span className="font-mono tabular-nums text-emerald-300">{team.teamId}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{team.registrationId}</span>
            <span aria-hidden="true">·</span>
            <span>{team.track}</span>
          </div>

          <h3 className="font-display text-2xl font-semibold tracking-tight text-[#F6FAF8] sm:text-3xl">
            {team.teamName}
          </h3>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#B2C0B8]">
            <span>{team.college}</span>
            <span aria-hidden="true" className="text-white/20">
              /
            </span>
            <span>{team.department}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5">
          <div>
            <div className="text-xs text-[#7F8F86]">Registration Status</div>
            <div className="mt-1">{renderStatus()}</div>
          </div>

          {onOpenEditor && (
            <button
              type="button"
              onClick={onOpenEditor}
              className="inline-flex items-center gap-2 rounded-lg border border-white/[0.12] bg-white/[0.03] px-4 py-2 text-xs font-medium text-[#E8F1EC] transition-colors hover:border-emerald-400/40 hover:text-emerald-200 whitespace-nowrap shrink-0"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              Edit Team Dossier
            </button>
          )}
        </div>
      </div>

      {/* Asymmetric Split: Project Abstract (Left) & Team Leader Contact (Right) */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="text-xs font-medium text-emerald-300/90">
            Official Project Submission
          </div>
          <h4 className="font-display text-xl font-semibold text-[#F4F8F6] sm:text-2xl">
            {team.projectTitle}
          </h4>
          <p className="max-w-2xl text-[15px] leading-relaxed text-[#B4C2BA]">
            {team.projectAbstract}
          </p>

          {/* Key Architectural Metadata Strip (Unboxed definition list) */}
          <dl className="grid grid-cols-2 gap-6 border-t border-white/[0.08] pt-6 sm:grid-cols-3">
            <div>
              <dt className="text-xs text-[#7E8E85]">Team Identifier</dt>
              <dd className="mt-1 font-mono text-sm tabular-nums text-[#EBF3EE]">
                {team.teamId}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#7E8E85]">Registration ID</dt>
              <dd className="mt-1 font-mono text-sm tabular-nums text-[#EBF3EE]">
                {team.registrationId}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#7E8E85]">Registered Roster</dt>
              <dd className="mt-1 font-mono text-sm tabular-nums text-[#EBF3EE]">
                {team.members.length} Participants
              </dd>
            </div>
          </dl>
        </div>

        {/* Team Leader Card (Single-level elevation) */}
        {leader && (
          <div className="rounded-xl border border-white/[0.08] bg-[#0B110E] p-6 lg:col-span-5">
            <div className="flex items-center justify-between border-b border-white/[0.07] pb-4">
              <div>
                <div className="text-xs font-medium text-emerald-300">Primary Point of Contact</div>
                <div className="mt-1 font-display text-lg font-semibold text-[#F3F8F5]">
                  Team Leader Details
                </div>
              </div>
              <UserCheck className="h-5 w-5 text-emerald-400/80" aria-hidden="true" />
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <div className="text-base font-medium text-[#F1F6F3]">{leader.name}</div>
                <div className="mt-0.5 text-xs text-[#8E9E95]">
                  {leader.role} · {leader.department}
                </div>
              </div>

              <div className="space-y-2.5 border-t border-white/[0.07] pt-4 text-sm text-[#C1CEC7]">
                <div className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-emerald-400/75" aria-hidden="true" />
                  <span className="truncate font-mono text-xs">{leader.email}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-emerald-400/75" aria-hidden="true" />
                  <span className="font-mono text-xs tabular-nums">{leader.phone}</span>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-[#7F8E86]">
                Official pitching queue notifications and jury dispatch updates are routed directly
                through the designated team leader.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Team Members Roster */}
      <div className="space-y-4 border-t border-white/[0.08] pt-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h4 className="font-display text-lg font-semibold text-[#F4F8F6]">
            Registered Team Members
          </h4>
          <span className="font-mono text-xs tabular-nums text-[#85958C]">
            {team.members.length} Verified Roster Entries
          </span>
        </div>

        <div className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
          {team.members.map((member, index) => (
            <div
              key={member.id}
              className="grid grid-cols-1 gap-3 py-4 sm:grid-cols-12 sm:items-center"
            >
              <div className="flex items-baseline gap-3 sm:col-span-4">
                <span className="font-mono text-xs tabular-nums text-emerald-300/80">
                  0{index + 1}
                </span>
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium text-[#F1F6F3]">
                    {member.name}
                  </div>
                  <div className="mt-0.5 text-xs text-[#84948B]">
                    {member.isLeader ? 'Team Leader' : 'Finalist Member'} · {member.id}
                  </div>
                </div>
              </div>

              <div className="text-xs text-[#B2C0B8] sm:col-span-4">
                <div>{member.role}</div>
                <div className="mt-0.5 text-[#7E8E85]">{member.department}</div>
              </div>

              <div className="space-y-0.5 font-mono text-xs text-[#9AA9A1] sm:col-span-4 sm:text-right">
                <div className="truncate">{member.email}</div>
                <div className="tabular-nums text-[#7C8B83]">{member.phone}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
