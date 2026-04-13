import Papa from 'papaparse';
import type { Anchor, ExperienceSample, ExportMode, SessionMetadata } from '../types/session';

interface CsvExportPayload {
  metadata: SessionMetadata;
  samples: ExperienceSample[];
  exportMode: ExportMode;
}

export function serializeSessionToCsv({ metadata, samples, exportMode }: CsvExportPayload): string {
  const metadataRows = Object.entries(metadata).map(([key, value]) => ({ key, value }));
  const metadataCsv = Papa.unparse(metadataRows, {
    columns: ['key', 'value'],
    header: true,
  });

  const columns: (keyof ExperienceSample)[] =
    exportMode === 'utc'
      ? ['timestampUtc', 'experienceScore']
      : ['relativeSecond', 'experienceScore'];

  const sampleCsv = Papa.unparse(samples, { columns, header: true });

  return `${metadataCsv}\n\n${sampleCsv}`;
}

export function serializeAnchorsToCsv(anchors: Anchor[]): string {
  const rows = anchors
    .slice()
    .sort((a, b) => a.relativeSecond - b.relativeSecond)
    .map((a) => ({
      relativeSecond: a.relativeSecond,
      experienceScore: a.experienceScore,
      title: a.title,
      note: a.note,
    }));
  return Papa.unparse(rows, { columns: ['relativeSecond', 'experienceScore', 'title', 'note'], header: true });
}

export function downloadCsv(filename: string, csvContent: string) {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
