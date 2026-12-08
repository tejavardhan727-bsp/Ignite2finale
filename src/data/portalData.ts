import type {
  AnnouncementItem,
  CorridorSectionMeta,
  EventMetaConfig,
  FaqItem,
  FoodCoupon,
  HelpDeskContact,
  JudgeProfile,
  ParticipantTeam,
  PitchingSlot,
  TimelineEvent,
  VolunteerProfile,
} from '../types/portal';

// Exact generated high-resolution architectural photography paths
export const CORRIDOR_SECTIONS: CorridorSectionMeta[] = [
  {
    id: 'participant-details',
    index: '01',
    title: 'Participant Details',
    shortTitle: 'Participant',
    category: 'Identity & Dossier',
    summary: 'Finalist credentials, team roster, leader dossier, and project abstract.',
    image: '/src/assets/images/corridor_participant_1796734098110.jpg',
    accentCue: 'Team Dossier',
  },
  {
    id: 'event-timeline',
    index: '02',
    title: 'Event Timeline',
    shortTitle: 'Timeline',
    category: '8-Hour Master Runsheet',
    summary: 'Complete chronological itinerary from registration through grand finale.',
    image: '/src/assets/images/corridor_timeline_1796734099164.jpg',
    accentCue: '8-Hour Schedule',
  },
  {
    id: 'food-coupons',
    index: '03',
    title: 'Food Coupons',
    shortTitle: 'Coupons',
    category: 'Digital Hospitality Passes',
    summary: 'Individual QR-verified meal passes for every registered finalist member.',
    image: '/src/assets/images/corridor_coupons_1796734099721.jpg',
    accentCue: 'QR Passes',
  },
  {
    id: 'pitching-slots',
    index: '04',
    title: 'Pitching Slots',
    shortTitle: 'Pitching',
    category: 'Stage Sequence & Queue',
    summary: 'Assigned stage time, reporting window, duration breakdown, and live queue.',
    image: '/src/assets/images/corridor_pitching_1796734100407.jpg',
    accentCue: 'Stage Queue',
  },
  {
    id: 'judges-panel',
    index: '05',
    title: 'Judges Panel',
    shortTitle: 'Judges',
    category: 'Evaluation Jury',
    summary: 'Distinguished evaluation panel seats, domains, and institutional credentials.',
    image: '/src/assets/images/corridor_judges_1796734103893.jpg',
    accentCue: 'Jury Directory',
  },
  {
    id: 'help-desk',
    index: '06',
    title: 'Help Desk',
    shortTitle: 'Help Desk',
    category: 'Operations & Support',
    summary: 'Coordination desks, AV technical support, venue wayfinding, and FAQs.',
    accentCue: 'Venue Support',
  },
  {
    id: 'assigned-volunteers',
    index: '07',
    title: 'Assigned Volunteers',
    shortTitle: 'Volunteers',
    category: 'Dedicated Team Liaison',
    summary: 'Your dedicated finalist coordinator, station desk, and direct contact protocol.',
    accentCue: 'Team Liaison',
  },
];

// Default upcoming date set 14 days in the future from current reference date so countdown works cleanly
export const DEFAULT_EVENT_CONFIG: EventMetaConfig = {
  eventName: 'IGNITE 2.0',
  subtitle: 'THE FINALIST EXPERIENCE',
  tagline: 'One Competition. Eight Hours. Endless Possibilities.',
  eventDateISO: '2026-12-22T09:00:00',
  eventDateDisplay: '[Competition Date — Editable, e.g. Dec 22, 2026]',
  venueDisplay: '[Main Innovation Auditorium & Exhibition Hall — Editable]',
  institutionName: '[Organizing Institution Name — Editable]',
  departmentName: '[Organizing Department / Innovation Cell — Editable]',
  organizerEmail: 'ignite-portal@[institution-domain.edu]',
  organizerPhone: '+[Country Code] [Event Desk Number]',
  totalFinalistTeams: 30,
};

