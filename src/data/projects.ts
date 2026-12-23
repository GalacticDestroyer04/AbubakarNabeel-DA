import type {
  CaseFileProject,
  ProjectEvidence,
} from '../types/investigation';

/**
 * Primary project data module for the interactive investigation board.
 * Add new entries here (and matching board connection IDs) to extend the board.
 *
 * Unavailable fields remain null or empty and are omitted from the case-file overlay.
 */
export const CASE_FILE_PROJECTS: CaseFileProject[] = [
  {
    id: 'evidence-01',
    evidenceNumber: 'EVIDENCE 001',
    title: 'Movie Catalogue Analytics Dashboard',
    originalTitle: 'N Movies Dashboard',
    quote: '102 films. 1942–2025. A catalogue of patterns.',
    overview:
      'An interactive movie catalogue dashboard analysing 102 films spanning 1942–2025. The dashboard includes interactive filters, six KPI cards, five visualisations and three summary tables.',
    objective:
      'Provides an interactive way to explore and analyse movie catalogue information across decades, age ratings, genres, runtimes, and IMDb ratings.',
    tools: ['Spreadsheet-based dashboard'],
    features: [
      'Interactive filters for age rating, genre, decade, source and minimum IMDb rating.',
      'Six KPI cards.',
      'Titles by decade.',
      'Titles by age rating.',
      'Average IMDb rating by decade.',
      'Top genre analysis.',
      'Runtime versus IMDb rating scatter plot.',
      'Top 10 rated movie leaderboard.',
      'Three summary tables.',
    ],
    methodology: null,
    findings: [
      '102 movie records spanning 1942–2025.',
      'Average runtime: 135 minutes.',
      '61% of titles have an IMDb rating of 8.0 or higher.',
      'The Shawshank Redemption is the highest-rated title in the documented sample, with an IMDb rating of 9.3.',
      'Drama has 51 titles in the dataset.',
      'Crime has the highest average rating among the listed top genres, at 8.44.',
    ],
    images: [],
    plannedVisuals: [
      'Full dashboard overview (KPI cards & charts)',
      'Scatter plot, Top 10 leaderboard & summary tables',
    ],
    githubUrl: null,
    liveUrl: null,
    dataDisclaimer:
      'The supplied documentation does not establish that this is an official Netflix catalogue. The exact spreadsheet application has not yet been confirmed. The average IMDb rating KPI displays ## in the supplied PDF and has been omitted here until the original workbook is corrected.',
    measurementContext: null,
    category: 'Dashboard',
    rotationDeg: -2.4,
    tone: 'manila',
  },
  {
    id: 'evidence-02',
    evidenceNumber: 'EVIDENCE 002',
    title: 'Candy Brand Comparison (2022–2023)',
    originalTitle: null,
    quote: 'Ten brands. Two years. One clear comparison.',
    overview:
      'A comparative visual analysis of 10 candy brands using 2022 and 2023 recorded values. The project contains a comparison table with directional indicators, a clustered horizontal bar chart and a diverging percentage-change bar chart.',
    objective:
      'Compares year-over-year changes across the listed candy brands to highlight increases, decreases, and relative rankings between 2022 and 2023.',
    tools: ['Spreadsheet-based visual analysis'],
    features: [
      'Comparison table for 10 brands.',
      'Directional trend indicators.',
      '2022 versus 2023 comparative bar chart.',
      'Diverging percentage-change visualisation.',
      'Positive and negative change analysis.',
    ],
    methodology: null,
    findings: [
      'Seven of the ten listed brands increased in recorded value.',
      'Three brands decreased in recorded value.',
      'Starburst recorded the largest percentage increase at 20%.',
      'Twizzlers recorded the largest percentage decrease at 12%.',
      "Hershey's had the highest 2023 recorded value among the listed brands.",
    ],
    images: [],
    plannedVisuals: [
      '2022 versus 2023 clustered horizontal bar chart',
      'Diverging percentage-change comparison chart',
    ],
    githubUrl: null,
    liveUrl: null,
    dataDisclaimer:
      'The supplied document does not identify measurement units, the original data source, or the exact spreadsheet application. Values are described strictly as recorded values and percentage change.',
    measurementContext: null,
    category: 'Visual Analysis',
    rotationDeg: 2.2,
    tone: 'aged',
  },
];

/**
 * Adapts a CaseFileProject into the compact ProjectEvidence shape rendered on
 * the corkboard without changing the physical folder component contract.
 */
export function toBoardEvidence(project: CaseFileProject): ProjectEvidence {
  return {
    id: project.id,
    fileCode: project.evidenceNumber,
    title: project.title,
    quote: project.quote,
    category: project.category,
    isSample: false,
    summary: project.overview,
    rotationDeg: project.rotationDeg,
    tone: project.tone,
    reviewed: false,
  };
}

export const BOARD_EVIDENCE_ITEMS: ProjectEvidence[] =
  CASE_FILE_PROJECTS.map(toBoardEvidence);

export function findProjectById(
  id: string | null,
  projects: CaseFileProject[] = CASE_FILE_PROJECTS
): CaseFileProject | null {
  if (!id) return null;
  return projects.find((project) => project.id === id) ?? null;
}
