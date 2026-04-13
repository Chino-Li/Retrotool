import { render } from '@testing-library/react';
import { act } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import { ExperienceCurveCanvas } from '../components/curve/ExperienceCurveCanvas';
import { useSessionStore } from '../store/sessionStore';
import type { Anchor } from '../types/session';

function makeAnchor(id: string, relativeSecond: number, score: number): Anchor {
  return { id, timestampUtc: '00:05:00', relativeSecond, experienceScore: score, title: '', note: '' };
}

describe('ExperienceCurveCanvas rendering', () => {
  beforeEach(() => {
    act(() => { useSessionStore.getState().reset(); });
  });

  it('shows placeholder text when no anchors', () => {
    const { container } = render(<ExperienceCurveCanvas />);
    const svgText = container.querySelector('text');
    expect(svgText?.textContent).toContain('Click anywhere');
  });

  it('renders a circle (not placeholder) when exactly one anchor is present', () => {
    act(() => {
      useSessionStore.getState().setAnchors(() => [makeAnchor('a1', 300, 70)]);
    });
    const { container } = render(<ExperienceCurveCanvas />);
    const circles = container.querySelectorAll('circle');
    expect(circles.length).toBeGreaterThanOrEqual(1);
    const texts = Array.from(container.querySelectorAll('text'));
    const placeholder = texts.find((t) => t.textContent?.includes('Click anywhere'));
    expect(placeholder).toBeUndefined();
  });

  it('renders a curve path when two or more anchors are present', () => {
    act(() => {
      useSessionStore.getState().setAnchors(() => [
        makeAnchor('a1', 100, 80),
        makeAnchor('a2', 400, 50),
      ]);
    });
    const { container } = render(<ExperienceCurveCanvas />);
    const paths = container.querySelectorAll('path');
    expect(paths.length).toBeGreaterThanOrEqual(1);
  });
});