export const SAMPLE_TEAMS: ParticipantTeam[] = [
  {
    profileKey: 'finalist-template-a',
    profileLabel: 'Finalist Slot #12 (Sample Template A)',
    teamId: 'IGN2-FIN-012',
    registrationId: 'REG-2026-012-A',
    teamName: '[Team Name — Finalist Slot 12]',
    college: '[Participating College / University Name]',
    department: '[Department of Computer Science & Engineering]',
    track: 'Applied Systems & Innovation Track',
    registrationStatus: 'Confirmed Finalist',
    projectTitle: '[Project Title — Editable Finalist Prototype Submission]',
    projectAbstract:
      'Structured placeholder for the finalist team abstract. Replace this summary via the Portal Data Editor with the official problem statement, system architecture, measurable validation criteria, and demonstration scope prepared for the IGNITE 2.0 eight-hour finale.',
    members: [
      {
        id: 'MEM-012-1',
        name: '[Team Leader Full Name]',
        role: 'Team Leader · Systems Architecture',
        department: '[Department / Year]',
        email: 'leader.slot12@[institution.edu]',
        phone: '+[XX] [Leader Contact Placeholder]',
        isLeader: true,
      },
      {
        id: 'MEM-012-2',
        name: '[Team Member 02 Full Name]',
        role: 'Core Engineering & Integration',
        department: '[Department / Year]',
        email: 'member2.slot12@[institution.edu]',
        phone: '+[XX] [Member Contact Placeholder]',
      },
      {
        id: 'MEM-012-3',
        name: '[Team Member 03 Full Name]',
        role: 'Product Design & Demonstration',
        department: '[Department / Year]',
        email: 'member3.slot12@[institution.edu]',
        phone: '+[XX] [Member Contact Placeholder]',
      },
      {
        id: 'MEM-012-4',
        name: '[Team Member 04 Full Name]',
        role: 'Research, Testing & Pitch Deck',
        department: '[Department / Year]',
        email: 'member4.slot12@[institution.edu]',
        phone: '+[XX] [Member Contact Placeholder]',
      },
    ],
    assignedPitchSlotId: 'SLOT-12',
    assignedVolunteerId: 'VOL-012',
  },
  {
    profileKey: 'finalist-template-b',
    profileLabel: 'Finalist Slot #19 (Sample Template B)',
    teamId: 'IGN2-FIN-019',
    registrationId: 'REG-2026-019-B',
    teamName: '[Team Name — Finalist Slot 19]',
    college: '[Participating Institute of Technology]',
    department: '[Department of Electronics & Embedded Systems]',
    track: 'Hardware & Autonomous Infrastructure Track',
    registrationStatus: 'Check-In Required',
    projectTitle: '[Project Title — Hardware Telemetry & Edge Prototype]',
    projectAbstract:
      'Editable finalist dossier template for hardware and interdisciplinary entries. Populate with your live prototype specifications, power or connectivity requirements for the stage desk, and core engineering outcomes evaluated during the finale.',
    members: [
      {
        id: 'MEM-019-1',
        name: '[Team Leader Full Name]',
        role: 'Team Leader · Embedded Firmware',
        department: '[Department / Year]',
        email: 'leader.slot19@[institution.edu]',
        phone: '+[XX] [Leader Contact Placeholder]',
        isLeader: true,
      },
      {
        id: 'MEM-019-2',
        name: '[Team Member 02 Full Name]',
        role: 'Hardware Fabrication & Sensors',
        department: '[Department / Year]',
        email: 'member2.slot19@[institution.edu]',
        phone: '+[XX] [Member Contact Placeholder]',
      },
      {
        id: 'MEM-019-3',
        name: '[Team Member 03 Full Name]',
        role: 'Data Pipeline & Presentation',
        department: '[Department / Year]',
        email: 'member3.slot19@[institution.edu]',
        phone: '+[XX] [Member Contact Placeholder]',
      },
    ],
    assignedPitchSlotId: 'SLOT-19',
    assignedVolunteerId: 'VOL-019',
  },
];

