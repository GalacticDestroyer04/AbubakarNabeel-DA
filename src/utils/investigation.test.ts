import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildStringPath,
  deriveInvestigationProgress,
  deriveInvestigationReport,
  formatEvidenceCount,
  registerDiscoveredProject,
  resolveInvestigationStatus,
} from './investigation';
import type { ProjectEvidence } from '../types/investigation';

const sampleFiles: ProjectEvidence[] = [
  {
    id: 'a',
    fileCode: 'SAMPLE FILE 01',
    title: 'Sample A',
    category: 'Placeholder',
    isSample: true,
    summary: 'Test A',
    rotationDeg: -2,
    tone: 'manila',
    reviewed: false,
  },
  {
    id: 'b',
    fileCode: 'SAMPLE FILE 02',
    title: 'Sample B',
    category: 'Placeholder',
    isSample: true,
    summary: 'Test B',
    rotationDeg: 2,
    tone: 'aged',
    reviewed: false,
  },
];

test('formatEvidenceCount pads values and clamps out-of-range inputs', () => {
  assert.equal(formatEvidenceCount(0, 2), '00 / 02');
  assert.equal(formatEvidenceCount(1, 2), '01 / 02');
  assert.equal(formatEvidenceCount(5, 2), '02 / 02');
  assert.equal(formatEvidenceCount(-1, 2), '00 / 02');
});

test('resolveInvestigationStatus transitions across stages', () => {
  assert.equal(resolveInvestigationStatus(0, 2), 'IDENTITY UNKNOWN');
  assert.equal(resolveInvestigationStatus(1, 2), 'INVESTIGATION ACTIVE');
  assert.equal(resolveInvestigationStatus(2, 2), 'IDENTITY CONFIRMED');
  assert.equal(resolveInvestigationStatus(0, 0), 'IDENTITY UNKNOWN');
});

test('deriveInvestigationReport computes initial placeholder report accurately', () => {
  const initial = deriveInvestigationReport(sampleFiles);
  assert.equal(initial.status, 'IDENTITY UNKNOWN');
  assert.equal(initial.recoveredCount, 0);
  assert.equal(initial.totalEvidence, 2);
  assert.equal(initial.knownAssociations, 'To be investigated');
  assert.equal(initial.investigatorNotes, 'Awaiting further evidence.');

  const partial = deriveInvestigationReport([
    { ...sampleFiles[0], reviewed: true },
    sampleFiles[1],
  ]);
  assert.equal(partial.status, 'INVESTIGATION ACTIVE');
  assert.equal(partial.recoveredCount, 1);

  const complete = deriveInvestigationReport(
    sampleFiles.map((file) => ({ ...file, reviewed: true }))
  );
  assert.equal(complete.status, 'IDENTITY CONFIRMED');
  assert.equal(complete.recoveredCount, 2);
});

test('buildStringPath returns clean Bezier curves for desktop and stacked mobile layouts', () => {
  const horizontal = buildStringPath({ x: 100, y: 100 }, { x: 300, y: 200 }, 24);
  assert.match(horizontal, /^M 100 100 Q 200 174 300 200$/);

  const irregular = buildStringPath({ x: 100, y: 100 }, { x: 300, y: 200 }, 24, undefined, -14);
  assert.match(irregular, /^M 100 100 Q 186 174 300 200$/);

  const vertical = buildStringPath({ x: 150, y: 50 }, { x: 152, y: 250 }, 20);
  assert.match(vertical, /^M 150 50 Q 164 150 152 250$/);

  const bypassed = buildStringPath({ x: 170, y: 100 }, { x: 170, y: 400 }, 20, 300);
  assert.equal(
    bypassed,
    'M 170 100 L 282 112 Q 300 112 300 130 L 300 370 Q 300 388 282 388 L 170 400'
  );
});

