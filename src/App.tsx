/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  GalleryCorridor,
  type CorridorItem,
} from './components/ui/gallery-corridor';
import { SpiderCursor } from './components/ui/spider-cursor';
import { IntroVideoPlayer } from './components/IntroVideoPlayer';
import { TunnelEntranceGate } from './components/TunnelEntranceGate';
import {
  BackgroundAudio,
  type BackgroundAudioHandle,
} from './components/BackgroundAudio';
import { SectionOverlay } from './components/SectionOverlay';
import { ParticipantDetailsSection } from './components/sections/ParticipantDetailsSection';
import { EventTimelineSection } from './components/sections/EventTimelineSection';
import { FoodCouponsSection } from './components/sections/FoodCouponsSection';
import { PitchingSlotsSection } from './components/sections/PitchingSlotsSection';
import { JudgesPanelSection } from './components/sections/JudgesPanelSection';
import { HelpDeskSection } from './components/sections/HelpDeskSection';
import { AssignedVolunteersSection } from './components/sections/AssignedVolunteersSection';
import {
  buildCouponsForTeam,
  buildPitchingQueueForTeam,
  CORRIDOR_SECTIONS,
  DEFAULT_EVENT_CONFIG,
  DEFAULT_TIMELINE,
  HELP_DESK_CONTACTS,
  HELP_DESK_FAQS,
  JUDGES_PANEL,
  SAMPLE_TEAMS,
  VOLUNTEERS_BY_ID,
} from './data/portalData';
import type {
  EventMetaConfig,
  LiaisonRequestLog,
  ParticipantTeam,
  SectionId,
} from './types/portal';

const STORAGE_KEY = 'ignite_2_portal_state_v1';

// Exact 11-color Doomsday palette solid square card themes:
// #050606, #152416, #1D761C, #585855, #DBD8CC, #78461B, #B07D37, #71826A, #38A88E, #07C894, #41D54B
const TUNNEL_BOX_THEMES: Record<
  SectionId,
  { accent: string; bgPrimary: string; bgSecondary: string; text: string }
> = {
  'participant-details': {
    bgPrimary: '#1D761C',
    bgSecondary: '#152416',
    accent: '#41D54B',
    text: '#DBD8CC',
  },
  'event-timeline': {
    bgPrimary: '#38A88E',
    bgSecondary: '#152416',
    accent: '#DBD8CC',
    text: '#050606',
  },
  'food-coupons': {
    bgPrimary: '#78461B',
    bgSecondary: '#B07D37',
    accent: '#DBD8CC',
    text: '#DBD8CC',
  },
  'pitching-slots': {
    bgPrimary: '#07C894',
    bgSecondary: '#1D761C',
    accent: '#DBD8CC',
    text: '#050606',
  },
  'judges-panel': {
    bgPrimary: '#585855',
    bgSecondary: '#71826A',
    accent: '#41D54B',
    text: '#DBD8CC',
  },
  'help-desk': {
    bgPrimary: '#B07D37',
    bgSecondary: '#78461B',
    accent: '#050606',
    text: '#050606',
  },
  'assigned-volunteers': {
    bgPrimary: '#152416',
    bgSecondary: '#1D761C',
    accent: '#07C894',
    text: '#DBD8CC',
  },
  announcements: {
    bgPrimary: '#1D761C',
    bgSecondary: '#152416',
    accent: '#41D54B',
    text: '#DBD8CC',
  },
};

interface PersistedPortalState {
  activeProfileKey: string;
  teams: ParticipantTeam[];
  eventConfig: EventMetaConfig;
  redeemedCoupons: Record<string, string>;
  liaisonLogs: LiaisonRequestLog[];
}