export const DEFAULT_TIMELINE: TimelineEvent[] = [
  {
    id: 'tl-01',
    phaseNumber: '01',
    timeLabel: '[Hour 00:00 – 00:45 · Editable Start Time]',
    relativeWindow: 'T+00:00 to T+00:45',
    duration: '45 min',
    title: 'Finalist Registration & Credential Check-In',
    category: 'Registration',
    venue: '[Main Atrium — Registration Desk A & B]',
    description:
      'Identity verification for all 30 finalist teams, distribution of official lanyards, power bay assignment, and digital food coupon activation.',
    highlights: [
      'Present college ID and Team Registration ID',
      'Collect workstation bay pass and Wi-Fi credentials',
      'Morning refreshment counter opens upon check-in',
    ],
  },
  {
    id: 'tl-02',
    phaseNumber: '02',
    timeLabel: '[Hour 00:45 – 01:30 · Editable]',
    relativeWindow: 'T+00:45 to T+01:30',
    duration: '45 min',
    title: 'Inauguration & Opening Keynote',
    category: 'Ceremony',
    venue: '[Main Innovation Auditorium]',
    description:
      'Formal opening of IGNITE 2.0, welcome address by institutional leadership, introduction of the evaluation jury, and official competition briefing.',
    highlights: [
      'Jury evaluation rubric overview',
      'Final pitching rules and stage etiquette briefing',
      'Official countdown launch for the 8-hour finale',
    ],
  },
  {
    id: 'tl-03',
    phaseNumber: '03',
    timeLabel: '[Hour 01:30 – 02:30 · Editable]',
    relativeWindow: 'T+01:30 to T+02:30',
    duration: '60 min',
    title: 'Technical Briefing, Workspace Calibration & AV Check',
    category: 'Technical',
    venue: '[Exhibition Hall — Finalist Bays 01–30]',
    description:
      'Teams deploy prototypes at assigned tables, test HDMI/USB-C display output with the AV desk, and confirm final presentation deck submission.',
    highlights: [
      'Mandatory slide deck upload verification',
      'Hardware safety and power strip inspection',
      'Assigned volunteer check-in at team bay',
    ],
  },
  {
    id: 'tl-04',
    phaseNumber: '04',
    timeLabel: '[Hour 02:30 – 04:00 · Editable]',
    relativeWindow: 'T+02:30 to T+04:00',
    duration: '90 min',
    title: 'Competition Round I — Live Prototype Demonstration & Mentorship',
    category: 'Competition',
    venue: '[Exhibition Hall — Evaluation Zones A–C]',
    description:
      'Roving technical evaluation where jury members inspect working demonstrations, code/hardware depth, and real-world feasibility directly at finalist booths.',
    highlights: [
      'Live technical walkthrough with assigned evaluators',
      'Real-time refinement window before main stage pitching',
      'Volunteer runner support for technical logistics',
    ],
  },
  {
    id: 'tl-05',
    phaseNumber: '05',
    timeLabel: '[Hour 04:00 – 04:45 · Editable]',
    relativeWindow: 'T+04:00 to T+04:45',
    duration: '45 min',
    title: 'Finalist Lunch & Networking Intermission',
    category: 'Break',
    venue: '[Hospitality Lounge — Dining Hall Level 1]',
    description:
      'Structured lunch break for finalists, volunteers, and panel members. Digital QR food coupons are scanned at the hospitality counter.',
    highlights: [
      'Present individual QR coupon from Section 03',
      'Quiet preparation lounges remain open for teams',
      'Stage AV lock-in for afternoon pitching queue',
    ],
  },
  {
    id: 'tl-06',
    phaseNumber: '06',
    timeLabel: '[Hour 04:45 – 06:45 · Editable]',
    relativeWindow: 'T+04:45 to T+06:45',
    duration: '120 min',
    title: 'Main Stage Pitching Sessions & Jury Q&A',
    category: 'Competition',
    venue: '[Main Innovation Auditorium — Stage Alpha & Beta]',
    description:
      'Sequential finalist presentations before the full Judges Panel. Teams report to the holding wing 15 minutes ahead of their assigned sequence number.',
    highlights: [
      'Strict adherence to presentation and Q&A timers',
      'Live queue updates tracked in Section 04',
      'Backup presenter clicker and timer monitor provided on stage',
    ],
  },
  {
    id: 'tl-07',
    phaseNumber: '07',
    timeLabel: '[Hour 06:45 – 07:15 · Editable]',
    relativeWindow: 'T+06:45 to T+07:15',
    duration: '30 min',
    title: 'Evening High Tea & Jury Deliberation',
    category: 'Break',
    venue: '[Hospitality Lounge & Jury Briefing Room]',
    description:
      'Finalists regroup for evening refreshments while the evaluation jury completes score consolidation and finalist commendation selection.',
    highlights: [
      'Evening High Tea QR pass active at Counter B',
      'Finalist cohort group photography call in the Atrium',
    ],
  },
  {
    id: 'tl-08',
    phaseNumber: '08',
    timeLabel: '[Hour 07:15 – 08:00 · Editable End Time]',
    relativeWindow: 'T+07:15 to T+08:00',
    duration: '45 min',
    title: 'Valedictory Ceremony, Final Results & Prize Distribution',
    category: 'Finale',
    venue: '[Main Innovation Auditorium]',
    description:
      'Closing remarks from the Jury Chair, announcement of IGNITE 2.0 winners and special category honors, certificate distribution, and formal conclusion.',
    highlights: [
      'Official award presentation and finalist certificates',
      'Post-event feedback and media archive link release',
    ],
  },
];