test('registerDiscoveredProject deduplicates IDs, ignores unknown IDs, and preserves order', () => {
  const valid = ['evidence-01', 'evidence-02'];
  const first = registerDiscoveredProject([], 'evidence-02', valid);
  assert.deepEqual(first, ['evidence-02']);

  // Reopening same project returns identical reference
  const repeated = registerDiscoveredProject(first, 'evidence-02', valid);
  assert.equal(repeated, first);

  // Unknown ID ignored
  const unknown = registerDiscoveredProject(first, 'evidence-99', valid);
  assert.equal(unknown, first);

  // Second unique project appended chronologically
  const second = registerDiscoveredProject(first, 'evidence-01', valid);
  assert.deepEqual(second, ['evidence-02', 'evidence-01']);
});

test('deriveInvestigationProgress transitions through all four stages dynamically', () => {
  const projects = [
    { id: 'evidence-01', evidenceNumber: 'EVIDENCE 001', title: 'Movie Catalogue' },
    { id: 'evidence-02', evidenceNumber: 'EVIDENCE 002', title: 'Candy Brands' },
  ];

  const s0 = deriveInvestigationProgress(projects, [], false, '');
  assert.equal(s0.stage, 'initial');
  assert.equal(s0.status, 'IDENTITY UNKNOWN');
  assert.equal(s0.evidenceDisplay, '0 / 2');
  assert.equal(s0.progressPercent, 0);
  assert.equal(s0.knownAssociations, 'Information pending');
  assert.equal(s0.investigatorNotes, 'No verified evidence has been examined.');
  assert.equal(s0.canViewContactAction, false);
  assert.deepEqual(
    s0.evidenceLog.map((e) => e.status),
    ['PENDING', 'PENDING']
  );

  // Discover second project first to verify chronological ordering
  const s1 = deriveInvestigationProgress(
    projects,
    ['evidence-02', 'evidence-02'],
    false,
    'AAKAY Pvt Lmtd'
  );
  assert.equal(s1.stage, 'partial');
  assert.equal(s1.status, 'EVIDENCE DISCOVERED');
  assert.equal(s1.evidenceDisplay, '1 / 2');
  assert.equal(s1.progressPercent, 50);
  assert.equal(s1.knownAssociations, 'AAKAY Pvt Lmtd');
  assert.equal(s1.investigatorNotes, 'New evidence recovered. Further examination required.');
  assert.equal(s1.canViewContactAction, false);
  assert.equal(s1.evidenceLog[0].id, 'evidence-02');
  assert.equal(s1.evidenceLog[0].status, 'FOUND');
  assert.equal(s1.evidenceLog[0].discoveryOrder, 1);
  assert.equal(s1.evidenceLog[1].id, 'evidence-01');
  assert.equal(s1.evidenceLog[1].status, 'PENDING');
  assert.equal(s1.evidenceLog[1].discoveryOrder, null);

  const s2 = deriveInvestigationProgress(
    projects,
    ['evidence-02', 'evidence-01'],
    false,
    'AAKAY Pvt Lmtd'
  );
  assert.equal(s2.stage, 'identified');
  assert.equal(s2.status, 'SUBJECT IDENTIFIED');
  assert.equal(s2.evidenceDisplay, '2 / 2');
  assert.equal(s2.progressPercent, 100);
  assert.equal(
    s2.investigatorNotes,
    'All available project evidence has been examined. Subject identity established.'
  );
  assert.equal(s2.canViewContactAction, true);
  assert.equal(s2.contactLocated, false);

  const s3 = deriveInvestigationProgress(
    projects,
    ['evidence-02', 'evidence-01'],
    true,
    'AAKAY Pvt Lmtd'
  );
  assert.equal(s3.stage, 'located');
  assert.equal(s3.status, 'SUBJECT LOCATED');
  assert.equal(s3.investigatorNotes, 'Investigation concluded. Contact details located.');
  assert.equal(s3.contactLocated, true);

  // Confirm dynamic total scaling when a 3rd project is added
  const threeProjects = [
    ...projects,
    { id: 'evidence-03', evidenceNumber: 'EVIDENCE 003', title: 'Future Project' },
  ];
  const scaled = deriveInvestigationProgress(threeProjects, ['evidence-01', 'evidence-02'], false);
  assert.equal(scaled.evidenceDisplay, '2 / 3');
  assert.equal(scaled.progressPercent, 67);
  assert.equal(scaled.status, 'EVIDENCE DISCOVERED');
  assert.equal(scaled.canViewContactAction, false);
});

