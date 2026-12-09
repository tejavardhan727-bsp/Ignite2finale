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

// Exact 7-section sequence with assigned Avengers artwork
export const CORRIDOR_SECTIONS: CorridorSectionMeta[] = [
  {
    id: 'participant-details',
    index: '01',
    title: 'Team Details',
    shortTitle: 'Team Details',
    category: 'Identity & Dossier',
    summary: 'Finalist credentials, team roster, leader dossier, and project abstract.',
    image: '/assets/aistudio/image_f91ba832.png',
    accentCue: 'Team Dossier',
  },
  {
    id: 'event-timeline',
    index: '02',
    title: 'Event Timeline',
    shortTitle: 'Timeline',
    category: '8-Hour Master Runsheet',
    summary: 'Complete chronological itinerary from registration through grand finale.',
    image: '/assets/aistudio/image_e9b0fac3.png',
    accentCue: '8-Hour Schedule',
  },
  {
    id: 'assigned-volunteers',
    index: '03',
    title: 'Assigned Volunteer',
    shortTitle: 'Volunteer',
    category: 'Dedicated Team Liaison',
    summary: 'Your dedicated finalist coordinator, station desk, and direct contact protocol.',
    image: '/assets/aistudio/image_22c7354b.png',
    accentCue: 'Team Liaison',
  },
  {
    id: 'food-coupons',
    index: '04',
    title: 'Food Coupons',
    shortTitle: 'Food',
    category: 'Digital Hospitality Passes',
    summary: 'Individual QR-verified meal passes for every registered finalist member.',
    image: '/assets/cutouts/thor_upright.png',
    accentCue: 'QR Passes',
  },
  {
    id: 'judges-panel',
    index: '05',
    title: 'Judges Panel',
    shortTitle: 'Judges',
    category: 'Evaluation Jury',
    summary: 'Distinguished evaluation panel seats, domains, and institutional credentials.',
    image: '/assets/aistudio/image_d2d99cda.png',
    accentCue: 'Jury Directory',
  },
  {
    id: 'pitching-slots',
    index: '06',
    title: 'Pitching Details',
    shortTitle: 'Pitching',
    category: 'Stage Sequence & Queue',
    summary: 'Assigned stage time, reporting window, duration breakdown, and live queue.',
    image: '/assets/aistudio/image_6e0d9c9d.png',
    accentCue: 'Stage Queue',
  },
  {
    id: 'help-desk',
    index: '07',
    title: 'Help Desk',
    shortTitle: 'Help Desk',
    category: 'Operations & Support',
    summary: 'Coordination desks, AV technical support, venue wayfinding, and FAQs.',
    image: '/assets/cutouts/avengers_upright.png',
    accentCue: 'Venue Support',
  },
];

export interface OrganiserPartner {
  id: string;
  name: string;
  subtitle: string;
  logoSrc: string;
  accentHex: string;
  wall: 'left' | 'right' | 'top' | 'bottom';
  panelAspect: number; // width / height natural proportion (not forced 1:1 square)
  slotOffset: number;
}

export const ORGANISER_PARTNERS: OrganiserPartner[] = [
  {
    id: 'pesnext',
    name: 'PESNEXT',
    subtitle: 'Innovation & Incubation Centre',
    logoSrc: '/assets/cutouts/org_pesnext_clean.png',
    accentHex: '#41D54B',
    wall: 'top',
    panelAspect: 2.35,
    slotOffset: -0.42,
  },
  {
    id: 'inunity',
    name: 'inunity',
    subtitle: 'Innovation for Community',
    logoSrc: '/assets/cutouts/org_inunity_clean.png',
    accentHex: '#07C894',
    wall: 'left',
    panelAspect: 2.45,
    slotOffset: 0.72,
  },
  {
    id: 'iic-pesce',
    name: 'IIC-PESCE',
    subtitle: "Institution's Innovation Council",
    logoSrc: '/assets/cutouts/org_iic_pesce_clean.png',
    accentHex: '#B07D37',
    wall: 'right',
    panelAspect: 1.48,
    slotOffset: 2.25,
  },
  {
    id: 'nain',
    name: 'NAIN · Startup Karnataka',
    subtitle: 'New Age Incubation Network',
    logoSrc: '/assets/cutouts/org_nain_clean.png',
    accentHex: '#F4D35E',
    wall: 'bottom',
    panelAspect: 1.62,
    slotOffset: 3.72,
  },
  {
    id: 'iiitb',
    name: 'IIIT Bangalore',
    subtitle: 'International Institute of Information Technology',
    logoSrc: '/assets/cutouts/org_iiitb_clean.png',
    accentHex: '#38A88E',
    wall: 'top',
    panelAspect: 2.15,
    slotOffset: 5.28,
  },
];