export function buildCouponsForTeam(team: ParticipantTeam): FoodCoupon[] {
  const meals: Array<{
    category: FoodCoupon['mealCategory'];
    code: string;
    window: string;
    counter: string;
  }> = [
    {
      category: 'Morning Refreshments',
      code: 'MRN',
      window: '[Check-In Window · T+00:15 – T+01:15]',
      counter: '[Hospitality Counter A — Ground Atrium]',
    },
    {
      category: 'Finalist Lunch',
      code: 'LNC',
      window: '[Lunch Intermission · T+04:00 – T+04:45]',
      counter: '[Dining Hall Level 1 — Counters 1–3]',
    },
    {
      category: 'Evening High Tea',
      code: 'TEA',
      window: '[Deliberation Break · T+06:45 – T+07:15]',
      counter: '[Hospitality Counter B — Auditorium Foyer]',
    },
  ];

  const coupons: FoodCoupon[] = [];
  team.members.forEach((member, mIdx) => {
    meals.forEach((meal) => {
      const code = `IGN2-${team.teamId.slice(-3)}-M${mIdx + 1}-${meal.code}`;
      coupons.push({
        id: `${member.id}-${meal.code}`,
        couponCode: code,
        participantId: member.id,
        participantName: member.name,
        teamId: team.teamId,
        teamName: team.teamName,
        mealCategory: meal.category,
        availabilityWindow: meal.window,
        counterLocation: meal.counter,
        dietaryNote: 'Standard / Dietary preference verified at registration',
        status: 'Available',
      });
    });
  });

  return coupons;
}

