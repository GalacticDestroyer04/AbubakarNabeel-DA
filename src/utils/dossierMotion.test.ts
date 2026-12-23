import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeDossierOriginTransform,
  formatDossierTransform,
} from './dossierMotion';

test('computeDossierOriginTransform gives opposite horizontal origins for left and right folders on desktop', () => {
  const leftFolder = { left: 420, top: 380, width: 228, height: 192 };
  const rightFolder = { left: 792, top: 380, width: 228, height: 192 };

  const leftOrigin = computeDossierOriginTransform(
    leftFolder,
    1440,
    900,
    780,
    760,
    -2.4
  );
  const rightOrigin = computeDossierOriginTransform(
    rightFolder,
    1440,
    900,
    780,
    760,
    2.2
  );

  assert.equal(leftOrigin.isMobile, false);
  assert.ok(leftOrigin.dx < 0, 'left folder should translate from negative X');
  assert.ok(rightOrigin.dx > 0, 'right folder should translate from positive X');
  assert.ok(leftOrigin.rotateY > 0, 'left folder should angle inward positively');
  assert.ok(rightOrigin.rotateY < 0, 'right folder should angle inward negatively');
  assert.equal(leftOrigin.rotateZ, -2.4);
  assert.equal(rightOrigin.rotateZ, 2.2);
  assert.ok(leftOrigin.scaleX > 0.25 && leftOrigin.scaleX < 0.55);
  assert.ok(leftOrigin.scaleY > 0.2 && leftOrigin.scaleY < 0.5);
});

test('computeDossierOriginTransform simplifies and clamps motion on mobile viewports', () => {
  const folder = { left: 32, top: 200, width: 214, height: 190 };
  const mobileOrigin = computeDossierOriginTransform(
    folder,
    390,
    844,
    358,
    720,
    -2.4
  );

  assert.equal(mobileOrigin.isMobile, true);
  assert.equal(mobileOrigin.rotateY, 0);
  assert.ok(Math.abs(mobileOrigin.dx) <= 36);
  assert.ok(mobileOrigin.scaleX >= 0.85 && mobileOrigin.scaleX <= 1);
  assert.ok(Math.abs(mobileOrigin.rotateZ) <= 2);
});

test('computeDossierOriginTransform returns safe fallback when sourceRect is null', () => {
  const fallback = computeDossierOriginTransform(null, 1440, 900, 780, 760);
  assert.equal(fallback.dx, 0);
  assert.ok(fallback.dy > 0);
  assert.equal(fallback.rotateY, 0);
  assert.equal(formatDossierTransform(null), 'translate3d(0px, 0px, 0px) scale(1, 1) rotateX(0deg) rotateY(0deg) rotateZ(0deg)');
});

test('formatDossierTransform serializes all 3D transform components cleanly', () => {
  const formatted = formatDossierTransform({
    dx: -180,
    dy: 44,
    scaleX: 0.292,
    scaleY: 0.253,
    rotateX: 8,
    rotateY: 2.5,
    rotateZ: -2.4,
    isMobile: false,
  });

  assert.equal(
    formatted,
    'translate3d(-180px, 44px, 0px) scale(0.292, 0.253) rotateX(8deg) rotateY(2.5deg) rotateZ(-2.4deg)'
  );
});
