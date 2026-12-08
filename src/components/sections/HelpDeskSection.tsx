import React, { useState } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  Compass,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react';
import type { FaqItem, HelpDeskContact } from '../../types/portal';

interface HelpDeskSectionProps {
  contacts: HelpDeskContact[];
  faqs: FaqItem[];
}

const WAYFINDING_STEPS = [
  {
    step: '01',
    landmark: 'Main Innovation Auditorium Exit (East Doors)',
    detail: 'Proceed straight along the Exhibition Gallery spine past Finalist Bays 01–15.',
  },
  {
    step: '02',
    landmark: 'Central Glass Atrium Concourse',
    detail: 'Follow overhead emerald floor directional markers toward the Ground Floor Reception.',
  },
  {
    step: '03',
    landmark: 'IGNITE 2.0 Central Help Desk (Counter A & B)',
    detail: 'Located directly opposite the Hospitality Lounge stairs (approx. 90 seconds walk).',
  },
];

export const HelpDeskSection: React.FC<HelpDeskSectionProps> = ({ contacts, faqs }) => {
  const [openFaqId, setOpenFaqId] = useState<string | null>(faqs[0]?.id ?? null);

  return (
    <div className="space-y-10">
      {/* Support Directory */}
      <div className="space-y-4">
        <div className="space-y-1.5">
          <div className="text-xs font-medium text-emerald-300">Operations &amp; Support Desks</div>
          <p className="max-w-2xl text-sm leading-relaxed text-[#B2C0B8]">
            Direct escalation contacts for coordination, stage AV/network support, registration,
            hospitality, and urgent campus medical or safety assistance.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {contacts.map((contact) => {
            const isEmergency = Boolean(contact.priority);
            return (
              <article
                key={contact.id}
                className={`flex flex-col justify-between rounded-xl border p-5 ${
                  isEmergency
                    ? 'border-amber-400/35 bg-[#15110B]'
                    : 'border-white/[0.08] bg-[#0B110E]'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span
                      className={`font-medium ${
                        isEmergency ? 'text-amber-300' : 'text-emerald-300'
                      }`}
                    >
                      {contact.category}
                    </span>
                    {isEmergency && (
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-amber-300">
                        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                        Priority
                      </span>
                    )}
                  </div>

                  <div>
                    <h4 className="font-display text-base font-semibold text-[#F4F8F6]">
                      {contact.deskTitle}
                    </h4>
                    <div className="mt-1 text-xs text-[#8D9D94]">{contact.contactLabel}</div>
                  </div>
                </div>

                <div className="mt-5 space-y-2 border-t border-white/[0.08] pt-4 text-xs text-[#C1CEC7]">
                  <div className="flex items-center gap-2 font-mono tabular-nums">
                    <Phone className="h-3.5 w-3.5 shrink-0 text-emerald-400/75" aria-hidden="true" />
                    <span>{contact.phone}</span>
                  </div>
                  <div className="flex items-center gap-2 font-mono">
                    <Mail className="h-3.5 w-3.5 shrink-0 text-emerald-400/75" aria-hidden="true" />
                    <span className="truncate">{contact.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[#97A79E]">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-400/75" aria-hidden="true" />
                    <span>{contact.location}</span>
                  </div>
                  <div className="pt-1 text-[11px] text-[#7A8A81]">{contact.availability}</div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Location & Directions + FAQ Split */}
      <div className="grid grid-cols-1 gap-8 border-t border-white/[0.08] pt-8 lg:grid-cols-12">
        {/* Indoor Venue Directions */}
        <div className="space-y-4 lg:col-span-5">
          <div className="flex items-center gap-2 text-emerald-300">
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span className="text-xs font-medium">Venue Location &amp; Wayfinding</span>
          </div>

          <h4 className="font-display text-xl font-semibold text-[#F4F8F6]">
            Directions to the Central Help Desk
          </h4>

          <p className="text-sm leading-relaxed text-[#A5B4AC]">
            Central Command and Registration Assistance operate continuously inside the Ground
            Floor Glass Atrium directly between the Auditorium and Exhibition Hall.
          </p>

          <ol className="space-y-4 border-t border-white/[0.08] pt-4">
            {WAYFINDING_STEPS.map((item) => (
              <li key={item.step} className="flex items-start gap-3.5">
                <span className="font-mono text-xs font-semibold tabular-nums text-emerald-300">
                  {item.step}
                </span>
                <div>
                  <div className="text-sm font-medium text-[#EAF2EE]">{item.landmark}</div>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#8C9C93]">{item.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Frequently Asked Questions */}
        <div className="space-y-4 lg:col-span-7">
          <div className="flex items-baseline justify-between">
            <h4 className="font-display text-xl font-semibold text-[#F4F8F6]">
              Frequently Asked Questions
            </h4>
            <span className="font-mono text-xs tabular-nums text-[#819188]">
              {faqs.length} Topics
            </span>
          </div>

          <div className="divide-y divide-white/[0.08] rounded-xl border border-white/[0.08] bg-[#0B110E]">
            {faqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-white/[0.02]"
                  >
                    <div>
                      <div className="text-[11px] font-medium text-emerald-300/85">
                        {faq.category}
                      </div>
                      <div className="mt-0.5 text-sm font-medium text-[#F0F6F3]">
                        {faq.question}
                      </div>
                    </div>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#8B9C93] transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-emerald-300' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 text-sm leading-relaxed text-[#AAB8B0]">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