export function buildPitchingQueueForTeam(team: ParticipantTeam): PitchingSlot[] {
  const isSlot19 = team.assignedPitchSlotId === 'SLOT-19';
  const baseSeq = isSlot19 ? 19 : 12;

  return [
    {
      id: `SLOT-${baseSeq - 2}`,
      sequenceNumber: baseSeq - 2,
      slotCode: `P-${String(baseSeq - 2).padStart(2, '0')}`,
      teamLabel: `[Finalist Team #${baseSeq - 2}]`,
      teamId: `IGN2-FIN-${String(baseSeq - 2).padStart(3, '0')}`,
      reportingTime: '[T+05:00 · Editable]',
      presentationDuration: '7 min',
      qaDuration: '3 min',
      venue: '[Main Innovation Auditorium — Stage Alpha]',
      stageWing: 'Stage Left Holding Wing',
      status: 'Previous',
    },
    {
      id: `SLOT-${baseSeq - 1}`,
      sequenceNumber: baseSeq - 1,
      slotCode: `P-${String(baseSeq - 1).padStart(2, '0')}`,
      teamLabel: `[Finalist Team #${baseSeq - 1}]`,
      teamId: `IGN2-FIN-${String(baseSeq - 1).padStart(3, '0')}`,
      reportingTime: '[T+05:10 · Editable]',
      presentationDuration: '7 min',
      qaDuration: '3 min',
      venue: '[Main Innovation Auditorium — Stage Alpha]',
      stageWing: 'Stage Left Holding Wing',
      status: 'Previous',
    },
    {
      id: team.assignedPitchSlotId,
      sequenceNumber: baseSeq,
      slotCode: `P-${String(baseSeq).padStart(2, '0')}`,
      teamLabel: team.teamName,
      teamId: team.teamId,
      reportingTime: '[T+05:20 · Editable Reporting Call]',
      presentationDuration: '7 min',
      qaDuration: '3 min',
      venue: '[Main Innovation Auditorium — Stage Alpha]',
      stageWing: 'Stage Left Holding Wing (Report 15 min prior)',
      status: 'Assigned',
    },
    {
      id: `SLOT-${baseSeq + 1}`,
      sequenceNumber: baseSeq + 1,
      slotCode: `P-${String(baseSeq + 1).padStart(2, '0')}`,
      teamLabel: `[Finalist Team #${baseSeq + 1}]`,
      teamId: `IGN2-FIN-${String(baseSeq + 1).padStart(3, '0')}`,
      reportingTime: '[T+05:30 · Editable]',
      presentationDuration: '7 min',
      qaDuration: '3 min',
      venue: '[Main Innovation Auditorium — Stage Alpha]',
      stageWing: 'Stage Left Holding Wing',
      status: 'Upcoming',
    },
    {
      id: `SLOT-${baseSeq + 2}`,
      sequenceNumber: baseSeq + 2,
      slotCode: `P-${String(baseSeq + 2).padStart(2, '0')}`,
      teamLabel: `[Finalist Team #${baseSeq + 2}]`,
      teamId: `IGN2-FIN-${String(baseSeq + 2).padStart(3, '0')}`,
      reportingTime: '[T+05:40 · Editable]',
      presentationDuration: '7 min',
      qaDuration: '3 min',
      venue: '[Main Innovation Auditorium — Stage Alpha]',
      stageWing: 'Stage Left Holding Wing',
      status: 'Upcoming',
    },
  ];
}

