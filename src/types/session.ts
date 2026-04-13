export type CurveMode = 'bezier' | 'linear';
export type ExportMode = 'utc' | 'relative' | 'anchors';

export interface SessionMetadata {
  sessionDateUtc: string;
  participantId: string;
  taskDescription: string;
}

export interface Anchor {
  id: string;
  timestampUtc: string;
  relativeSecond: number;
  title: string;
  note: string;
  experienceScore: number;
}

export interface ExperienceSample {
  timestampUtc: string;
  relativeSecond: number;
  experienceScore: number;
}

export interface SessionSettings {
  curveMode: CurveMode;
  durationSeconds: number;
  startTimestampUtc: string;
  endTimestampUtc: string;
}

export interface SessionState {
  metadata: SessionMetadata;
  anchors: Anchor[];
  settings: SessionSettings;
  activeAnchorId: string | null;
  exportMode: ExportMode;
}
