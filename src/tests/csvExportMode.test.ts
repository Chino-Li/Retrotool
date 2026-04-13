import { describe, it, expect } from 'vitest';
import { serializeSessionToCsv } from '../lib/csv';
import type { ExperienceSample, SessionMetadata } from '../types/session';

const metadata: SessionMetadata = {
  sessionDateUtc: '09:00:00',
  participantId: 'P-001',
  taskDescription: 'checkout flow',
};

const samples: ExperienceSample[] = [
  { timestampUtc: '09:00:00', relativeSecond: 0, experienceScore: 60 },
  { timestampUtc: '09:00:01', relativeSecond: 1, experienceScore: 62 },
];

describe('serializeSessionToCsv', () => {
  it('utc mode includes timestampUtc column header', () => {
    const csv = serializeSessionToCsv({ metadata, samples, exportMode: 'utc' });
    expect(csv).toContain('timestampUtc');
  });

  it('utc mode includes actual UTC timestamps in data rows', () => {
    const csv = serializeSessionToCsv({ metadata, samples, exportMode: 'utc' });
    expect(csv).toContain('09:00:00');
    expect(csv).toContain('09:00:01');
  });

  it('utc mode does not include relativeSecond column header', () => {
    const csv = serializeSessionToCsv({ metadata, samples, exportMode: 'utc' });
    expect(csv).not.toContain('relativeSecond');
  });

  it('relative mode includes relativeSecond column header', () => {
    const csv = serializeSessionToCsv({ metadata, samples, exportMode: 'relative' });
    expect(csv).toContain('relativeSecond');
  });

  it('relative mode does not include timestampUtc column header', () => {
    const csv = serializeSessionToCsv({ metadata, samples, exportMode: 'relative' });
    expect(csv).not.toContain('timestampUtc');
  });

  it('relative mode includes integer second values', () => {
    const csv = serializeSessionToCsv({ metadata, samples, exportMode: 'relative' });
    const lines = csv.split('\n');
    const relativeLines = lines.filter((l) => /^\d+,\d+$/.test(l.trim()));
    expect(relativeLines.length).toBeGreaterThanOrEqual(2);
  });
});