export const JUDGES_PANEL: JudgeProfile[] = [
  {
    id: 'judge-01',
    seatCode: 'JURY SEAT 01',
    name: '[Judge Name — Chair of Evaluation Panel]',
    designation: '[Chief Technology Officer / Senior Engineering Fellow]',
    organization: '[Partner Technology Enterprise — Editable]',
    experience: '[15+ Years Industry & Systems Architecture]',
    domain: 'Distributed Systems & Engineering Rigor',
    biography:
      'Placeholder jury profile reserved for the IGNITE 2.0 Panel Chair. Populate with official credentials, career milestones, research or engineering leadership background, and prior hackathon adjudication experience prior to event launch.',
    evaluationFocus: ['System Architecture', 'Technical Feasibility', 'Production Readiness'],
  },
  {
    id: 'judge-02',
    seatCode: 'JURY SEAT 02',
    name: '[Judge Name — Industry Jury Member]',
    designation: '[VP of Product & Applied Innovation]',
    organization: '[Innovation Venture / Product Studio — Editable]',
    experience: '[12+ Years Product Strategy & Commercialization]',
    domain: 'User Impact & Product Viability',
    biography:
      'Placeholder profile for the product and commercialization evaluator. Update this slot with the confirmed judge biography, notable product launches, and areas of advisory specialization.',
    evaluationFocus: ['Problem Validation', 'User Experience', 'Scalability Potential'],
  },
  {
    id: 'judge-03',
    seatCode: 'JURY SEAT 03',
    name: '[Judge Name — Academic & Research Juror]',
    designation: '[Professor & Head of Innovation Research Lab]',
    organization: '[Organizing / Partner University — Editable]',
    experience: '[18+ Years Applied Research & Patent Mentorship]',
    domain: 'Originality & Research Depth',
    biography:
      'Placeholder profile representing academic rigor and original research evaluation. Customize with faculty title, laboratory affiliation, publications focus, and mentorship background.',
    evaluationFocus: ['Novelty & Methodology', 'Analytical Verification', 'Ethical Impact'],
  },
  {
    id: 'judge-04',
    seatCode: 'JURY SEAT 04',
    name: '[Judge Name — Hardware & Infrastructure Juror]',
    designation: '[Principal Hardware & Edge Systems Architect]',
    organization: '[Deep-Tech Manufacturing / Labs — Editable]',
    experience: '[10+ Years Embedded Systems & Prototyping]',
    domain: 'Hardware Reliability & Demo Execution',
    biography:
      'Placeholder profile for hardware, edge compute, and physical prototype assessment. Replace with confirmed evaluator details, key engineering domains, and institutional credentials.',
    evaluationFocus: ['Prototype Stability', 'Hardware Efficiency', 'Live Demonstration'],
  },
  {
    id: 'judge-05',
    seatCode: 'JURY SEAT 05',
    name: '[Judge Name — Ecosystem & Startup Advisor]',
    designation: '[Managing Partner / Incubation Director]',
    organization: '[Technology Incubator & Seed Fund — Editable]',
    experience: '[14+ Years Venture Incubation & Pitching]',
    domain: 'Execution Clarity & Venture Readiness',
    biography:
      'Placeholder profile for the incubation and startup readiness juror. Update with official name, portfolio focus, and guidance criteria for teams transitioning from prototype to pilot.',
    evaluationFocus: ['Pitch Clarity', 'Go-to-Market Logic', 'Team Execution'],
  },
  {
    id: 'judge-06',
    seatCode: 'JURY SEAT 06',
    name: '[Judge Name — Security & Reliability Juror]',
    designation: '[Director of Cloud Security & Platform Engineering]',
    organization: '[Enterprise Cloud Organization — Editable]',
    experience: '[11+ Years Platform Resilience & Security]',
    domain: 'Security, Data Integrity & Scale',
    biography:
      'Placeholder profile for security, privacy, and resilient system architecture evaluation. Replace with verified evaluator details once final panel announcements are published.',
    evaluationFocus: ['Data Privacy', 'Error Handling', 'Operational Resilience'],
  },
];

