import { format } from 'date-fns';
import { useState } from 'react';
import { useSessionStore } from '../../store/sessionStore';
import { serializeSessionToCsv, serializeAnchorsToCsv, downloadCsv } from '../../lib/csv';
import { sampleExperienceCurve } from '../../lib/bezier';
import type { ExportMode } from '../../types/session';

function buildFilename(participantId: string, sessionDateUtc: string) {
  const safeId = participantId ? participantId.replace(/[^a-zA-Z0-9-_]/g, '_') : 'participant';
  // sessionDateUtc is a HH:MM:SS time string (session start time), not a calendar date
  const sessionTime =
    sessionDateUtc && /^\d{2}:\d{2}:\d{2}$/.test(sessionDateUtc)
      ? sessionDateUtc.replace(/:/g, '-')
      : format(new Date(), 'HH-mm-ss');
  const dateStamp = format(new Date(), 'yyyyMMdd');
  return `retro-interview_${safeId}_${dateStamp}_${sessionTime}.csv`;
}

export function ExportPanel() {
  const metadata = useSessionStore((state) => state.metadata);
  const anchors = useSessionStore((state) => state.anchors);
  const durationSeconds = useSessionStore((state) => state.settings.durationSeconds);
  const curveMode = useSessionStore((state) => state.settings.curveMode);
  const startTimestampUtc = useSessionStore((state) => state.settings.startTimestampUtc);
  const exportMode = useSessionStore((state) => state.exportMode);
  const setExportMode = useSessionStore((state) => state.setExportMode);

  const [error, setError] = useState<string | null>(null);

  const canExport = exportMode === 'anchors' ? anchors.length >= 1 : anchors.length >= 2;

  const handleDownload = () => {
    setError(null);
    try {
      let csv: string;
      if (exportMode === 'anchors') {
        csv = serializeAnchorsToCsv(anchors);
      } else {
        const samples = sampleExperienceCurve(anchors, { durationSeconds, curveMode, startTimestampUtc });
        csv = serializeSessionToCsv({ metadata, samples, exportMode });
      }
      const base = buildFilename(metadata.participantId, metadata.sessionDateUtc);
      const filename = exportMode === 'anchors' ? base.replace('.csv', '_anchors.csv') : base;
      downloadCsv(filename, csv);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed');
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-1">
        {(['utc', 'relative', 'anchors'] as ExportMode[]).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setExportMode(m)}
            className={`flex-1 rounded py-1 text-[10px] font-semibold uppercase tracking-widest transition ${
              exportMode === m
                ? 'bg-indigo-600 text-white'
                : 'border border-slate-200 text-slate-500 hover:border-indigo-300 hover:text-indigo-600'
            }`}
          >
            {m === 'utc' ? 'UTC' : m === 'relative' ? 'Relative' : 'Anchors'}
          </button>
        ))}
      </div>
      {!canExport && (
        <p className="text-[10px] italic text-slate-400">
          {exportMode === 'anchors' ? 'Need at least 1 anchor to export.' : 'Need at least 2 anchors to export.'}
        </p>
      )}
      {error && <p className="text-[10px] text-rose-500">{error}</p>}
      <button
        type="button"
        disabled={!canExport}
        onClick={handleDownload}
        className="w-full rounded-lg bg-slate-900 py-2 text-xs font-semibold text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
      >
        Download CSV
      </button>
    </div>
  );
}
