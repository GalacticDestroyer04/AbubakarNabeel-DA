/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CaseFileOverlay } from './components/CaseFileOverlay';
import { CinematicBackground } from './components/CinematicBackground';
import { ContactSection } from './components/ContactSection';
import { HeroSection } from './components/HeroSection';
import { InvestigationBoard } from './components/InvestigationBoard';
import { InvestigationReport } from './components/InvestigationReport';
import {
  INITIAL_REPORT_DATA,
  SUBJECT_PROFILE,
} from './data/investigationData';
import {
  BOARD_EVIDENCE_ITEMS,
  CASE_FILE_PROJECTS,
  findProjectById,
} from './data/projects';
import type { ProjectEvidence } from './types/investigation';
import type { RectLike } from './utils/dossierMotion';
import {
  deriveInvestigationProgress,
  registerDiscoveredProject,
} from './utils/investigation';

const VALID_PROJECT_IDS = CASE_FILE_PROJECTS.map((project) => project.id);

export default function App() {
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [originRect, setOriginRect] = useState<RectLike | null>(null);
  const [discoveredProjectIds, setDiscoveredProjectIds] = useState<string[]>([]);
  const [contactLocated, setContactLocated] = useState(false);

  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const folderElementsRef = useRef<Map<string, HTMLElement>>(new Map());
  const selectTimerRef = useRef<number | null>(null);
  const clearHighlightTimerRef = useRef<number | null>(null);

  const handleRegisterFolderRef = useCallback(
    (id: string, el: HTMLElement | null) => {
      if (el) {
        folderElementsRef.current.set(id, el);
      } else {
        folderElementsRef.current.delete(id);
      }
    },
    []
  );

  const getOriginRect = useCallback((projectId: string): RectLike | null => {
    const el = folderElementsRef.current.get(projectId);
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    return {
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
    };
  }, []);

  const clearTimers = useCallback(() => {
    if (selectTimerRef.current !== null) {
      window.clearTimeout(selectTimerRef.current);
      selectTimerRef.current = null;
    }
    if (clearHighlightTimerRef.current !== null) {
      window.clearTimeout(clearHighlightTimerRef.current);
      clearHighlightTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const handleSelectProject = useCallback(
    (project: ProjectEvidence, sourceEl?: HTMLElement | null) => {
      clearTimers();

      const triggerEl =
        sourceEl ??
        folderElementsRef.current.get(project.id) ??
        (document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null);

      lastTriggerRef.current = triggerEl;

      const rect = triggerEl ? triggerEl.getBoundingClientRect() : null;
      const measuredRect: RectLike | null = rect
        ? {
            left: rect.left,
            top: rect.top,
            width: rect.width,
            height: rect.height,
          }
        : null;

      setOriginRect(measuredRect);
      setSelectedFolderId(project.id);
      setDiscoveredProjectIds((prev) =>
        registerDiscoveredProject(prev, project.id, VALID_PROJECT_IDS)
      );

      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const isMobile =
        typeof window !== 'undefined' && window.innerWidth < 640;
      const preOpenDelay = reduced ? 0 : isMobile ? 75 : 135;

      // Brief physical lift & string highlight beat before the dossier unfolds
      if (preOpenDelay === 0) {
        setActiveProjectId(project.id);
      } else {
        selectTimerRef.current = window.setTimeout(() => {
          selectTimerRef.current = null;
          setActiveProjectId(project.id);
        }, preOpenDelay);
      }
    },
    [clearTimers]
  );

  const handleCloseProject = useCallback(() => {
    clearTimers();
    setActiveProjectId(null);

    // Keep the folder & red thread subtly highlighted briefly as the dossier settles back in
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (reduced) {
      setSelectedFolderId(null);
      return;
    }

    clearHighlightTimerRef.current = window.setTimeout(() => {
      setSelectedFolderId(null);
      clearHighlightTimerRef.current = null;
    }, 460);
  }, [clearTimers]);

  const handleViewContactDetails = useCallback(() => {
    setContactLocated(true);
    const contactEl = document.getElementById('contact-section');
    if (!contactEl) return;

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    contactEl.scrollIntoView({
      behavior: reduced ? 'auto' : 'smooth',
      block: 'start',
    });
  }, []);

  const activeProject = findProjectById(activeProjectId);

  const investigationProgress = useMemo(
    () =>
      deriveInvestigationProgress(
        CASE_FILE_PROJECTS,
        discoveredProjectIds,
        contactLocated,
        INITIAL_REPORT_DATA.knownAssociations
      ),
    [discoveredProjectIds, contactLocated]
  );

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-[#08090D] text-[#EFEAE2]">
      {/* Section 2: Cinematic night background layer */}
      <CinematicBackground />

      {/* Centered foreground container leaving atmospheric margins around every element */}
      <main className="relative z-10 mx-auto w-full max-w-[1160px] px-5 sm:px-8 md:px-12">
        {/* Section 1: Subject Introduction */}
        <HeroSection
          name={SUBJECT_PROFILE.fullName}
          portraitSrc={SUBJECT_PROFILE.portraitSrc}
          portraitAlt={SUBJECT_PROFILE.portraitAlt}
          statement={SUBJECT_PROFILE.statement}
        />

        {/* Section 3: Investigation Board */}
        <InvestigationBoard
          bannerText={SUBJECT_PROFILE.boardBanner}
          centralRole={SUBJECT_PROFILE.centralRole}
          projects={BOARD_EVIDENCE_ITEMS}
          selectedProjectId={selectedFolderId}
          onRegisterFolderRef={handleRegisterFolderRef}
          onSelectProject={handleSelectProject}
        />

        {/* Section 4: Dynamic Investigation Report */}
        <InvestigationReport
          progress={investigationProgress}
          onViewContactDetails={handleViewContactDetails}
        />

        {/* Section 5: Contact (unchanged internal markup & links) */}
        <div id="contact-section">
          <ContactSection />
        </div>
      </main>

      {/* Interactive Physical Case-File Dossier Overlay */}
      <CaseFileOverlay
        project={activeProject}
        originRect={originRect}
        getOriginRect={getOriginRect}
        onClose={handleCloseProject}
        returnFocusRef={lastTriggerRef}
      />
    </div>
  );
}