export const HELP_DESK_CONTACTS: HelpDeskContact[] = [
  {
    id: 'hd-01',
    category: 'Event Coordination',
    deskTitle: 'Central Command & Coordination Desk',
    contactLabel: '[Lead Event Coordinator — Editable]',
    phone: '+[XX] [Coordination Desk Extension]',
    email: 'coordination@[ignite-domain.edu]',
    location: '[Main Atrium — Central Glass Desk]',
    availability: 'Full 8-Hour Event Duration',
  },
  {
    id: 'hd-02',
    category: 'Technical Assistance',
    deskTitle: 'AV, Stage Display & Network Support',
    contactLabel: '[Technical Operations Lead — Editable]',
    phone: '+[XX] [AV & Wi-Fi Support Line]',
    email: 'tech-support@[ignite-domain.edu]',
    location: '[Auditorium Backstage Wing & Hall Bay 01]',
    availability: 'Check-In through Valedictory',
  },
  {
    id: 'hd-03',
    category: 'Registration Assistance',
    deskTitle: 'Finalist Credentials & Roster Desk',
    contactLabel: '[Registration Desk Lead — Editable]',
    phone: '+[XX] [Registration Desk Number]',
    email: 'registrations@[ignite-domain.edu]',
    location: '[Ground Floor Entrance — Counter A]',
    availability: 'T+00:00 to T+02:30 (On-call thereafter)',
  },
  {
    id: 'hd-04',
    category: 'Food & Accommodation',
    deskTitle: 'Hospitality, Meals & Outstation Logistics',
    contactLabel: '[Hospitality Coordinator — Editable]',
    phone: '+[XX] [Hospitality Desk Number]',
    email: 'hospitality@[ignite-domain.edu]',
    location: '[Dining Lounge Level 1 — Reception]',
    availability: 'Full 8-Hour Event Duration',
  },
  {
    id: 'hd-05',
    category: 'Emergency Assistance',
    deskTitle: 'Campus Medical & Emergency Response',
    contactLabel: '[On-Site Medical & Security Officer — Editable]',
    phone: '+[XX] [24x7 Campus Emergency Number]',
    email: 'safety@[ignite-domain.edu]',
    location: '[North Corridor — First Aid Room 102]',
    availability: 'Immediate Priority Response',
    priority: true,
  },
];

export const HELP_DESK_FAQS: FaqItem[] = [
  {
    id: 'faq-01',
    category: 'Pitching & AV',
    question: 'What display connectors and presentation formats are supported on the main stage?',
    answer:
      'Stage Alpha and Beta provide standard HDMI and USB-C adapters alongside a dedicated presentation laptop. Upload a backup PDF/PPTX copy during the Technical Calibration window (Phase 03) so transitions stay seamless.',
  },
  {
    id: 'faq-02',
    category: 'Food Coupons',
    question: 'Can one teammate redeem food coupons for the entire group?',
    answer:
      'Each registered finalist receives individual QR-coded meal passes tied to their participant ID. Volunteers scan each participant QR code at the hospitality counter during the active meal window.',
  },
  {
    id: 'faq-03',
    category: 'Registration',
    question: 'What should we do if a registered team member is running late or requires badge re-issue?',
    answer:
      'Report immediately to the Finalist Credentials Desk at Counter A with your Team Registration ID and the team leader present. Late check-ins must be logged before the Inauguration concludes.',
  },
  {
    id: 'faq-04',
    category: 'Technical Support',
    question: 'Are dedicated power strips and wired Ethernet available for hardware prototypes?',
    answer:
      'Every finalist bay is equipped with a grounded power strip. Teams requiring dedicated Ethernet or higher wattage should notify their Assigned Volunteer during Phase 01 check-in.',
  },
  {
    id: 'faq-05',
    category: 'Pitching Queue',
    question: 'What happens if our team misses the 15-minute pre-pitching holding wing call?',
    answer:
      'Contact your Assigned Volunteer or the Stage Left coordinator immediately. Late reporting may result in queue reassignment to the end of the block subject to Jury Chair approval.',
  },
];

