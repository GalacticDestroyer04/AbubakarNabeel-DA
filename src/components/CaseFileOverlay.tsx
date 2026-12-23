import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { ExternalLink, Image as ImageIcon, X } from 'lucide-react';
import type { CaseFileProject } from '../types/investigation';
import {
  computeDossierOriginTransform,
  formatDossierTransform,
  type DossierOriginTransform,
  type RectLike,
} from '../utils/dossierMotion';

export interface CaseFileOverlayProps {
  project: CaseFileProject | null;
  originRect?: RectLike | null;
  getOriginRect?: (projectId: string) => RectLike | null;
  onClose: () => void;
  /** Optional ref to the folder button that opened the overlay, for focus restoration */
  returnFocusRef?: { current: HTMLElement | null };
}

type MotionPhase = 'closed' | 'entering' | 'open' | 'closing';

const EXIT_DURATION_DESKTOP_MS = 400;
const EXIT_DURATION_MOBILE_MS = 280;

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function CaseFileOverlay({
  project,
  originRect = null,
  getOriginRect,
  onClose,
  returnFocusRef,
}: CaseFileOverlayProps) {
  const [renderedProject, setRenderedProject] =
    useState<CaseFileProject | null>(project);
  const [phase, setPhase] = useState<MotionPhase>('closed');
  const [originTransform, setOriginTransform] =
    useState<DossierOriginTransform | null>(null);

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const previousActiveElementRef = useRef<HTMLElement | null>(null);
  const renderedProjectRef = useRef<CaseFileProject | null>(renderedProject);
  const exitTimerRef = useRef<number | null>(null);
  const openRaf1Ref = useRef<number | null>(null);
  const openRaf2Ref = useRef<number | null>(null);
  const activeOriginRef = useRef<RectLike | null>(originRect);
  renderedProjectRef.current = renderedProject;

  const clearScheduled = () => {
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
    if (openRaf1Ref.current !== null) {
      window.cancelAnimationFrame(openRaf1Ref.current);
      openRaf1Ref.current = null;
    }
    if (openRaf2Ref.current !== null) {
      window.cancelAnimationFrame(openRaf2Ref.current);
      openRaf2Ref.current = null;
    }
  };

  // Measure transform origin relative to viewport and drive entering -> open -> closing
  useLayoutEffect(() => {
    clearScheduled();

    const currentRendered = renderedProjectRef.current;

    if (project) {
      const reduced = prefersReducedMotion();
      if (!currentRendered || currentRendered.id !== project.id) {
        previousActiveElementRef.current =
          returnFocusRef?.current ??
          (document.activeElement instanceof HTMLElement
            ? document.activeElement
            : null);
      }

      const rect = getOriginRect?.(project.id) ?? originRect ?? null;
      activeOriginRef.current = rect;

      const targetW = Math.min(792, window.innerWidth - 32);
      const targetH = Math.min(Math.round(window.innerHeight * 0.88), 780);
      const nextOrigin = computeDossierOriginTransform(
        rect,
        window.innerWidth,
        window.innerHeight,
        targetW,
        targetH,
        project.rotationDeg
      );

      setOriginTransform(nextOrigin);
      setRenderedProject(project);
      renderedProjectRef.current = project;

      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop = 0;
      }

      if (reduced) {
        setPhase('open');
        return;
      }

      // Paint starting keyframe over the clicked folder before expanding to center
      setPhase('entering');
      openRaf1Ref.current = window.requestAnimationFrame(() => {
        openRaf2Ref.current = window.requestAnimationFrame(() => {
          setPhase('open');
        });
      });

      return clearScheduled;
    }

    if (currentRendered) {
      const reduced = prefersReducedMotion();
      const liveRect =
        getOriginRect?.(currentRendered.id) ?? activeOriginRef.current ?? null;
      const targetW = Math.min(792, window.innerWidth - 32);
      const targetH = Math.min(Math.round(window.innerHeight * 0.88), 780);
      const closingOrigin = computeDossierOriginTransform(
        liveRect,
        window.innerWidth,
        window.innerHeight,
        targetW,
        targetH,
        currentRendered.rotationDeg
      );

      setOriginTransform(closingOrigin);
      setPhase('closing');

      const delay = reduced
        ? 0
        : closingOrigin.isMobile
          ? EXIT_DURATION_MOBILE_MS
          : EXIT_DURATION_DESKTOP_MS;

      exitTimerRef.current = window.setTimeout(() => {
        setRenderedProject(null);
        renderedProjectRef.current = null;
        setPhase('closed');
        exitTimerRef.current = null;

        const target = returnFocusRef?.current ?? previousActiveElementRef.current;
        if (target && target.isConnected) {
          target.focus({ preventScroll: true });
        }
        previousActiveElementRef.current = null;
      }, delay);
    }

    return clearScheduled;
  }, [project, originRect, getOriginRect, returnFocusRef]);

  // Focus dialog surface once open for immediate screen-reader & keyboard context
  useEffect(() => {
    if (!project || phase !== 'open') return;
    const focusTimer = window.setTimeout(() => {
      dialogRef.current?.focus({ preventScroll: true });
    }, 40);
    return () => window.clearTimeout(focusTimer);
  }, [project, phase]);

  // Escape key handler and scroll lock that preserves visitor scroll position
  useEffect(() => {
    if (!renderedProject) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    const previousPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;

    document.body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPaddingRight;
    };
  }, [renderedProject, onClose]);

  if (!renderedProject || phase === 'closed') return null;

  const isOpen = phase === 'open';
  const hasLinks = Boolean(renderedProject.githubUrl || renderedProject.liveUrl);
  const hasImages = renderedProject.images.length > 0;
  const plannedVisuals = renderedProject.plannedVisuals ?? [];
  const hasVisualSection = hasImages || plannedVisuals.length > 0;
  const numericRef =
    renderedProject.evidenceNumber.replace(/[^0-9]/g, '') || '00';

  const stageStyle: CSSProperties = {
    transform: isOpen
      ? formatDossierTransform(null)
      : formatDossierTransform(originTransform),
    opacity: isOpen ? 1 : 0,
  };

  return (
    <div
      className={`dossier-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-8 ${
        isOpen ? 'is-open' : ''
      }`}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      data-testid="case-file-backdrop"
      data-motion-phase={phase}
    >
      {/* Perspective wrapper for realistic 3D folder-to-dossier expansion */}
      <div className="dossier-perspective relative flex w-full max-w-[792px] items-center justify-center">
        {/* Restrained crimson ambient illumination glowing around the open dossier */}
        <div
          aria-hidden="true"
          className={`dossier-ambient-glow pointer-events-none absolute -inset-6 -z-10 rounded-[12px] ${
            isOpen ? 'is-open' : ''
          }`}
        />

        {/* Shared-origin animated physical dossier stack */}
        <div
          style={stageStyle}
          data-motion-phase={phase}
          data-origin-dx={originTransform?.dx ?? 0}
          data-origin-dy={originTransform?.dy ?? 0}
          className={`dossier-stage relative w-full ${
            phase === 'entering'
              ? 'is-entering'
              : phase === 'open'
                ? 'is-open'
                : 'is-closing'
          }`}
        >
          {/* Back layered physical aged-paper sheet A */}
          <div
            aria-hidden="true"
            className={`aged-paper dossier-sheet-layer dossier-sheet-layer-a pointer-events-none absolute inset-0 hidden rounded-[2px] sm:block ${
              isOpen ? 'is-open' : ''
            }`}
          />

          {/* Back layered physical aged-paper sheet B */}
          <div
            aria-hidden="true"
            className={`aged-paper dossier-sheet-layer dossier-sheet-layer-b pointer-events-none absolute inset-0 hidden rounded-[2px] sm:block ${
              isOpen ? 'is-open' : ''
            }`}
          />

          {/* Primary Open Investigation Dossier */}
          <div
            ref={dialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="case-file-title"
            data-testid="case-file-dialog"
            data-project-id={renderedProject.id}
            data-motion-phase={phase}
            className="dossier-primary-sheet relative flex max-h-[88vh] w-full flex-col overflow-hidden rounded-[2px] border border-[#E5D8C0]/18 bg-[#111218] text-[#EFEAE2] outline-none"
            onClick={(event) => event.stopPropagation()}
          >
            {/* 1. Dark Classified-Document Top Header Bar */}
            <div className="dossier-classified-bar relative shrink-0 border-b border-[#A71924]/55 px-5 py-2.5 sm:px-7 sm:py-3">
              <div className="flex items-center justify-between gap-4">
                <div
                  className={`dossier-reveal flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-[#D8CFC2] sm:text-[10.5px] ${
                    isOpen ? 'is-open' : ''
                  }`}
                  style={{ '--reveal-delay': '50ms' } as CSSProperties}
                >
                  <span className="text-[#E04350]">
                    {renderedProject.evidenceNumber}
                  </span>
                  <span aria-hidden="true" className="text-[#7E766C]">
                    ·
                  </span>
                  <span>Case File Dossier</span>
                  <span aria-hidden="true" className="hidden text-[#7E766C] sm:inline">
                    ·
                  </span>
                  <span className="hidden text-[#A69F96] tabular-nums sm:inline">
                    Ref. {numericRef}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close case file"
                  className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#E5D8C0]/24 bg-[#1B1C24] px-3.5 py-2 font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#EFEAE2] transition-colors duration-150 hover:border-[#A71924] hover:bg-[#8E131D] hover:text-[#F6F1E9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EFEAE2] whitespace-nowrap sm:min-h-[40px]"
                >
                  <X className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Close</span>
                </button>
              </div>
            </div>

            {/* 2. Aged-Paper Title Sheet with Restrained Archival Stamp */}
            <header className="aged-paper relative shrink-0 border-b border-[#4A3825]/38 px-5 pt-4 pb-4 text-[#1B1815] sm:px-7 sm:pt-4.5 sm:pb-4.5">
              {/* Subtle top document binding rule */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-5 top-2 h-px bg-[#5C4426]/16 sm:inset-x-7"
              />

              <div className="flex items-start justify-between gap-4">
                <div
                  className={`dossier-reveal min-w-0 flex-1 ${
                    isOpen ? 'is-open' : ''
                  }`}
                  style={{ '--reveal-delay': '105ms' } as CSSProperties}
                >
                  <h2
                    id="case-file-title"
                    className="font-display text-balance text-[clamp(1.38rem,2.6vw,1.92rem)] font-bold uppercase leading-[1.06] tracking-[0.04em] text-[#171310]"
                  >
                    {renderedProject.title}
                  </h2>

                  {renderedProject.originalTitle && (
                    <p className="mt-1 font-mono text-[10.5px] tracking-[0.04em] text-[#4E3D2C]">
                      Document heading: {renderedProject.originalTitle}
                    </p>
                  )}

                  <p
                    className="mt-2 max-w-[60ch] text-[0.98rem] italic leading-[1.38] text-[#2E2319] sm:text-[1.06rem]"
                    style={{ fontFamily: 'var(--font-hero-serif)' }}
                  >
                    &ldquo;{renderedProject.quote}&rdquo;
                  </p>
                </div>

                {/* Restrained archival ink stamp (pure CSS, desktop/tablet) */}
                <div
                  aria-hidden="true"
                  className={`dossier-stamp dossier-reveal hidden shrink-0 self-center sm:flex sm:flex-col sm:items-center ${
                    isOpen ? 'is-open' : ''
                  }`}
                  style={{ '--reveal-delay': '145ms' } as CSSProperties}
                >
                  <span className="font-mono text-[9px] font-medium uppercase tracking-[0.2em] text-[#8E131D]/80">
                    Case File
                  </span>
                  <span className="mt-0.5 font-display text-[13px] font-bold uppercase leading-none tracking-[0.14em] text-[#8E131D]/82">
                    On Record
                  </span>
                </div>
              </div>
            </header>

            {/* Scrollable Charcoal Archival Body with Subtle Paper Texture & Thin Crimson Dividers */}
            <div
              ref={scrollContainerRef}
              className="dossier-body-texture case-file-scroll flex-1 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6"
            >
              <div className="space-y-5">
                {/* 3. Project Overview */}
                <section
                  aria-labelledby="case-overview-heading"
                  className={`dossier-reveal ${isOpen ? 'is-open' : ''}`}
                  style={{ '--reveal-delay': '160ms' } as CSSProperties}
                >
                  <h3
                    id="case-overview-heading"
                    className="font-mono text-[10.5px] font-medium uppercase tracking-[0.18em] text-[#E04350]"
                  >
                    Project Overview
                  </h3>
                  <p className="mt-2.5 max-w-[66ch] text-[15px] leading-[1.65] tracking-[0.01em] text-[#E7E0D5]">
                    {renderedProject.overview}
                  </p>
                </section>

                {/* 4. Analytical Purpose & Tools */}
                {(renderedProject.objective || renderedProject.tools.length > 0) && (
                  <div
                    className={`dossier-reveal space-y-5 ${
                      isOpen ? 'is-open' : ''
                    }`}
                    style={{ '--reveal-delay': '215ms' } as CSSProperties}
                  >
                    {renderedProject.objective && (
                      <section
                        aria-labelledby="case-objective-heading"
                        className="border-t border-[#A71924]/28 pt-5"
                      >
                        <h3
                          id="case-objective-heading"
                          className="font-mono text-[10.5px] font-medium uppercase tracking-[0.18em] text-[#E04350]"
                        >
                          Analytical Purpose
                        </h3>
                        <p className="mt-2.5 max-w-[66ch] text-[15px] leading-[1.65] tracking-[0.01em] text-[#D7CFC3]">
                          {renderedProject.objective}
                        </p>
                      </section>
                    )}

                    {renderedProject.tools.length > 0 && (
                      <section
                        aria-labelledby="case-tools-heading"
                        className="border-t border-[#A71924]/28 pt-5"
                      >
                        <h3
                          id="case-tools-heading"
                          className="font-mono text-[10.5px] font-medium uppercase tracking-[0.18em] text-[#E04350]"
                        >
                          Tools &amp; Format
                        </h3>
                        <p className="mt-2.5 text-[14.5px] leading-[1.6] text-[#EFEAE2]">
                          {renderedProject.tools.join(' · ')}
                        </p>
                      </section>
                    )}
                  </div>
                )}

                {/* 5. Features, Methodology & Findings */}
                {(renderedProject.features.length > 0 ||
                  Boolean(renderedProject.methodology) ||
                  renderedProject.findings.length > 0) && (
                  <div
                    className={`dossier-reveal space-y-5 ${
                      isOpen ? 'is-open' : ''
                    }`}
                    style={{ '--reveal-delay': '270ms' } as CSSProperties}
                  >
                    {renderedProject.features.length > 0 && (
                      <section
                        aria-labelledby="case-features-heading"
                        className="border-t border-[#A71924]/28 pt-5"
                      >
                        <h3
                          id="case-features-heading"
                          className="font-mono text-[10.5px] font-medium uppercase tracking-[0.18em] text-[#E04350]"
                        >
                          Key Features
                        </h3>
                        <ul className="mt-3 grid grid-cols-1 gap-x-8 gap-y-2.5 sm:grid-cols-2">
                          {renderedProject.features.map((feature) => (
                            <li
                              key={feature}
                              className="flex items-start gap-2.5 text-[14px] leading-[1.55] text-[#DDD5C9]"
                            >
                              <span
                                aria-hidden="true"
                                className="mt-[0.55em] h-1 w-1 shrink-0 bg-[#A71924]"
                              />
                              <span>{feature}</span>
                            </li>
                          ))}
                        </ul>
                      </section>
                    )}

                    {renderedProject.methodology && (
                      <section
                        aria-labelledby="case-methodology-heading"
                        className="border-t border-[#A71924]/28 pt-5"
                      >
                        <h3
                          id="case-methodology-heading"
                          className="font-mono text-[10.5px] font-medium uppercase tracking-[0.18em] text-[#E04350]"
                        >
                          Methodology
                        </h3>
                        <p className="mt-2.5 max-w-[66ch] text-[14.5px] leading-[1.65] text-[#D7CFC3]">
                          {renderedProject.methodology}
                        </p>
                      </section>
                    )}

                    {renderedProject.findings.length > 0 && (
                      <section
                        aria-labelledby="case-findings-heading"
                        className="border-t border-[#A71924]/28 pt-5"
                      >
                        <h3
                          id="case-findings-heading"
                          className="font-mono text-[10.5px] font-medium uppercase tracking-[0.18em] text-[#E04350]"
                        >
                          Documented Findings
                        </h3>
                        <ol className="mt-3 divide-y divide-[#E5D8C0]/8 border-t border-b border-[#E5D8C0]/8">
                          {renderedProject.findings.map((finding, index) => (
                            <li
                              key={finding}
                              className="flex items-baseline gap-4 py-2.5 text-[14.5px] leading-[1.55] text-[#E7E0D5]"
                            >
                              <span className="w-6 shrink-0 font-mono text-[11px] text-[#A89C8D] tabular-nums">
                                {String(index + 1).padStart(2, '0')}
                              </span>
                              <span>{finding}</span>
                            </li>
                          ))}
                        </ol>
                      </section>
                    )}
                  </div>
                )}

                {/* 6. Visual Evidence, Context, Source Note & Links */}
                {(hasVisualSection ||
                  Boolean(renderedProject.measurementContext) ||
                  Boolean(renderedProject.dataDisclaimer) ||
                  hasLinks) && (
                  <div
                    className={`dossier-reveal space-y-5 ${
                      isOpen ? 'is-open' : ''
                    }`}
                    style={{ '--reveal-delay': '325ms' } as CSSProperties}
                  >
                    {hasVisualSection && (
                      <section
                        aria-labelledby="case-visuals-heading"
                        className="border-t border-[#A71924]/28 pt-5"
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h3
                            id="case-visuals-heading"
                            className="font-mono text-[10.5px] font-medium uppercase tracking-[0.18em] text-[#E04350]"
                          >
                            Visual Evidence
                          </h3>
                          {!hasImages && (
                            <span className="font-mono text-[10.5px] text-[#A69F96]">
                              Screenshots not yet uploaded
                            </span>
                          )}
                        </div>

                        {hasImages ? (
                          <div className="mt-3.5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                            {renderedProject.images.map((image) => (
                              <figure
                                key={image.src}
                                className="overflow-hidden rounded-[2px] border border-[#E5D8C0]/14 bg-[#0B0C11]"
                              >
                                <img
                                  src={image.src}
                                  alt={image.alt}
                                  referrerPolicy="no-referrer"
                                  className="aspect-[16/10] w-full object-cover"
                                />
                                {image.caption && (
                                  <figcaption className="border-t border-[#E5D8C0]/10 px-3 py-2 text-[12px] leading-[1.45] text-[#C4BCB0]">
                                    {image.caption}
                                  </figcaption>
                                )}
                              </figure>
                            ))}
                          </div>
                        ) : (
                          <div className="mt-3.5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                            {plannedVisuals.map((label, index) => (
                              <div
                                key={label}
                                className="flex min-h-[124px] flex-col items-center justify-center rounded-[2px] border border-dashed border-[#E5D8C0]/22 bg-[#0C0D12]/80 px-4 py-5 text-center"
                              >
                                <ImageIcon
                                  className="h-5 w-5 text-[#8E8478]"
                                  aria-hidden="true"
                                />
                                <span className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#9E9588] tabular-nums">
                                  Placeholder {String(index + 1).padStart(2, '0')}
                                </span>
                                <p className="mt-1.5 text-[13px] leading-[1.45] text-[#C7BFAF]">
                                  {label}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                      </section>
                    )}

                    {renderedProject.measurementContext && (
                      <section
                        aria-labelledby="case-context-heading"
                        className="border-t border-[#A71924]/28 pt-5"
                      >
                        <h3
                          id="case-context-heading"
                          className="font-mono text-[10.5px] font-medium uppercase tracking-[0.18em] text-[#E04350]"
                        >
                          Measurement Context
                        </h3>
                        <p className="mt-2 text-[13.5px] leading-[1.6] text-[#C8C0B4]">
                          {renderedProject.measurementContext}
                        </p>
                      </section>
                    )}

                    {renderedProject.dataDisclaimer && (
                      <section
                        aria-labelledby="case-disclaimer-heading"
                        className="rounded-[2px] border border-[#E5D8C0]/14 bg-[#171820]/75 px-4 py-3.5 sm:px-5"
                      >
                        <h3
                          id="case-disclaimer-heading"
                          className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-[#B9AEA0]"
                        >
                          Source &amp; Data Note
                        </h3>
                        <p className="mt-1.5 text-[13px] leading-[1.6] text-[#C4BCB0]">
                          {renderedProject.dataDisclaimer}
                        </p>
                      </section>
                    )}

                    {hasLinks && (
                      <section
                        aria-labelledby="case-links-heading"
                        className="border-t border-[#A71924]/28 pt-5"
                      >
                        <h3
                          id="case-links-heading"
                          className="font-mono text-[10.5px] font-medium uppercase tracking-[0.18em] text-[#E04350]"
                        >
                          Project Links
                        </h3>
                        <div className="mt-3 flex flex-wrap gap-3">
                          {renderedProject.githubUrl && (
                            <a
                              href={renderedProject.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-[40px] items-center gap-2 rounded-[2px] border border-[#E5D8C0]/24 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[#EFEAE2] transition-colors duration-150 hover:border-[#A71924] hover:bg-[#A71924]/18 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EFEAE2] whitespace-nowrap"
                            >
                              <span>View Repository</span>
                              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          )}
                          {renderedProject.liveUrl && (
                            <a
                              href={renderedProject.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-[40px] items-center gap-2 rounded-[2px] border border-[#E5D8C0]/24 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[#EFEAE2] transition-colors duration-150 hover:border-[#A71924] hover:bg-[#A71924]/18 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EFEAE2] whitespace-nowrap"
                            >
                              <span>Open Live Project</span>
                              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          )}
                        </div>
                      </section>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