// Official IGNITE 2.0 event metadata from Participant Agenda PDF
export const DEFAULT_EVENT_CONFIG: EventMetaConfig = {
  eventName: 'IGNITE 2.0',
  subtitle: 'THE FINALIST EXPERIENCE',
  tagline: 'One Competition. Eight Hours. Endless Possibilities.',
  eventDateISO: '2026-12-14T09:00:00+05:30',
  eventDateDisplay: '14 December 2026 · 8:00 AM – 6:30 PM',
  venueDisplay: 'AICTE IDEA Lab, PESCE, Mandya',
  institutionName: 'P.E.S. College of Engineering, Mandya',
  departmentName: 'PESNEXT Innovation & Incubation Centre · IIC-PESCE',
  organizerEmail: 'pesnext@pesce.ac.in',
  organizerPhone: '+91 8232 220 043',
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

// Exact 16-session chronological agenda from IGNITE 2.0 Participant Agenda PDF
export const DEFAULT_TIMELINE: TimelineEvent[] = [
  {
    id: 'tl-01',
    phaseNumber: '01',
    timeLabel: '8:00 – 9:00 AM',
    relativeWindow: 'STAGE 01',
    duration: '60 min',
    title: 'Registration and check-in',
    category: 'Registration',
    venue: 'AICTE IDEA Lab, PESCE, Mandya',
    description:
      'Finalist team check-in, college ID verification, kit collection, and workstation setup inside the AICTE IDEA Lab before the 9:00 AM inauguration.',
    highlights: [
      'Carry your college ID card for mandatory check-in',
      'Arrive early with your working prototype ready',
    ],
  },
  {
    id: 'tl-02',
    phaseNumber: '02',
    timeLabel: '9:00 – 10:00 AM',
    relativeWindow: 'STAGE 02',
    duration: '60 min',
    title: 'Inauguration',
    category: 'Ceremony',
    venue: 'PESCE Auditorium & AICTE IDEA Lab',
    description:
      'Official IGNITE 2.0 inauguration ceremony with PESCE leadership, partner representatives, evaluation rubric briefing, and the 8-hour finale kick-off.',
    highlights: [
      'Official launch of the 8-hour Doomsday sprint clock',
      'Jury & mentor introductions',
    ],
  },
  {
    id: 'tl-03',
    phaseNumber: '03',
    timeLabel: '10:00 – 11:30 AM',
    relativeWindow: 'STAGE 03',
    duration: '90 min',
    title: 'Mentoring Round 1',
    category: 'Competition',
    venue: 'AICTE IDEA Lab — Finalist Bays',
    description:
      'First structured mentoring checkpoint where industry and academic mentors inspect your working prototype and share actionable technical feedback.',
    highlights: [
      'Demonstrate live prototype architecture & validation',
      'Refine problem-solution alignment ahead of pitching',
    ],
  },
  {
    id: 'tl-04',
    phaseNumber: '04',
    timeLabel: '10:30 AM',
    relativeWindow: 'STAGE 04',
    duration: 'Refreshments',
    title: 'Snacks',
    category: 'Break',
    venue: 'Hospitality Counter — IDEA Lab Foyer',
    description:
      'Morning refreshments served during the mentoring block to keep teams energized without interrupting prototyping momentum.',
    highlights: ['Present your digital Food Coupon pass'],
  },
  {
    id: 'tl-05',
    phaseNumber: '05',
    timeLabel: '11:30 – 11:45 AM',
    relativeWindow: 'STAGE 05',
    duration: '15 min',
    title: 'Surprise activity',
    category: 'Ceremony',
    venue: 'AICTE IDEA Lab Arena',
    description:
      'A high-energy surprise engagement session designed by the IGNITE 2.0 organizing crew to recharge finalist teams mid-morning.',
    highlights: ['Interactive arena challenge with spot engagement'],
  },
  {
    id: 'tl-06',
    phaseNumber: '06',
    timeLabel: '11:45 AM – 12:00 PM',
    relativeWindow: 'STAGE 06',
    duration: '15 min',
    title: 'Build time: work on your project',
    category: 'Technical',
    venue: 'AICTE IDEA Lab — Team Workstations',
    description:
      'Focused sprint interval to incorporate Mentoring Round 1 feedback directly into your hardware or software prototype.',
    highlights: ['Prioritize core demo stability and edge-case fixes'],
  },
  {
    id: 'tl-07',
    phaseNumber: '07',
    timeLabel: '12:00 – 12:30 PM',
    relativeWindow: 'STAGE 07',
    duration: '30 min',
    title: 'Presentation Briefing',
    category: 'Technical',
    venue: 'AICTE IDEA Lab Main Floor',
    description:
      'Official briefing on final evaluation pitching structure, timing signals, AV display connectivity, and slide deck submission guidelines.',
    highlights: [
      'Review stage pitching protocol & Q&A format',
      'Confirm HDMI / USB-C display compatibility',
    ],
  },
  {
    id: 'tl-08',
    phaseNumber: '08',
    timeLabel: '12:30 – 12:45 PM',
    relativeWindow: 'STAGE 08',
    duration: '15 min',
    title: 'Build time: work on your project',
    category: 'Technical',
    venue: 'AICTE IDEA Lab — Team Workstations',
    description:
      'Pre-lunch engineering wrap-up to checkpoint code, hardware connections, and presentation slides before heading to lunch.',
    highlights: ['Save prototype state & backup pitch deck'],
  },
  {
    id: 'tl-09',
    phaseNumber: '09',
    timeLabel: '12:45 – 1:30 PM',
    relativeWindow: 'STAGE 09',
    duration: '45 min',
    title: 'Lunch break',
    category: 'Break',
    venue: 'PESCE Hospitality Dining Hall',
    description:
      'Structured finalist lunch break with digital QR food coupon scanning at the hospitality counter.',
    highlights: [
      'Scan individual QR meal passes from Food Coupons',
      'Return promptly by 1:30 PM for afternoon build sprint',
    ],
  },
  {
    id: 'tl-10',
    phaseNumber: '10',
    timeLabel: '1:30 – 1:45 PM',
    relativeWindow: 'STAGE 10',
    duration: '15 min',
    title: 'Build time: work on your project',
    category: 'Technical',
    venue: 'AICTE IDEA Lab — Team Workstations',
    description:
      'Post-lunch technical sprint to power up systems, verify live telemetry/APIs, and rehearse demonstration workflows.',
    highlights: ['Test end-to-end prototype flow under live conditions'],
  },
  {
    id: 'tl-11',
    phaseNumber: '11',
    timeLabel: '1:45 – 2:15 PM',
    relativeWindow: 'STAGE 11',
    duration: '30 min',
    title: 'Surprise activity',
    category: 'Ceremony',
    venue: 'AICTE IDEA Lab Arena',
    description:
      'Second surprise Doomsday arena session bringing all finalist cohorts together ahead of the decisive afternoon mentoring and evaluation rounds.',
    highlights: ['Team morale boost & community showcase'],
  },
  {
    id: 'tl-12',
    phaseNumber: '12',
    timeLabel: '2:15 – 2:30 PM',
    relativeWindow: 'STAGE 12',
    duration: '15 min',
    title: 'Build time: work on your project',
    category: 'Technical',
    venue: 'AICTE IDEA Lab — Team Workstations',
    description:
      'Rapid polish window to ready prototypes and pitch decks for Mentoring Round 2 review.',
    highlights: ['Final dry-run of pitch narrative & demo'],
  },
  {
    id: 'tl-13',
    phaseNumber: '13',
    timeLabel: '2:30 – 3:30 PM',
    relativeWindow: 'STAGE 13',
    duration: '60 min',
    title: 'Mentoring Round 2',
    category: 'Competition',
    venue: 'AICTE IDEA Lab — Finalist Bays',
    description:
      'Pre-evaluation checkpoint with mentors to lock down demonstration readiness, stress-test Q&A answers, and polish final pitch delivery.',
    highlights: [
      'Confirm working prototype readiness for jury review',
      'Tighten value proposition & technical defense',
    ],
  },
  {
    id: 'tl-14',
    phaseNumber: '14',
    timeLabel: '3:30 PM',
    relativeWindow: 'STAGE 14',
    duration: 'Refreshments',
    title: 'Snacks',
    category: 'Break',
    venue: 'Hospitality Counter — IDEA Lab Foyer',
    description:
      'Afternoon snacks & high-tea service as teams transition into the Final Evaluation pitching sequence.',
    highlights: ['Evening refreshment QR coupon active'],
  },
  {
    id: 'tl-15',
    phaseNumber: '15',
    timeLabel: '3:30 – 5:30 PM',
    relativeWindow: 'STAGE 15',
    duration: '120 min',
    title: 'Final evaluation',
    category: 'Competition',
    venue: 'AICTE IDEA Lab & Evaluation Stages',
    description:
      'Decisive jury evaluation and final stage pitching across all finalist teams before the IGNITE 2.0 Judges Panel.',
    highlights: [
      'Live working prototype demo & formal jury Q&A',
      'Report to your assigned pitching slot 15 minutes early',
    ],
  },
  {
    id: 'tl-16',
    phaseNumber: '16',
    timeLabel: '5:45 – 6:30 PM',
    relativeWindow: 'STAGE 16',
    duration: '45 min',
    title: 'Valedictory and prize distribution',
    category: 'Finale',
    venue: 'Main Auditorium, PESCE, Mandya',
    description:
      'Grand finale valedictory ceremony celebrating the IGNITE 2.0 winners, special recognitions, certificate distribution, and closing address.',
    highlights: [
      'Official announcement of IGNITE 2.0 champions',
      'Trophy, prize, and finalist certificate presentation',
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
    title: 'Mandatory Check-In & College ID Verification (8:00 – 9:00 AM)',
    category: 'Instructions',
    timestamp: '14 DEC 2026 · 08:00 AM',
    priority: 'Pinned',
    author: 'IGNITE 2.0 Organizing Committee',
    body: 'All finalist teams must check in at AICTE IDEA Lab, PESCE, Mandya between 8:00 AM and 9:00 AM. Carry your valid college ID card to receive team kits and workstation access.',
    actionNote: 'Registration closes promptly at 9:00 AM ahead of the Inauguration.',
  },
  {
    id: 'ann-02',
    title: 'Arrive With a Working Prototype Ready for Mentoring Round 1',
    category: 'Instructions',
    timestamp: '14 DEC 2026 · PRE-EVENT',
    priority: 'Pinned',
    author: 'PESNEXT Technical Committee',
    body: 'Finalist teams are required to arrive with a functional working prototype. Mentoring Round 1 begins immediately after Inauguration at 10:00 AM inside the AICTE IDEA Lab.',
    actionNote: 'Bring necessary chargers, adapters, and backup presentation decks.',
  },
  {
    id: 'ann-03',
    title: 'Final Evaluation & Valedictory Schedule Confirmed',
    category: 'Pitching',
    timestamp: '14 DEC 2026 · 03:30 PM',
    priority: 'Update',
    author: 'Stage Operations Desk',
    body: 'Final Evaluation runs from 3:30 PM to 5:30 PM following Mentoring Round 2 and afternoon snacks, concluding with the Valedictory and Prize Distribution from 5:45 PM to 6:30 PM.',
    actionNote: 'Check the Event Timeline & Pitching Details sections for full slot pacing.',
  },
  {
    id: 'ann-04',
    title: 'Digital Food Coupons Active for Snacks & Lunch',
    category: 'Reminder',
    timestamp: '14 DEC 2026 · HOSPITALITY',
    priority: 'Notice',
    author: 'Hospitality & Logistics Cell',
    body: 'Individual digital passes cover 10:30 AM Morning Snacks, 12:45 PM Lunch Break, and 3:30 PM Afternoon Snacks. Present your QR pass inside the Food Coupons section.',
  },
];
