import type {
  ContactPlaceholder,
  InvestigationReportData,
  ProjectEvidence,
  StringConnection,
} from '../types/investigation';

export const SUBJECT_PROFILE = {
  fullName: 'MOHAMMED ABUBAKAR NABEEL',
  statement: "You've found the right person.",
  portraitSrc: `${import.meta.env.BASE_URL}assets/aistudio/DA_08edb5ed.jpg`,
  portraitAlt: 'Silhouette portrait of Mohammed Abubakar Nabeel with identity concealed',
  boardBanner: 'WANTED',
  centralRole: 'DATA ANALYST',
  caseReference: 'FILE 01',
} as const;

/**
 * Sample placeholder evidence folders prepared for later expansion.
 * No invented employers, qualifications, companies, or achievements.
 */
export const SAMPLE_EVIDENCE_FILES: ProjectEvidence[] = [
  {
    id: 'evidence-01',
    fileCode: 'EVIDENCE 001',
    title: 'Sales Data Analysis',
    quote: 'The numbers reveal what the surface hides.',
    category: 'Sample File',
    isSample: true,
    summary: 'Placeholder case file',
    rotationDeg: -2.6,
    tone: 'manila',
    reviewed: false,
  },
  {
    id: 'evidence-02',
    fileCode: 'EVIDENCE 002',
    title: 'Business Intelligence',
    quote: 'Finding patterns hidden in complex data.',
    category: 'Sample File',
    isSample: true,
    summary: 'Placeholder case file',
    rotationDeg: 2.3,
    tone: 'aged',
    reviewed: false,
  },
];

export const BOARD_CONNECTIONS: StringConnection[] = [
  {
    id: 'conn-role-to-01',
    fromNodeId: 'central-role',
    toNodeId: 'evidence-01',
    sagPx: 29,
    irregularityOffset: -14,
  },
  {
    id: 'conn-role-to-02',
    fromNodeId: 'central-role',
    toNodeId: 'evidence-02',
    sagPx: 21,
    irregularityOffset: 11,
  },
];

export const INITIAL_REPORT_DATA: InvestigationReportData = {
  status: 'Ongoing',
  recoveredCount: 2,
  totalEvidence: SAMPLE_EVIDENCE_FILES.length,
  evidenceRecoveredLabel: '02/?',
  knownAssociations: 'AAKAY Pvt Lmtd',
  investigatorNotes: 'Awaiting further evidence.',
};

/**
 * Verified user-supplied contact destinations.
 * Raw URLs and email addresses are kept strictly inside href attributes.
 */
export const CONTACT_PLACEHOLDERS: ContactPlaceholder[] = [
  {
    id: 'linkedin',
    label: 'LinkedIn',
    placeholderValue: 'Professional Profile',
    note: 'Open LinkedIn profile in a new tab',
    href: 'https://www.linkedin.com/in/abubakar-nabeel-a77aa431b/',
  },
  {
    id: 'email',
    label: 'Email',
    placeholderValue: 'Direct Correspondence',
    note: 'Send an email',
    href: 'mailto:abubakarnabeel658@gmail.com',
  },
];
