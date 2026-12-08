import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { RotateCcw, X } from 'lucide-react';
import type { EventMetaConfig, ParticipantTeam } from '../types/portal';

interface PortalEditorDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activeProfileKey: string;
  onSelectProfile: (profileKey: string) => void;
  team: ParticipantTeam | null;
  onUpdateTeam: (updated: ParticipantTeam) => void;
  eventConfig: EventMetaConfig;
  onUpdateEventConfig: (updated: EventMetaConfig) => void;
  onResetDefaults: () => void;
}

export const PortalEditorDrawer: React.FC<PortalEditorDrawerProps> = ({
  isOpen,
  onClose,
  activeProfileKey,
  onSelectProfile,
  team,
  onUpdateTeam,
  eventConfig,
  onUpdateEventConfig,
  onResetDefaults,
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          role="dialog"
          aria-modal="true"
          aria-label="Customize IGNITE 2.0 Portal Data"
          className="fixed inset-0 z-[60] flex justify-end bg-black/80"
          onClick={onClose}
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-lg flex-col border-l border-white/[0.1] bg-[#080D0B] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-5">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#F6FAF8]">
                  Portal Data &amp; Team Switcher
                </h2>
                <p className="mt-0.5 text-xs text-[#88988F]">
                  Edit placeholder finalist records, date, and venue locally.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close portal data editor"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.1] text-[#B8C6BE] transition-colors hover:border-emerald-400/40 hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 space-y-7 overflow-y-auto px-6 py-6">
              {/* Finalist Profile Switcher */}
              <div className="space-y-3">
                <label className="block text-xs font-medium text-emerald-300">
                  Active Finalist View
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {[
                    {
                      key: 'finalist-template-a',
                      label: 'Finalist Slot #12 (Sample Template A)',
                      hint: '4 members · Confirmed Finalist · Stage Alpha #12',
                    },
                    {
                      key: 'finalist-template-b',
                      label: 'Finalist Slot #19 (Sample Template B)',
                      hint: '3 members · Check-In Required · Stage Alpha #19',
                    },
                    {
                      key: 'empty-demo',
                      label: 'Unassigned / Empty Portal State',
                      hint: 'Preview clean empty states across participant, coupons & pitching',
                    },
                  ].map((option) => {
                    const selected = activeProfileKey === option.key;
                    return (
                      <button
                        key={option.key}
                        type="button"
                        onClick={() => onSelectProfile(option.key)}
                        className={`rounded-lg border px-4 py-3 text-left transition-colors ${
                          selected
                            ? 'border-emerald-400/50 bg-emerald-500/10'
                            : 'border-white/[0.08] bg-[#0B110E] hover:border-white/[0.18]'
                        }`}
                      >
                        <div className="text-sm font-medium text-[#F2F7F4]">{option.label}</div>
                        <div className="mt-0.5 text-xs text-[#88988F]">{option.hint}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active Team Editable Fields */}
              {team && (
                <div className="space-y-4 border-t border-white/[0.08] pt-6">
                  <div className="text-xs font-medium text-emerald-300">
                    Active Finalist Dossier (Editable)
                  </div>

                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs text-[#91A198]">Team Name</label>
                      <input
                        type="text"
                        value={team.teamName}
                        onChange={(e) => onUpdateTeam({ ...team, teamName: e.target.value })}
                        className="w-full rounded-lg border border-white/[0.1] bg-[#0B110E] px-3 py-2 text-xs text-[#F4F8F6] focus:border-emerald-400/50 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs text-[#91A198]">Team ID</label>
                      <input
                        type="text"
                        value={team.teamId}
                        onChange={(e) => onUpdateTeam({ ...team, teamId: e.target.value })}
                        className="w-full rounded-lg border border-white/[0.1] bg-[#0B110E] px-3 py-2 font-mono text-xs text-[#F4F8F6] focus:border-emerald-400/50 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs text-[#91A198]">
                        Registration Status
                      </label>
                      <select
                        value={team.registrationStatus}
                        onChange={(e) =>
                          onUpdateTeam({
                            ...team,
                            registrationStatus: e.target
                              .value as ParticipantTeam['registrationStatus'],
                          })
                        }
                        className="w-full rounded-lg border border-white/[0.1] bg-[#0B110E] px-3 py-2 text-xs text-[#F4F8F6] focus:border-emerald-400/50 focus:outline-none"
                      >
                        <option value="Confirmed Finalist">Confirmed Finalist</option>
                        <option value="Check-In Required">Check-In Required</option>
                        <option value="Verification Pending">Verification Pending</option>
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs text-[#91A198]">
                        College / Institution
                      </label>
                      <input
                        type="text"
                        value={team.college}
                        onChange={(e) => onUpdateTeam({ ...team, college: e.target.value })}
                        className="w-full rounded-lg border border-white/[0.1] bg-[#0B110E] px-3 py-2 text-xs text-[#F4F8F6] focus:border-emerald-400/50 focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs text-[#91A198]">Project Title</label>
                      <input
                        type="text"
                        value={team.projectTitle}
                        onChange={(e) => onUpdateTeam({ ...team, projectTitle: e.target.value })}
                        className="w-full rounded-lg border border-white/[0.1] bg-[#0B110E] px-3 py-2 text-xs text-[#F4F8F6] focus:border-emerald-400/50 focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs text-[#91A198]">Project Abstract</label>
                      <textarea
                        rows={3}
                        value={team.projectAbstract}
                        onChange={(e) =>
                          onUpdateTeam({ ...team, projectAbstract: e.target.value })
                        }
                        className="w-full rounded-lg border border-white/[0.1] bg-[#0B110E] px-3 py-2 text-xs leading-relaxed text-[#F4F8F6] focus:border-emerald-400/50 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Competition Metadata (Hero & Footer) */}
              <div className="space-y-4 border-t border-white/[0.08] pt-6">
                <div className="text-xs font-medium text-emerald-300">
                  Competition Date, Venue &amp; Branding
                </div>

                <div className="space-y-3.5">
                  <div>
                    <label className="mb-1 block text-xs text-[#91A198]">
                      Competition Date Label
                    </label>
                    <input
                      type="text"
                      value={eventConfig.eventDateDisplay}
                      onChange={(e) =>
                        onUpdateEventConfig({ ...eventConfig, eventDateDisplay: e.target.value })
                      }
                      className="w-full rounded-lg border border-white/[0.1] bg-[#0B110E] px-3 py-2 text-xs text-[#F4F8F6] focus:border-emerald-400/50 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs text-[#91A198]">
                      Countdown Launch Target (Local ISO)
                    </label>
                    <input
                      type="datetime-local"
                      value={eventConfig.eventDateISO.slice(0, 16)}
                      onChange={(e) =>
                        onUpdateEventConfig({
                          ...eventConfig,
                          eventDateISO: `${e.target.value}:00`,
                        })
                      }
                      className="w-full rounded-lg border border-white/[0.1] bg-[#0B110E] px-3 py-2 font-mono text-xs text-[#F4F8F6] focus:border-emerald-400/50 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs text-[#91A198]">Venue Display</label>
                    <input
                      type="text"
                      value={eventConfig.venueDisplay}
                      onChange={(e) =>
                        onUpdateEventConfig({ ...eventConfig, venueDisplay: e.target.value })
                      }
                      className="w-full rounded-lg border border-white/[0.1] bg-[#0B110E] px-3 py-2 text-xs text-[#F4F8F6] focus:border-emerald-400/50 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs text-[#91A198]">
                      Organizing Institution
                    </label>
                    <input
                      type="text"
                      value={eventConfig.institutionName}
                      onChange={(e) =>
                        onUpdateEventConfig({ ...eventConfig, institutionName: e.target.value })
                      }
                      className="w-full rounded-lg border border-white/[0.1] bg-[#0B110E] px-3 py-2 text-xs text-[#F4F8F6] focus:border-emerald-400/50 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-white/[0.08] px-6 py-4">
              <button
                type="button"
                onClick={onResetDefaults}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#98A89F] transition-colors hover:text-emerald-300"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset Defaults
              </button>

              <button
                type="button"
                onClick={onClose}
                className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-[#04120C] transition-colors hover:bg-emerald-400"
              >
                Done
              </button>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
