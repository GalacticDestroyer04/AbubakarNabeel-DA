export type InvestigationStatus =
  | 'Ongoing'
  | 'IDENTITY UNKNOWN'
  | 'EVIDENCE DISCOVERED'
  | 'INVESTIGATION ACTIVE'
  | 'SUBJECT IDENTIFIED'
  | 'IDENTITY CONFIRMED'
  | 'SUBJECT LOCATED';

export type InvestigationStage =
  | 'initial'
  | 'partial'
  | 'identified'
  | 'located';

export interface EvidenceLogEntry {
  id: string;
  evidenceNumber: string;
  title: string;
  status: 'PENDING' | 'FOUND';
  discoveryOrder: number | null;
}

export interface InvestigationStateSummary {
  status: InvestigationStatus;
  stage: InvestigationStage;
  recoveredCount: number;
  totalEvidence: number;
  progressPercent: number;
  evidenceDisplay: string;
  knownAssociations: string;
  investigatorNotes: string;
  canViewContactAction: boolean;
  contactLocated: boolean;
  evidenceLog: EvidenceLogEntry[];
}

export type EvidenceFolderTone = 'manila' | 'aged';

export interface ProjectEvidence {
  id: string;
  fileCode: string;
  title: string;
  quote?: string;
  category: string;
  isSample: boolean;
  summary: string;
  rotationDeg: number;
  tone: EvidenceFolderTone;
  reviewed?: boolean;
  /** Optional future expansion metadata */
  details?: {
    objective: string;
    methods: string[];
    findings: string;
  };
}

export interface ProjectImage {
  src: string;
  alt: string;
  caption?: string;
}

export interface CaseFileProject {
  id: string;
  evidenceNumber: string;
  title: string;
  originalTitle: string | null;
  quote: string;
  overview: string;
  objective: string | null;
  tools: string[];
  features: string[];
  methodology: string | null;
  findings: string[];
  images: ProjectImage[];
  /** Labelled placeholder slots shown when images array is empty */
  plannedVisuals?: string[];
  githubUrl: string | null;
  liveUrl: string | null;
  dataDisclaimer: string | null;
  /** Reserved optional metadata for verified units/source context */
  measurementContext: string | null;
  /** Short descriptor rendered on the physical corkboard folder */
  category: string;
  /** Visual mounting properties on the investigation corkboard */
  rotationDeg: number;
  tone: EvidenceFolderTone;
}

export interface StringConnection {
  id: string;
  fromNodeId: string;
  toNodeId: string;
  sagPx?: number;
  /** Subtle deterministic horizontal asymmetry so red threads feel hand-strung */
  irregularityOffset?: number;
}

export interface InvestigationReportData {
  status: InvestigationStatus;
  recoveredCount: number;
  totalEvidence: number;
  /** Optional display override when total evidence count is still open-ended (e.g. "02/?") */
  evidenceRecoveredLabel?: string;
  knownAssociations: string;
  investigatorNotes: string;
}

export interface ContactPlaceholder {
  id: 'linkedin' | 'github' | 'email';
  label: string;
  placeholderValue: string;
  note: string;
  /** Reserved for future stages once real contact links are provided */
  href?: string;
}
