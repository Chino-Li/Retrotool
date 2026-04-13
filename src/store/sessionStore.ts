import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type {
  Anchor,
  CurveMode,
  ExportMode,
  SessionMetadata,
  SessionSettings,
  SessionState,
} from '../types/session';
import {
  calculateDurationSeconds,
  clampToWindow,
  formatTimestamp,
  parseTimestampToSeconds,
} from '../lib/time';

export interface SessionStore extends SessionState {
  setMetadata: (metadata: SessionMetadata) => void;
  setAnchors: (updater: (anchors: Anchor[]) => Anchor[]) => void;
  setCurveMode: (mode: CurveMode) => void;
  setExportMode: (mode: ExportMode) => void;
  setTimelineWindow: (startUtc: string, endUtc: string) => void;
  setActiveAnchorId: (anchorId: string | null) => void;
  reset: () => void;
}

const createDefaultMetadata = (): SessionMetadata => ({
  sessionDateUtc: '',
  participantId: '',
  taskDescription: '',
});

const createDefaultSettings = (): SessionSettings => ({
  curveMode: 'bezier',
  durationSeconds: 600,
  startTimestampUtc: '00:00:00',
  endTimestampUtc: '00:10:00',
});

const createInitialState = (): SessionState => ({
  metadata: createDefaultMetadata(),
  anchors: [],
  settings: createDefaultSettings(),
  activeAnchorId: null,
  exportMode: 'utc',
});

const normalizeAnchors = (
  anchors: Anchor[],
  startSeconds: number,
  durationSeconds: number
): Anchor[] =>
  anchors.map((anchor) => {
    const clampedRelative = Math.round(clampToWindow(anchor.relativeSecond, durationSeconds));
    const absoluteSeconds = startSeconds + clampedRelative;
    return {
      ...anchor,
      relativeSecond: clampedRelative,
      timestampUtc: formatTimestamp(absoluteSeconds),
    };
  });

export const useSessionStore = create<SessionStore>()(
  immer((set) => ({
    ...createInitialState(),
    setMetadata: (metadata) => {
      set((draft) => {
        draft.metadata = { ...metadata };
      });
    },
    setAnchors: (updater) => {
      set((draft) => {
        const snapshot = draft.anchors.map((anchor) => ({ ...anchor }));
        const updated = updater(snapshot).sort(
          (first, second) => first.relativeSecond - second.relativeSecond
        );
        const startSeconds = parseTimestampToSeconds(draft.settings.startTimestampUtc);
        draft.anchors = normalizeAnchors(updated, startSeconds, draft.settings.durationSeconds);
      });
    },
    setCurveMode: (mode) => {
      set((draft) => {
        draft.settings.curveMode = mode;
      });
    },
    setExportMode: (mode) => {
      set((draft) => {
        draft.exportMode = mode;
      });
    },
    setTimelineWindow: (startUtc, endUtc) => {
      set((draft) => {
        // calculateDurationSeconds must be called first — it throws if the window is invalid,
        // which prevents the draft mutations below from running on a bad range.
        const durationSeconds = calculateDurationSeconds(startUtc, endUtc);
        const newStartSeconds = parseTimestampToSeconds(startUtc);
        const newEndSeconds = parseTimestampToSeconds(endUtc);
        // Strategy 2: keep only anchors whose UTC timestamp falls within the new window.
        draft.anchors = draft.anchors.reduce<Anchor[]>((kept, anchor) => {
          const anchorSeconds = parseTimestampToSeconds(anchor.timestampUtc);
          if (anchorSeconds >= newStartSeconds && anchorSeconds <= newEndSeconds) {
            kept.push({ ...anchor, relativeSecond: anchorSeconds - newStartSeconds });
          }
          return kept;
        }, []);
        draft.settings.startTimestampUtc = startUtc;
        draft.settings.endTimestampUtc = endUtc;
        draft.settings.durationSeconds = durationSeconds;
      });
    },
    setActiveAnchorId: (anchorId) => {
      set((draft) => {
        draft.activeAnchorId = anchorId;
      });
    },
    reset: () => {
      set(() => createInitialState());
    },
  }))
);
