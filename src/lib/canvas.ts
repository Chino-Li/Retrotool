export const CANVAS_WIDTH = 992;
export const CANVAS_HEIGHT = 400;

/**
 * Maps an SVG x coordinate to a relative second within the session window.
 * Snaps to the nearest whole second.
 */
export function canvasXToRelativeSecond(x: number, durationSeconds: number): number {
  const ratio = Math.max(0, Math.min(1, x / CANVAS_WIDTH));
  return Math.round(ratio * durationSeconds);
}

/**
 * Maps an SVG y coordinate to an experience score (0–100).
 * y=0 (top) → score 100 (Want to Give Up); y=CANVAS_HEIGHT (bottom) → score 0 (Fluent).
 */
export function canvasYToScore(y: number): number {
  return Math.round(Math.max(0, Math.min(100, (1 - y / CANVAS_HEIGHT) * 100)));
}
