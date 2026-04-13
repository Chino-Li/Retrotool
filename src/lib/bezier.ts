import type { Anchor, CurveMode, ExperienceSample } from '../types/session';
import { formatTimestamp, parseTimestampToSeconds } from './time';

interface CurveOptions {
  durationSeconds: number;
  curveMode: CurveMode;
  startTimestampUtc: string;
}

export function sampleExperienceCurve(
  anchors: Anchor[],
  { durationSeconds, curveMode, startTimestampUtc }: CurveOptions
): ExperienceSample[] {
  if (anchors.length === 0 || durationSeconds <= 0) {
    return [];
  }

  const sorted = anchors.slice().sort((a, b) => a.relativeSecond - b.relativeSecond);
  const startSeconds = parseTimestampToSeconds(startTimestampUtc);

  const samples: ExperienceSample[] = [];
  for (let second = 0; second <= durationSeconds; second += 1) {
    const score = interpolateScore(sorted, second, curveMode);
    samples.push({
      timestampUtc: formatTimestamp(startSeconds + second),
      relativeSecond: second,
      experienceScore: Math.round(score),
    });
  }
  return samples;
}

function interpolateScore(anchors: Anchor[], second: number, mode: CurveMode): number {
  if (anchors.length === 1) {
    return anchors[0].experienceScore;
  }

  const aheadIndex = anchors.findIndex((anchor) => anchor.relativeSecond >= second);
  if (aheadIndex === -1) {
    return anchors[anchors.length - 1].experienceScore;
  }

  if (anchors[aheadIndex].relativeSecond === second || aheadIndex === 0) {
    return anchors[aheadIndex].experienceScore;
  }

  const previous = anchors[aheadIndex - 1];
  const next = anchors[aheadIndex];
  const ratio =
    (second - previous.relativeSecond) / (next.relativeSecond - previous.relativeSecond);

  if (mode === 'linear') {
    return lerp(previous.experienceScore, next.experienceScore, ratio);
  }

  // NOTE: The canvas renders a Catmull-Rom spline, but CSV export always uses linear
  // interpolation between anchors. True Bezier sampling for CSV is out of scope (spec §7).
  return lerp(previous.experienceScore, next.experienceScore, ratio);
}

function lerp(start: number, end: number, ratio: number) {
  return start + (end - start) * Math.max(0, Math.min(1, ratio));
}
