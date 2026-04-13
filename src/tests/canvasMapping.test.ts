import { describe, it, expect } from 'vitest';
import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  canvasXToRelativeSecond,
  canvasYToScore,
} from '../lib/canvas';

describe('canvasXToRelativeSecond', () => {
  it('maps x=0 to relativeSecond=0', () => {
    expect(canvasXToRelativeSecond(0, 600)).toBe(0);
  });

  it('maps x=CANVAS_WIDTH to durationSeconds', () => {
    expect(canvasXToRelativeSecond(CANVAS_WIDTH, 600)).toBe(600);
  });

  it('maps midpoint x to half of durationSeconds', () => {
    expect(canvasXToRelativeSecond(CANVAS_WIDTH / 2, 600)).toBe(300);
  });

  it('clamps negative x to 0', () => {
    expect(canvasXToRelativeSecond(-50, 600)).toBe(0);
  });

  it('clamps x beyond CANVAS_WIDTH to durationSeconds', () => {
    expect(canvasXToRelativeSecond(CANVAS_WIDTH + 100, 600)).toBe(600);
  });

  it('rounds to nearest whole second', () => {
    // x that maps to 1.4 seconds → rounds to 1
    const x = (1.4 / 600) * CANVAS_WIDTH;
    expect(canvasXToRelativeSecond(x, 600)).toBe(1);
    // x that maps to 1.6 seconds → rounds to 2
    const x2 = (1.6 / 600) * CANVAS_WIDTH;
    expect(canvasXToRelativeSecond(x2, 600)).toBe(2);
  });
});

describe('canvasYToScore', () => {
  it('maps y=0 (top) to score 100', () => {
    expect(canvasYToScore(0)).toBe(100);
  });

  it('maps y=CANVAS_HEIGHT (bottom) to score 0', () => {
    expect(canvasYToScore(CANVAS_HEIGHT)).toBe(0);
  });

  it('maps midpoint y to score 50', () => {
    expect(canvasYToScore(CANVAS_HEIGHT / 2)).toBe(50);
  });

  it('clamps negative y to score 100', () => {
    expect(canvasYToScore(-10)).toBe(100);
  });

  it('clamps y beyond CANVAS_HEIGHT to score 0', () => {
    expect(canvasYToScore(CANVAS_HEIGHT + 50)).toBe(0);
  });
});
