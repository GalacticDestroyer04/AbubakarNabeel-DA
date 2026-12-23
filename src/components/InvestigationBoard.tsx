import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import {
  BOARD_CONNECTIONS,
  SAMPLE_EVIDENCE_FILES,
  SUBJECT_PROFILE,
} from '../data/investigationData';
import type { ProjectEvidence, StringConnection } from '../types/investigation';
import { buildStringPath, type AnchorPoint } from '../utils/investigation';
import { ProjectFolder } from './ProjectFolder';
import { Pushpin } from './Pushpin';

interface ComputedStringLine {
  id: string;
  toNodeId: string;
  d: string;
  shadowD: string;
}

export interface InvestigationBoardProps {
  bannerText?: string;
  centralRole?: string;
  projects?: ProjectEvidence[];
  connections?: StringConnection[];
  selectedProjectId?: string | null;
  onRegisterFolderRef?: (id: string, el: HTMLElement | null) => void;
  onSelectProject?: (project: ProjectEvidence, sourceEl?: HTMLElement | null) => void;
}

export function InvestigationBoard({
  bannerText = SUBJECT_PROFILE.boardBanner,
  centralRole = SUBJECT_PROFILE.centralRole,
  projects = SAMPLE_EVIDENCE_FILES,
  connections = BOARD_CONNECTIONS,
  selectedProjectId = null,
  onRegisterFolderRef,
  onSelectProject,
}: InvestigationBoardProps) {
  const boardRef = useRef<HTMLDivElement | null>(null);
  const anchorElementsRef = useRef<Map<string, HTMLElement>>(new Map());
  const [boardSize, setBoardSize] = useState({ width: 0, height: 0 });
  const [stringLines, setStringLines] = useState<ComputedStringLine[]>([]);

  const registerAnchor = useCallback(
    (id: string) => (el: HTMLElement | null) => {
      if (el) {
        anchorElementsRef.current.set(id, el);
      } else {
        anchorElementsRef.current.delete(id);
      }
    },
    []
  );

  const recomputeStrings = useCallback(() => {
    const boardEl = boardRef.current;
    if (!boardEl) return;

    const boardRect = boardEl.getBoundingClientRect();
    if (boardRect.width === 0 || boardRect.height === 0) return;

    setBoardSize({ width: boardRect.width, height: boardRect.height });

    const resolveCenter = (nodeId: string): AnchorPoint | null => {
      const el = anchorElementsRef.current.get(nodeId);
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      return {
        x: rect.left - boardRect.left + rect.width / 2,
        y: rect.top - boardRect.top + rect.height / 2,
      };
    };

    const isStackedLayout = boardRect.width < 560;
    const nextLines: ComputedStringLine[] = [];

    for (let i = 0; i < connections.length; i += 1) {
      const conn = connections[i];
      const from = resolveCenter(conn.fromNodeId);
      const to = resolveCenter(conn.toNodeId);
      if (!from || !to) continue;

      // On stacked mobile layouts, route subsequent connections cleanly down the
      // open right cork margin so no red string ever crosses over EVIDENCE 001.
      const needsMarginBypass = isStackedLayout && i > 0;
      const bypassX = needsMarginBypass ? boardRect.width - 18 : undefined;
      const offset = needsMarginBypass ? 0 : (conn.irregularityOffset ?? 0);

      const d = buildStringPath(from, to, conn.sagPx ?? 24, bypassX, offset);
      const shadowD = buildStringPath(
        { x: from.x + 2, y: from.y + 5 },
        { x: to.x + 2, y: to.y + 5 },
        (conn.sagPx ?? 24) + 2,
        typeof bypassX === 'number' ? bypassX + 2 : undefined,
        offset
      );
      nextLines.push({ id: conn.id, toNodeId: conn.toNodeId, d, shadowD });
    }

    setStringLines(nextLines);
  }, [connections]);

  useLayoutEffect(() => {
    recomputeStrings();

    const boardEl = boardRef.current;
    if (!boardEl) return;

    const resizeObserver = new ResizeObserver(() => {
      recomputeStrings();
    });
    resizeObserver.observe(boardEl);

    window.addEventListener('resize', recomputeStrings);
    const fontTimer = window.setTimeout(recomputeStrings, 250);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', recomputeStrings);
      window.clearTimeout(fontTimer);
    };
  }, [recomputeStrings, projects]);

  return (
    <section
      aria-labelledby="board-heading"
      className="relative flex flex-col items-center py-6 sm:py-10"
    >
      {/* Compact mounted physical corkboard (~4:3 proportion on desktop, visible room background on all sides) */}
      <div className="corkboard-frame relative w-full max-w-[880px] rounded-[4px] p-3 sm:p-4 md:p-5">
        {/* Corner aged-metal rivets */}
        <span
          aria-hidden="true"
          className="absolute left-2 top-2 h-2 w-2 rounded-full bg-[#4A3D34] shadow-[inset_0_1px_1px_rgba(255,255,255,0.28),0_1px_2px_rgba(0,0,0,0.9)]"
        />
        <span
          aria-hidden="true"
          className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#4A3D34] shadow-[inset_0_1px_1px_rgba(255,255,255,0.28),0_1px_2px_rgba(0,0,0,0.9)]"
        />
        <span
          aria-hidden="true"
          className="absolute bottom-2 left-2 h-2 w-2 rounded-full bg-[#4A3D34] shadow-[inset_0_1px_1px_rgba(255,255,255,0.28),0_1px_2px_rgba(0,0,0,0.9)]"
        />
        <span
          aria-hidden="true"
          className="absolute bottom-2 right-2 h-2 w-2 rounded-full bg-[#4A3D34] shadow-[inset_0_1px_1px_rgba(255,255,255,0.28),0_1px_2px_rgba(0,0,0,0.9)]"
        />

        {/* Corkboard Inner Surface (4:3 on lg+, balanced fluid height on tablet/mobile) */}
        <div
          ref={boardRef}
          data-testid="corkboard-surface"
          className="corkboard-surface relative flex flex-col justify-between overflow-hidden rounded-[2px] border border-[#120C08]/85 pl-5 pr-11 pt-7 pb-8 sm:px-9 sm:pt-8 sm:pb-9 md:px-10 md:pt-7 md:pb-6 lg:aspect-[4/3]"
          style={{
            boxShadow:
              'inset 0 10px 28px rgba(0, 0, 0, 0.72), inset 0 -8px 22px rgba(0, 0, 0, 0.58)',
          }}
        >
          {/* Subtle restrained futuristic alignment markings on inner frame corners */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-3 h-3 w-3 border-l border-t border-[#E5D8C0]/18"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-3 h-3 w-3 border-r border-t border-[#E5D8C0]/18"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 left-3 h-3 w-3 border-b border-l border-[#E5D8C0]/18"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 right-3 h-3 w-3 border-b border-r border-[#E5D8C0]/18"
          />

          {/* Tiny authentic cork pinhole marks (subtle surface imperfections) */}
          <span aria-hidden="true" className="pointer-events-none absolute left-[18%] top-[24%] h-1 w-1 rounded-full bg-[#190F09]/60" />
          <span aria-hidden="true" className="pointer-events-none absolute right-[20%] top-[30%] h-1 w-1 rounded-full bg-[#190F09]/55" />
          <span aria-hidden="true" className="pointer-events-none absolute left-[14%] bottom-[16%] h-1 w-1 rounded-full bg-[#190F09]/55" />
          <span aria-hidden="true" className="pointer-events-none absolute right-[15%] bottom-[19%] h-1 w-1 rounded-full bg-[#190F09]/50" />

          {/* SVG Layer for Red Investigation Threads (above paper, below pushpin heads) */}
          {boardSize.width > 0 && boardSize.height > 0 && (
            <svg
              aria-hidden="true"
              data-testid="investigation-strings"
              width={boardSize.width}
              height={boardSize.height}
              viewBox={`0 0 ${boardSize.width} ${boardSize.height}`}
              className="pointer-events-none absolute inset-0 z-20 h-full w-full"
            >
              {stringLines.map((line) => {
                const isStringActive = selectedProjectId === line.toNodeId;
                return (
                  <g
                    key={line.id}
                    data-string-to={line.toNodeId}
                    data-string-active={isStringActive ? 'true' : undefined}
                    className={
                      isStringActive ? 'investigation-string-active' : undefined
                    }
                  >
                    {/* Cast thread shadow on corkboard */}
                    <path
                      d={line.shadowD}
                      fill="none"
                      stroke="rgba(10, 5, 3, 0.56)"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {/* Main deep crimson thread */}
                    <path
                      d={line.d}
                      fill="none"
                      stroke={isStringActive ? '#DC2F3E' : '#A71924'}
                      strokeWidth={isStringActive ? '2.6' : '2.2'}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="transition-[stroke,stroke-width] duration-200"
                    />
                    {/* Subtle top fiber sheen */}
                    <path
                      d={line.d}
                      fill="none"
                      stroke={isStringActive ? '#FF98A0' : '#D94854'}
                      strokeOpacity={isStringActive ? '0.82' : '0.48'}
                      strokeWidth={isStringActive ? '0.95' : '0.7'}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="transition-[stroke,stroke-opacity,stroke-width] duration-200"
                    />
                  </g>
                );
              })}
            </svg>
          )}

          {/* Upper Notice: WANTED / DATA ANALYST (acts directly as the string hub) */}
          <div className="relative flex flex-col items-center">
            <div className="aged-paper relative -rotate-[0.7deg] px-11 pt-5 pb-6 text-center sm:px-16 sm:pt-6 sm:pb-7">
              {/* Upper-left & upper-right metallic pushpins */}
              <div className="absolute left-3.5 top-2.5 z-30">
                <Pushpin variant="brass" size="sm" />
              </div>
              <div className="absolute right-3.5 top-2.5 z-30">
                <Pushpin variant="brass" size="sm" />
              </div>

              <h2
                id="board-heading"
                className="font-display text-[clamp(1.9rem,3.6vw,2.55rem)] font-bold uppercase leading-[0.98] tracking-[0.22em] text-[#8E131D]"
              >
                {bannerText}
              </h2>
              <p className="font-display mt-2 border-t border-[#4A3825]/25 pt-1.5 text-[clamp(1rem,1.8vw,1.25rem)] font-semibold uppercase tracking-[0.22em] text-[#241D17]">
                {centralRole}
              </p>

              {/* Single central red pushpin hub directly on WANTED / DATA ANALYST */}
              <div
                ref={registerAnchor('central-role')}
                data-anchor-id="central-role"
                className="pin-node-halo absolute bottom-0 left-1/2 z-30 flex h-6 w-6 -translate-x-1/2 translate-y-1/2 items-center justify-center rounded-full"
              >
                <Pushpin variant="crimson" size="md" />
              </div>
            </div>
          </div>

          {/* Evidence Folders Row (2 columns on desktop/tablet, vertical stack on mobile) */}
          <div className="relative mx-auto mt-16 grid w-full max-w-[600px] grid-cols-1 justify-items-start gap-12 sm:mt-16 sm:grid-cols-2 sm:justify-items-center sm:gap-10 md:mt-14 lg:mt-20 lg:gap-16">
            {projects.map((project) => (
              <ProjectFolder
                key={project.id}
                project={project}
                pinRef={registerAnchor(project.id)}
                folderRef={
                  onRegisterFolderRef
                    ? (el) => onRegisterFolderRef(project.id, el)
                    : undefined
                }
                isSelected={selectedProjectId === project.id}
                onSelect={onSelectProject}
              />
            ))}
          </div>

          {/* Restrained bottom case-reference hairline footer on the corkboard */}
          <div className="relative mt-10 flex items-center justify-between border-t border-[#E5D8C0]/14 pt-3 md:mt-8 lg:mt-10">
            <span className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-[#C9B398]/72">
              Board Ref. 01
            </span>
            <span className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-[#C9B398]/72 tabular-nums">
              {String(projects.length).padStart(2, '0')} Linked Files
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