export const VOLUNTEERS_BY_ID: Record<string, VolunteerProfile> = {
  'VOL-012': {
    id: 'VOL-012',
    volunteerId: 'IGN2-VOL-012',
    name: '[Assigned Volunteer Full Name — Editable]',
    assignedTeamId: 'IGN2-FIN-012',
    assignedTeamName: '[Team Name — Finalist Slot 12]',
    supportCategory: 'Finalist Bay Operations & Stage Escort',
    responsibilities: [
      'Assist with registration check-in, bay setup, and power/Wi-Fi onboarding',
      'Coordinate presentation deck verification with the Stage AV Desk',
      'Provide a 20-minute advance call and escort your team to the Stage Left holding wing',
      'Escalate technical, hospitality, or schedule queries directly to Central Command',
    ],
    contactPhone: '+[XX] [Volunteer Contact Number — Editable]',
    contactEmail: 'volunteer.012@[ignite-domain.edu]',
    stationLocation: '[Exhibition Hall — Zone B Volunteer Pod]',
    radioChannel: 'Ops Channel 02 (Internal Desk Reference)',
    contactInstructions: [
      'Use the phone or desk contact listed above during active competition hours.',
      'For urgent AV or power issues, flag the Zone B Volunteer Pod directly with your Team ID.',
      'Confirm your team presence with your volunteer at least 20 minutes before your pitching slot.',
    ],
  },
  'VOL-019': {
    id: 'VOL-019',
    volunteerId: 'IGN2-VOL-019',
    name: '[Assigned Volunteer Full Name — Editable]',
    assignedTeamId: 'IGN2-FIN-019',
    assignedTeamName: '[Team Name — Finalist Slot 19]',
    supportCategory: 'Hardware Logistics & Pitching Escort',
    responsibilities: [
      'Facilitate safe hardware load-in and grounded power verification at your assigned bay',
      'Coordinate stage demo table transfer ahead of your pitching sequence',
      'Relay official schedule or pitching slot announcements directly to the team leader',
      'Assist with hospitality windows and outstation departure queries',
    ],
    contactPhone: '+[XX] [Volunteer Contact Number — Editable]',
    contactEmail: 'volunteer.019@[ignite-domain.edu]',
    stationLocation: '[Exhibition Hall — Zone C Volunteer Pod]',
    radioChannel: 'Ops Channel 03 (Internal Desk Reference)',
    contactInstructions: [
      'Reach out upon arrival at the main entrance if your team requires a hardware load-in trolley.',
      'Check in at the Zone C Volunteer Pod 20 minutes prior to your Stage Alpha pitching call.',
      'Always cite your Team ID when messaging or requesting technical desk dispatch.',
    ],
  },
};

export const DEFAULT_ANNOUNCEMENTS: AnnouncementItem[] = [
  {
    id: 'ann-01',
    title: 'Mandatory Finalist Check-In & Slide Deck Verification Window',
    category: 'Instructions',
    timestamp: '[Update Timestamp — Latest Priority Dispatch]',
    priority: 'Pinned',
    author: 'IGNITE 2.0 Organizing Committee',
    body: 'All 30 finalist teams must complete physical registration at the Main Atrium desks and verify their backup presentation deck (PDF/PPTX) with the AV Desk prior to the end of Phase 03 Technical Calibration.',
    actionNote: 'Carry institutional ID cards and keep your Team Registration ID ready at Counter A.',
  },
  {
    id: 'ann-02',
    title: 'Pitching Sequence Reporting Protocol — 15-Minute Holding Wing Rule',
    category: 'Pitching',
    timestamp: '[Event Day Dispatch · Pre-Pitching]',
    priority: 'Update',
    author: 'Stage Operations Desk',
    body: 'Teams scheduled on Stage Alpha and Stage Beta must report to the Stage Left Holding Wing 15 minutes before their listed sequence slot. Your Assigned Volunteer will escort your team for lapel mic and adapter check.',
    actionNote: 'Review Section 04 (Pitching Slots) for your exact sequence and adjacent teams.',
  },
  {
    id: 'ann-03',
    title: 'Digital Food Coupon QR Activation Notice',
    category: 'Reminder',
    timestamp: '[Event Day Dispatch · Hospitality]',
    priority: 'Notice',
    author: 'Hospitality & Logistics Cell',
    body: 'Meal passes for Morning Refreshments, Finalist Lunch, and Evening High Tea are issued digitally per team member inside Section 03 of this portal. Present your device screen at moderate brightness for rapid scanning.',
  },
  {
    id: 'ann-04',
    title: 'Schedule Integrity & Eight-Hour Finale Pacing',
    category: 'Schedule',
    timestamp: '[Pre-Event Briefing · Editable]',
    priority: 'Notice',
    author: 'Central Coordination Desk',
    body: 'Any real-time adjustments to technical sessions, lunch intermissions, or valedictory timing will be broadcast directly to the top of this Announcements feed and reflected in the Event Timeline.',
  },
];
