import type { CSSProperties } from 'react';
import type { ProjectEvidence } from '../types/investigation';
import { Pushpin } from './Pushpin';

export interface ProjectFolderProps {
  project: ProjectEvidence;
  /** Optional ref callback so InvestigationBoard anchors red SVG strings directly to the pushpin */
  pinRef?: (el: HTMLElement | null) => void;
  /** Optional ref callback exposing the clickable folder button bounds for origin-anchored transitions */
  folderRef?: (el: HTMLElement | null) => void;
  /** Subtle lifted selection state while this folder is being picked or its dossier is open */
  isSelected?: boolean;
  /** Opens the matching case-file dossier */
  onSelect?: (project: ProjectEvidence, sourceEl?: HTMLElement | null) => void;
}

export function ProjectFolder({
  project,
  pinRef,
  folderRef,
  isSelected = false,
  onSelect,
}: ProjectFolderProps) {
  const isInteractive = typeof onSelect === 'function';
  const rotationStyle = {
    '--folder-rot': `${project.rotationDeg}deg`,
  } as CSSProperties;

  const folderClass =
    project.tone === 'aged'
      ? 'aged-paper text-[#1B1815]'
      : 'evidence-folder-paper text-[#1B1815]';

  const tabClass =
    project.tone === 'aged' ? 'bg-[#D9C7A7]' : 'bg-[#CEB78E]';

  const numericCode = project.fileCode.replace(/[^0-9]/g, '') || '00';

  const content = (
    <div className="relative pt-2">
      {/* Physical Manila Folder Tab */}
      <div
        aria-hidden="true"
        className={`relative ml-2.5 flex h-3.5 w-20 items-center rounded-t-[2px] border border-b-0 border-[#5C4426]/28 px-2 shadow-sm ${tabClass}`}
      >
        <span className="font-mono text-[8px] font-medium uppercase tracking-[0.12em] text-[#4E3B26]">
          FILE {numericCode}
        </span>
      </div>

      {/* Main Folder Sheet (no trapping z-index so pushpin sits cleanly over red SVG thread) */}
      <div
        className={`evidence-folder-sheet relative -mt-px w-full rounded-[2px] px-3.5 pt-3.5 pb-3 transition-shadow duration-200 sm:px-4 sm:pt-4 sm:pb-3.5 ${folderClass}`}
      >
        {/* Subtle dog-ear folded bottom-right paper corner */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-0 h-3 w-3"
          style={{
            background:
              'linear-gradient(135deg, rgba(112, 86, 52, 0.24) 0%, rgba(112, 86, 52, 0.14) 48%, rgba(42, 28, 18, 0.42) 50%, rgba(28, 18, 12, 0.18) 100%)',
          }}
        />

        {/* Subtle restrained crimson edge accent ticks (physical-digital touch) */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-1 top-1 h-1.5 w-1.5 border-l border-t border-[#8E131D]/45"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-1 top-1 h-1.5 w-1.5 border-r border-t border-[#8E131D]/45"
        />

        {/* Subtle horizontal paper crease */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-1.5 top-8 h-px bg-[#5C4426]/14"
        />

        {/* Physical Pushpin Anchor */}
        <div
          ref={pinRef}
          data-anchor-id={project.id}
          className={`absolute left-1/2 top-0 z-30 flex h-4.5 w-4.5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full transition-shadow duration-200 ${
            isSelected ? 'evidence-pin-highlight' : ''
          }`}
        >
          <Pushpin variant="crimson" size="sm" />
        </div>

        {/* Evidence code & sample indicator */}
        <div className="flex items-baseline justify-between gap-2 border-b border-[#4A3825]/22 pb-1">
          <span className="whitespace-nowrap font-mono text-[8.5px] font-medium uppercase tracking-[0.1em] text-[#8E131D] sm:text-[9.5px]">
            {project.fileCode}
          </span>
          <span className="shrink-0 whitespace-nowrap font-mono text-[8px] uppercase tracking-[0.06em] text-[#5C4834] sm:text-[8.5px]">
            {project.isSample ? 'Sample' : 'Case File'}
          </span>
        </div>

        {/* Project Title */}
        <h3 className="font-display mt-2 text-balance text-[0.92rem] font-semibold uppercase leading-[1.15] tracking-[0.03em] text-[#1A1612] sm:text-[0.96rem]">
          {project.title}
        </h3>

        {/* Quoted Line */}
        {project.quote ? (
          <p
            className="mt-1 text-[0.79rem] italic leading-[1.35] text-[#3A2E22] sm:text-[0.82rem]"
            style={{ fontFamily: 'var(--font-hero-serif)' }}
          >
            &ldquo;{project.quote}&rdquo;
          </p>
        ) : (
          <p className="mt-1 text-[0.76rem] leading-[1.38] text-[#3B3025]">
            {project.summary}
          </p>
        )}

        {/* Quiet bottom file status line */}
        <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-[#4A3825]/15 pt-1.5 font-mono text-[8px] uppercase tracking-[0.06em] text-[#5B4936] sm:text-[8.5px]">
          <span className="whitespace-nowrap">{project.category}</span>
          <span className="shrink-0 whitespace-nowrap tabular-nums">
            {project.reviewed ? 'Reviewed' : 'Sealed'}
          </span>
        </div>
      </div>
    </div>
  );

  if (isInteractive) {
    return (
      <button
        ref={folderRef}
        type="button"
        data-evidence-id={project.id}
        data-selected={isSelected ? 'true' : undefined}
        onClick={(event) => onSelect(project, event.currentTarget)}
        style={rotationStyle}
        aria-label={`Open ${project.title} (${project.fileCode})`}
        className={`evidence-folder-interactive group relative w-full max-w-[214px] cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EFEAE2] sm:max-w-[228px] ${
          isSelected ? 'evidence-folder-selected' : ''
        }`}
      >
        {content}
      </button>
    );
  }

  return (
    <article
      data-evidence-id={project.id}
      style={{ transform: `rotate(${project.rotationDeg}deg)` }}
      className="relative w-full max-w-[214px] text-left transition-transform duration-200 ease-out sm:max-w-[228px]"
    >
      {content}
    </article>
  );
}
