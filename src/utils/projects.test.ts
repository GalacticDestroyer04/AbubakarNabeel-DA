import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CASE_FILE_PROJECTS,
  findProjectById,
  toBoardEvidence,
} from '../data/projects';

test('CASE_FILE_PROJECTS contains distinct verified entries for Evidence 001 and 002', () => {
  assert.equal(CASE_FILE_PROJECTS.length, 2);

  const [p1, p2] = CASE_FILE_PROJECTS;
  assert.equal(p1.id, 'evidence-01');
  assert.equal(p1.evidenceNumber, 'EVIDENCE 001');
  assert.equal(p1.title, 'Movie Catalogue Analytics Dashboard');
  assert.equal(p1.originalTitle, 'N Movies Dashboard');
  assert.equal(p1.methodology, null);
  assert.equal(p1.githubUrl, null);
  assert.equal(p1.liveUrl, null);

  assert.equal(p2.id, 'evidence-02');
  assert.equal(p2.evidenceNumber, 'EVIDENCE 002');
  assert.equal(p2.title, 'Candy Brand Comparison (2022–2023)');
  assert.equal(p2.originalTitle, null);
  assert.equal(p2.measurementContext, null);
  assert.equal(p2.methodology, null);
  assert.equal(p2.githubUrl, null);
  assert.equal(p2.liveUrl, null);

  assert.notEqual(p1.title, p2.title);
  assert.notEqual(p1.quote, p2.quote);
});

test('case-file data omits unverified software names and commercial unit claims', () => {
  const [p1, p2] = CASE_FILE_PROJECTS;
  const p1Combined = JSON.stringify(p1).toLowerCase();
  const p2Combined = JSON.stringify(p2).toLowerCase();

  for (const banned of ['excel', 'google sheets', 'python', 'sql', 'power bi', 'tableau']) {
    assert.equal(p1Combined.includes(banned), false, `unexpected tool "${banned}" in p1`);
    assert.equal(p2Combined.includes(banned), false, `unexpected tool "${banned}" in p2`);
  }

  // Ensure Evidence 002 never describes values as sales, revenue, or market share
  for (const banned of ['sales', 'revenue', 'market share']) {
    assert.equal(p2Combined.includes(banned), false, `unexpected claim "${banned}" in p2`);
  }

  // Ensure Evidence 001 never publishes an inferred replacement average IMDb value
  assert.equal(p1.findings.join(' ').includes('8.06'), false);
});

test('findProjectById and toBoardEvidence map entries accurately', () => {
  assert.equal(findProjectById('evidence-01')?.evidenceNumber, 'EVIDENCE 001');
  assert.equal(findProjectById('evidence-02')?.evidenceNumber, 'EVIDENCE 002');
  assert.equal(findProjectById('non-existent'), null);
  assert.equal(findProjectById(null), null);

  const boardItem = toBoardEvidence(CASE_FILE_PROJECTS[0]);
  assert.equal(boardItem.fileCode, 'EVIDENCE 001');
  assert.equal(boardItem.title, 'Movie Catalogue Analytics Dashboard');
});
