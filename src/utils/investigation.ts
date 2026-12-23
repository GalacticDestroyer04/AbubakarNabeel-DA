import type {
  InvestigationReportData,
  InvestigationStatus,
  ProjectEvidence,
} from '../types/investigation';

export interface AnchorPoint {
  x: number;
  y: number;
}

/**
 * Zero-pads evidence counts into the dossier display format: "00 / 02".
 */
export function formatEvidenceCount(recovered: number, total: number): string {
  const safeTotal = Math.max(0, Math.floor(total));
  const safeRecovered = Math.min(Math.max(0, Math.floor(recovered)), safeTotal);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(safeRecovered)} / ${pad(safeTotal)}`;
}

/**
 * Computes investigation status from reviewed evidence count.
 * Prepared for future dynamic investigation progression.
 */
export function resolveInvestigationStatus(
  recovered: number,
  total: number
): InvestigationStatus {
  if (total > 0 && recovered >= total) {
    return 'IDENTITY CONFIRMED';
  }
  if (recovered > 0) {
    return 'INVESTIGATION ACTIVE';
  }
  return 'IDENTITY UNKNOWN';
}

/**
 * Builds an InvestigationReportData snapshot from the current evidence list.
 */
export function deriveInvestigationReport(
  files: ProjectEvidence[],
  overrides?: Partial<Pick<InvestigationReportData, 'knownAssociations' | 'investigatorNotes'>>
): InvestigationReportData {
  const totalEvidence = files.length;
  const recoveredCount = files.filter((file) => Boolean(file.reviewed)).length;
  const status = resolveInvestigationStatus(recoveredCount, totalEvidence);

  const defaultNotes =
    recoveredCount === 0
      ? 'Awaiting further evidence.'
      : recoveredCount < totalEvidence
        ? 'Partial evidence recovered. Review remaining files.'
        : 'All available evidence files reviewed.';

  return {
    status,
    recoveredCount,
    totalEvidence,
    knownAssociations: overrides?.knownAssociations ?? 'To be investigated',
    investigatorNotes: overrides?.investigatorNotes ?? defaultNotes,
  };
}

/**
 * Registers a project ID as discovered once, preserving chronological discovery
 * order and returning the previous array reference when nothing changes.
 */
export function registerDiscoveredProject(
  discoveredIds: string[],
  projectId: string,
  validProjectIds: string[]
): string[] {
  if (!validProjectIds.includes(projectId)) return discoveredIds;
  if (discoveredIds.includes(projectId)) return discoveredIds;
  return [...discoveredIds, projectId];
}

/**
 * Derives the complete dynamic investigation report state from the configured
 * project list, unique discovered project IDs, and final contact action.
 * Scales automatically if more project entries are added later.
 */
export function deriveInvestigationProgress(
  projects: Array<{ id: string; evidenceNumber: string; title: string }>,
  discoveredIds: string[],
  contactLocated: boolean,
  knownAssociations?: string | null
): import('../types/investigation').InvestigationStateSummary {
  const projectMap = new Map(projects.map((p) => [p.id, p]));
  const totalEvidence = projects.length;

  // Deduplicate discovered IDs strictly against existing projects, preserving order
  const uniqueDiscovered: string[] = [];
  const seen = new Set<string>();
  for (const id of discoveredIds) {
    if (projectMap.has(id) && !seen.has(id)) {
      seen.add(id);
      uniqueDiscovered.push(id);
    }
  }

  const recoveredCount = uniqueDiscovered.length;
  const allDiscovered = totalEvidence > 0 && recoveredCount >= totalEvidence;
  const isLocated = allDiscovered && contactLocated;

  let stage: import('../types/investigation').InvestigationStage;
  let status: InvestigationStatus;
  let investigatorNotes: string;

  if (isLocated) {
    stage = 'located';
    status = 'SUBJECT LOCATED';
    investigatorNotes = 'Investigation concluded. Contact details located.';
  } else if (allDiscovered) {
    stage = 'identified';
    status = 'SUBJECT IDENTIFIED';
    investigatorNotes =
      'All available project evidence has been examined. Subject identity established.';
  } else if (recoveredCount > 0) {
    stage = 'partial';
    status = 'EVIDENCE DISCOVERED';
    investigatorNotes = 'New evidence recovered. Further examination required.';
  } else {
    stage = 'initial';
    status = 'IDENTITY UNKNOWN';
    investigatorNotes = 'No verified evidence has been examined.';
  }

  const progressPercent =
    totalEvidence > 0 ? Math.round((recoveredCount / totalEvidence) * 100) : 0;

  const foundEntries = uniqueDiscovered.map((id, index) => {
    const project = projectMap.get(id)!;
    return {
      id: project.id,
      evidenceNumber: project.evidenceNumber,
      title: project.title,
      status: 'FOUND' as const,
      discoveryOrder: index + 1,
    };
  });

  const pendingEntries = projects
    .filter((project) => !seen.has(project.id))
    .map((project) => ({
      id: project.id,
      evidenceNumber: project.evidenceNumber,
      title: project.title,
      status: 'PENDING' as const,
      discoveryOrder: null,
    }));

  const normalizedAssociations = knownAssociations?.trim() || 'Information pending';

  return {
    status,
    stage,
    recoveredCount,
    totalEvidence,
    progressPercent,
    evidenceDisplay: `${recoveredCount} / ${totalEvidence}`,
    knownAssociations: normalizedAssociations,
    investigatorNotes,
    canViewContactAction: allDiscovered,
    contactLocated: isLocated,
    evidenceLog: [...foundEntries, ...pendingEntries],
  };
}

/**
 * Generates an SVG path between two pushpin coordinates with a subtle gravity sag.
 * When `bypassX` is supplied (used on narrow stacked mobile layouts), routes the
 * string around the side margin via a smooth cubic Bezier curve so it never crosses
 * over intermediate project-folder text.
 */
export function buildStringPath(
  from: AnchorPoint,
  to: AnchorPoint,
  sagPx = 22,
  bypassX?: number,
  irregularityOffset = 0
): string {
  const fmt = (n: number) => Number(n.toFixed(1));

  if (typeof bypassX === 'number') {
    const r = 18;
    const isRight = bypassX >= from.x;
    const sign = isRight ? 1 : -1;
    const topY = from.y;
    const botY = to.y;
    const startTurnX = bypassX - sign * r;
    const endTurnX = bypassX - sign * r;
    return [
      `M ${fmt(from.x)} ${fmt(topY)}`,
      `L ${fmt(startTurnX)} ${fmt(topY + 12)}`,
      `Q ${fmt(bypassX)} ${fmt(topY + 12)} ${fmt(bypassX)} ${fmt(topY + 12 + r)}`,
      `L ${fmt(bypassX)} ${fmt(botY - 12 - r)}`,
      `Q ${fmt(bypassX)} ${fmt(botY - 12)} ${fmt(endTurnX)} ${fmt(botY - 12)}`,
      `L ${fmt(to.x)} ${fmt(botY)}`,
    ].join(' ');
  }

  const midX = (from.x + to.x) / 2;
  const midY = (from.y + to.y) / 2;
  const distance = Math.hypot(to.x - from.x, to.y - from.y);
  const horizontalRatio = distance > 0 ? Math.abs(to.x - from.x) / distance : 0;

  const isMostlyVertical = horizontalRatio < 0.25;
  const controlX = isMostlyVertical
    ? midX + Math.min(18, sagPx * 0.65)
    : midX + irregularityOffset;
  const controlY = isMostlyVertical
    ? midY
    : midY + Math.max(8, Math.min(sagPx, distance * 0.19));

  return `M ${fmt(from.x)} ${fmt(from.y)} Q ${fmt(controlX)} ${fmt(controlY)} ${fmt(to.x)} ${fmt(to.y)}`;
}
