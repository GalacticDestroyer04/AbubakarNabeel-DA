export interface RectLike {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface DossierOriginTransform {
  dx: number;
  dy: number;
  scaleX: number;
  scaleY: number;
  rotateX: number;
  rotateY: number;
  rotateZ: number;
  isMobile: boolean;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Computes a GPU-composited transform that places the open dossier over the
 * clicked evidence folder so opening and closing feel physically continuous.
 */
export function computeDossierOriginTransform(
  sourceRect: RectLike | null,
  viewportWidth: number,
  viewportHeight: number,
  targetWidth: number,
  targetHeight: number,
  folderRotationDeg = 0
): DossierOriginTransform {
  const isMobile = viewportWidth < 640;

  if (!sourceRect || viewportWidth <= 0 || viewportHeight <= 0) {
    return {
      dx: 0,
      dy: isMobile ? 28 : 20,
      scaleX: isMobile ? 0.94 : 0.9,
      scaleY: isMobile ? 0.94 : 0.9,
      rotateX: isMobile ? 3 : 5,
      rotateY: 0,
      rotateZ: 0,
      isMobile,
    };
  }

  const sourceCenterX = sourceRect.left + sourceRect.width / 2;
  const sourceCenterY = sourceRect.top + sourceRect.height / 2;
  const viewportCenterX = viewportWidth / 2;
  const viewportCenterY = viewportHeight / 2;

  const rawDx = sourceCenterX - viewportCenterX;
  const rawDy = sourceCenterY - viewportCenterY;

  if (isMobile) {
    // Simpler, bounded transition on mobile to prevent off-screen expansion
    return {
      dx: Math.round(clamp(rawDx * 0.25, -36, 36)),
      dy: Math.round(clamp(rawDy * 0.45, -180, 180)),
      scaleX: 0.88,
      scaleY: 0.86,
      rotateX: 4,
      rotateY: 0,
      rotateZ: clamp(folderRotationDeg * 0.4, -2, 2),
      isMobile: true,
    };
  }

  const safeTargetW = Math.max(targetWidth, 320);
  const safeTargetH = Math.max(targetHeight, 240);

  const scaleX = clamp(sourceRect.width / safeTargetW, 0.26, 0.52);
  const scaleY = clamp(sourceRect.height / safeTargetH, 0.22, 0.46);

  // Subtle horizontal 3D tilt angled away from the folder's board column
  const horizontalRatio = clamp(rawDx / (viewportWidth * 0.5), -1, 1);
  const rotateY = Number((-horizontalRatio * 10).toFixed(2));
  const rotateX = 8;

  return {
    dx: Math.round(clamp(rawDx, -viewportWidth * 0.65, viewportWidth * 0.65)),
    dy: Math.round(clamp(rawDy, -viewportHeight * 0.65, viewportHeight * 0.65)),
    scaleX: Number(scaleX.toFixed(3)),
    scaleY: Number(scaleY.toFixed(3)),
    rotateX,
    rotateY,
    rotateZ: Number(clamp(folderRotationDeg, -6, 6).toFixed(2)),
    isMobile: false,
  };
}

/**
 * Formats a DossierOriginTransform into a CSS transform string using only
 * compositor-friendly 3D transform primitives.
 */
export function formatDossierTransform(
  t: DossierOriginTransform | null
): string {
  if (!t) {
    return 'translate3d(0px, 0px, 0px) scale(1, 1) rotateX(0deg) rotateY(0deg) rotateZ(0deg)';
  }
  return `translate3d(${t.dx}px, ${t.dy}px, 0px) scale(${t.scaleX}, ${t.scaleY}) rotateX(${t.rotateX}deg) rotateY(${t.rotateY}deg) rotateZ(${t.rotateZ}deg)`;
}
