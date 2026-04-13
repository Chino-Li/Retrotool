import type { Anchor } from '../types/session';
import { useSessionStore } from '../store/sessionStore';
import { clampToWindow, formatTimestamp, parseTimestampToSeconds } from '../lib/time';

export interface AnchorValidationResult {
  ok: boolean;
  error?: string;
}

export function validateAnchorTimestamp(
  candidate: Anchor,
  anchors: Anchor[],
  durationSeconds: number
): AnchorValidationResult {
  if (candidate.relativeSecond < 0 || candidate.relativeSecond > durationSeconds) {
    return { ok: false, error: 'Anchor must be inside the session window.' };
  }

  const duplicate = anchors.some(
    (anchor) => anchor.id !== candidate.id && anchor.relativeSecond === candidate.relativeSecond
  );
  if (duplicate) {
    return {
      ok: false,
      error: 'Another anchor already exists at this second. Adjust the timestamp.',
    };
  }

  if (candidate.experienceScore < 0 || candidate.experienceScore > 100) {
    return { ok: false, error: 'Experience score must be between 0 and 100.' };
  }

  return { ok: true };
}

export function useAnchorActions() {
  const anchors = useSessionStore((state) => state.anchors);
  const durationSeconds = useSessionStore((state) => state.settings.durationSeconds);
  const startTimestampUtc = useSessionStore((state) => state.settings.startTimestampUtc);
  const setAnchors = useSessionStore((state) => state.setAnchors);

  const startSeconds = parseTimestampToSeconds(startTimestampUtc);

  const normalize = (anchor: Anchor): Anchor => {
    const relativeSecond = Math.round(clampToWindow(anchor.relativeSecond, durationSeconds));
    return {
      ...anchor,
      relativeSecond,
      timestampUtc: formatTimestamp(startSeconds + relativeSecond),
    };
  };

  const addAnchor = (anchor: Anchor) => {
    const candidate = normalize(anchor);
    const result = validateAnchorTimestamp(candidate, anchors, durationSeconds);
    if (!result.ok) {
      throw new Error(result.error);
    }
    setAnchors((current) => [...current, candidate]);
  };

  const updateAnchor = (anchor: Anchor) => {
    const candidate = normalize(anchor);
    const result = validateAnchorTimestamp(candidate, anchors, durationSeconds);
    if (!result.ok) {
      throw new Error(result.error);
    }
    setAnchors((current) => current.map((item) => (item.id === candidate.id ? candidate : item)));
  };

  const removeAnchor = (anchorId: string) => {
    setAnchors((current) => current.filter((item) => item.id !== anchorId));
  };

  return { anchors, durationSeconds, startTimestampUtc, addAnchor, updateAnchor, removeAnchor };
}
