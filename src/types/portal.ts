export type SectionId =
  | 'participant-details'
  | 'event-timeline'
  | 'food-coupons'
  | 'pitching-slots'
  | 'judges-panel'
  | 'help-desk'
  | 'assigned-volunteers'
  | 'announcements';

export interface CorridorSectionMeta {
  id: SectionId;
  index: string;
  title: string;
  shortTitle: string;
  category: string;
  summary: string;
  image?: string;
  accentCue: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  department: string;
  email: string;
  phone: string;
  isLeader?: boolean;
}

export interface ParticipantTeam {
  profileKey: string;
  profileLabel: string;
  teamId: string;
  registrationId: string;
  teamName: string;
  college: string;
  department: string;
  track: string;
  registrationStatus: 'Confirmed Finalist' | 'Verification Pending' | 'Check-In Required';
  projectTitle: string;
  projectAbstract: string;
  members: TeamMember[];
  assignedPitchSlotId: string;
  assignedVolunteerId: string;
}

export interface TimelineEvent {
  id: string;
  phaseNumber: string;
  timeLabel: string;
  relativeWindow: string;
  duration: string;
  title: string;
  category: 'Registration' | 'Ceremony' | 'Technical' | 'Competition' | 'Break' | 'Finale';
  venue: string;
  description: string;
  highlights: string[];
}

export type MealCategory = 'Morning Refreshments' | 'Finalist Lunch' | 'Evening High Tea';

export interface FoodCoupon {
  id: string;
  couponCode: string;
  participantId: string;
  participantName: string;
  teamId: string;
  teamName: string;
  mealCategory: MealCategory;
  availabilityWindow: string;
  counterLocation: string;
  dietaryNote: string;
  status: 'Available' | 'Redeemed';
  redeemedAt?: string;
}

export interface PitchingSlot {
  id: string;
  sequenceNumber: number;
  slotCode: string;
  teamLabel: string;
  teamId: string;
  reportingTime: string;
  presentationDuration: string;
  qaDuration: string;
  venue: string;
  stageWing: string;
  status: 'Previous' | 'Assigned' | 'Upcoming' | 'Scheduled';
}

export interface JudgeProfile {
  id: string;
  seatCode: string;
  name: string;
  designation: string;
  organization: string;
  experience: string;
  domain: string;
  biography: string;
  evaluationFocus: string[];
}

export interface HelpDeskContact {
  id: string;
  category: 'Event Coordination' | 'Technical Assistance' | 'Registration Assistance' | 'Food & Accommodation' | 'Emergency Assistance';
  deskTitle: string;
  contactLabel: string;
  phone: string;
  email: string;
  location: string;
  availability: string;
  priority?: boolean;
}

export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

export interface VolunteerProfile {
  id: string;
  volunteerId: string;
  name: string;
  assignedTeamId: string;
  assignedTeamName: string;
  supportCategory: string;
  responsibilities: string[];
  contactPhone: string;
  contactEmail: string;
  stationLocation: string;
  radioChannel: string;
  contactInstructions: string[];
}

export interface AnnouncementItem {
  id: string;
  title: string;
  category: 'Schedule' | 'Pitching' | 'Instructions' | 'Reminder';
  timestamp: string;
  priority: 'Pinned' | 'Update' | 'Notice';
  author: string;
  body: string;
  actionNote?: string;
}

export interface EventMetaConfig {
  eventName: string;
  subtitle: string;
  tagline: string;
  eventDateISO: string;
  eventDateDisplay: string;
  venueDisplay: string;
  institutionName: string;
  departmentName: string;
  organizerEmail: string;
  organizerPhone: string;
  totalFinalistTeams: number;
}

export interface LiaisonRequestLog {
  id: string;
  topic: string;
  note: string;
  createdAt: string;
}