function loadInitialState(): PersistedPortalState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedPortalState>;
      return {
        activeProfileKey: parsed.activeProfileKey ?? SAMPLE_TEAMS[0].profileKey,
        teams: parsed.teams?.length ? parsed.teams : SAMPLE_TEAMS,
        eventConfig: parsed.eventConfig ?? DEFAULT_EVENT_CONFIG,
        redeemedCoupons: parsed.redeemedCoupons ?? {},
        liaisonLogs: parsed.liaisonLogs ?? [],
      };
    }
  } catch {
    // Fall back gracefully if storage is unavailable
  }

  return {
    activeProfileKey: SAMPLE_TEAMS[0].profileKey,
    teams: SAMPLE_TEAMS,
    eventConfig: DEFAULT_EVENT_CONFIG,
    redeemedCoupons: {},
    liaisonLogs: [],
  };
}

export default function App() {
  const [portalState, setPortalState] = useState<PersistedPortalState>(loadInitialState);
  const [showIntro, setShowIntro] = useState<boolean>(true);
  const [introReplayMode, setIntroReplayMode] = useState<boolean>(false);
  const [entered, setEntered] = useState<boolean>(false);
  const [exploringIndex, setExploringIndex] = useState<number | null>(null);
  const audioControllerRef = useRef<BackgroundAudioHandle | null>(null);

  const handleReplayIntro = () => {
    setIntroReplayMode(true);
    setShowIntro(true);
  };

  const handleIntroComplete = () => {
    setShowIntro(false);
    audioControllerRef.current?.playFromGesture();
  };

  const handleEnterTunnel = () => {
    setEntered(true);
    audioControllerRef.current?.playFromGesture();
  };

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(portalState));
    } catch {
      // Ignore storage quota errors in restricted frames
    }
  }, [portalState]);

  const activeTeam: ParticipantTeam | null = useMemo(() => {
    if (portalState.activeProfileKey === 'empty-demo') return null;
    return (
      portalState.teams.find((t) => t.profileKey === portalState.activeProfileKey) ??
      portalState.teams[0] ??
      null
    );
  }, [portalState.activeProfileKey, portalState.teams]);

  const coupons = useMemo(() => {
    if (!activeTeam) return [];
    return buildCouponsForTeam(activeTeam).map((coupon) => {
      const redeemedAt = portalState.redeemedCoupons[coupon.id];
      return redeemedAt
        ? { ...coupon, status: 'Redeemed' as const, redeemedAt }
        : coupon;
    });
  }, [activeTeam, portalState.redeemedCoupons]);

  const pitchingSlots = useMemo(() => {
    if (!activeTeam) return [];
    return buildPitchingQueueForTeam(activeTeam);
  }, [activeTeam]);

  const assignedVolunteer = useMemo(() => {
    if (!activeTeam) return null;
    return VOLUNTEERS_BY_ID[activeTeam.assignedVolunteerId] ?? null;
  }, [activeTeam]);

  const tunnelItems: CorridorItem[] = useMemo(
    () =>
      CORRIDOR_SECTIONS.map((sec) => {
        const theme = TUNNEL_BOX_THEMES[sec.id];
        return {
          id: sec.id,
          title: sec.title,
          color: theme.accent,
          bgPrimary: theme.bgPrimary,
          bgSecondary: theme.bgSecondary,
          textColor: theme.text,
        };
      }),
    []
  );

  const openSectionId: SectionId | null =
    exploringIndex !== null ? CORRIDOR_SECTIONS[exploringIndex]?.id ?? null : null;
  const activeSectionMeta =
    exploringIndex !== null ? CORRIDOR_SECTIONS[exploringIndex] ?? null : null;

  const handleOpenSectionById = (sectionId: SectionId) => {
    const idx = CORRIDOR_SECTIONS.findIndex((s) => s.id === sectionId);
    if (idx >= 0) {
      setExploringIndex(idx);
    }
  };

  const handleCloseDetails = () => {
    setExploringIndex(null);
  };

  const handleToggleCouponRedeem = (couponId: string) => {
    setPortalState((prev) => {
      const next = { ...prev.redeemedCoupons };
      if (next[couponId]) {
        delete next[couponId];
      } else {
        const now = new Date();
        next[couponId] = now.toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        });
      }
      return { ...prev, redeemedCoupons: next };
    });
  };

  const handleResetCoupons = () => {
    setPortalState((prev) => ({ ...prev, redeemedCoupons: {} }));
  };

  const handleLogLiaisonRequest = (topic: string, note: string) => {
    const entry: LiaisonRequestLog = {
      id: `req-${Date.now()}`,
      topic,
      note,
      createdAt: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    setPortalState((prev) => ({
      ...prev,
      liaisonLogs: [entry, ...prev.liaisonLogs],
    }));
  };

  return (
    <SpiderCursor className="relative h-dvh w-screen overflow-hidden bg-[#050606] text-[#DBD8CC]">
      {/* FULL-PAGE DOOMSDAY PALETTE HYPERSPACE VORTEX ENDLESS TUNNEL + CUTE AVENGERS */}
      <GalleryCorridor
        className="h-full w-full"
        items={tunnelItems}
        entered={entered}
        onExploreSection={(idx) => setExploringIndex(idx)}
        isExploring={exploringIndex !== null}
        onReplayIntro={handleReplayIntro}
        disableKeyboard={showIntro}
      />

      {/* CLOSED TUNNEL FRONT COVER: Smoothly glides off like paper when user clicks YES */}
      <TunnelEntranceGate
        isOpen={entered}
        isReady={!showIntro}
        onEnter={handleEnterTunnel}
        onReplayIntro={handleReplayIntro}
      />

      {/* INTRO VIDEO AT THE BEGINNING OF THE WEBSITE (With Skip Intro & Cinematic Doomsday Handoff) */}
      <IntroVideoPlayer
        isVisible={showIntro}
        preferUnmuted={introReplayMode}
        onComplete={handleIntroComplete}
      />

      {/* LOOPING WEBSITE THEME AUDIO + PERSISTENT AUDIO ON/OFF CONTROL */}
      <BackgroundAudio ref={audioControllerRef} isSuspended={showIntro} />

      {/* SECTION DETAILS OVERLAY: Opens after clicking EXPLORE on any auto-presented poster */}
      <SectionOverlay
        activeSection={activeSectionMeta}
        allSections={CORRIDOR_SECTIONS}
        onClose={handleCloseDetails}
        onNavigateSection={handleOpenSectionById}
      >
        {openSectionId === 'participant-details' && (
          <ParticipantDetailsSection team={activeTeam} />
        )}
        {openSectionId === 'event-timeline' && (
          <EventTimelineSection
            events={DEFAULT_TIMELINE}
            eventConfig={portalState.eventConfig}
          />
        )}
        {openSectionId === 'food-coupons' && (
          <FoodCouponsSection
            team={activeTeam}
            coupons={coupons}
            onToggleRedeem={handleToggleCouponRedeem}
            onResetCoupons={handleResetCoupons}
          />
        )}
        {openSectionId === 'pitching-slots' && (
          <PitchingSlotsSection
            team={activeTeam}
            slots={pitchingSlots}
            totalTeams={portalState.eventConfig.totalFinalistTeams}
          />
        )}
        {openSectionId === 'judges-panel' && (
          <JudgesPanelSection judges={JUDGES_PANEL} />
        )}
        {openSectionId === 'help-desk' && (
          <HelpDeskSection
            contacts={HELP_DESK_CONTACTS}
            faqs={HELP_DESK_FAQS}
          />
        )}
        {openSectionId === 'assigned-volunteers' && (
          <AssignedVolunteersSection
            team={activeTeam}
            volunteer={assignedVolunteer}
            requestLogs={portalState.liaisonLogs}
            onLogRequest={handleLogLiaisonRequest}
          />
        )}
      </SectionOverlay>
    </SpiderCursor>
  );
}
