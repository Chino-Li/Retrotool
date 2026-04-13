import { type FocusEvent, type FormEvent, useEffect, useMemo, useState } from 'react';
import {
  autoPadTimestamp,
  calculateDurationSeconds,
  isValidTimestamp,
  parseTimestampToSeconds,
} from '../../lib/time';
import { useSessionStore } from '../../store/sessionStore';
import type { Anchor } from '../../types/session';

function anchorsOutsideWindow(anchors: Anchor[], startUtc: string, endUtc: string): Anchor[] {
  try {
    const s = parseTimestampToSeconds(startUtc);
    const e = parseTimestampToSeconds(endUtc);
    return anchors.filter((a) => {
      const t = parseTimestampToSeconds(a.timestampUtc);
      return t < s || t > e;
    });
  } catch {
    return [];
  }
}

export function TimelineWindow() {
  const settings = useSessionStore((state) => state.settings);
  const anchors = useSessionStore((state) => state.anchors);
  const setTimelineWindow = useSessionStore((state) => state.setTimelineWindow);

  const [start, setStart] = useState(settings.startTimestampUtc);
  const [end, setEnd] = useState(settings.endTimestampUtc);
  const [error, setError] = useState<string | null>(null);
  const [pendingStart, setPendingStart] = useState<string | null>(null);
  const [pendingEnd, setPendingEnd] = useState<string | null>(null);

  useEffect(() => {
    setStart(settings.startTimestampUtc);
    setEnd(settings.endTimestampUtc);
  }, [settings.startTimestampUtc, settings.endTimestampUtc]);

  const duration = useMemo(() => {
    try {
      const s = calculateDurationSeconds(start, end);
      return `${Math.floor(s / 60)}m ${s % 60}s`;
    } catch {
      return 'Invalid';
    }
  }, [start, end]);

  const invalid = !isValidTimestamp(start) || !isValidTimestamp(end);

  const handleBlur = (setter: (v: string) => void) => (e: FocusEvent<HTMLInputElement>) => {
    setter(autoPadTimestamp(e.target.value));
  };

  const handleApply = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      const affected = anchorsOutsideWindow(anchors, start, end);
      if (affected.length > 0) {
        setPendingStart(start);
        setPendingEnd(end);
      } else {
        setTimelineWindow(start, end);
        setError(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update timeline window');
    }
  };

  const confirmApply = () => {
    if (!pendingStart || !pendingEnd) return;
    try {
      setTimelineWindow(pendingStart, pendingEnd);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update timeline window');
    } finally {
      setPendingStart(null);
      setPendingEnd(null);
    }
  };

  const affected =
    pendingStart && pendingEnd ? anchorsOutsideWindow(anchors, pendingStart, pendingEnd) : [];

  return (
    <>
      <form onSubmit={handleApply} className="space-y-2">
        <div className="grid gap-1">
          <label
            className="text-[10px] font-semibold uppercase tracking-widest text-slate-400"
            htmlFor="tw-start"
          >
            Start (UTC)
          </label>
          <input
            id="tw-start"
            type="text"
            inputMode="numeric"
            value={start}
            onChange={(e) => setStart(e.target.value)}
            onBlur={handleBlur(setStart)}
            placeholder="00:00:00"
            className={`w-full rounded-lg border px-2 py-1.5 font-mono text-xs focus:outline-none focus:ring ${
              !isValidTimestamp(start)
                ? 'border-rose-400 focus:ring-rose-200/40'
                : 'border-slate-200 focus:ring-indigo-300/40'
            }`}
          />
        </div>
        <div className="grid gap-1">
          <label
            className="text-[10px] font-semibold uppercase tracking-widest text-slate-400"
            htmlFor="tw-end"
          >
            End (UTC)
          </label>
          <input
            id="tw-end"
            type="text"
            inputMode="numeric"
            value={end}
            onChange={(e) => setEnd(e.target.value)}
            onBlur={handleBlur(setEnd)}
            placeholder="00:10:00"
            className={`w-full rounded-lg border px-2 py-1.5 font-mono text-xs focus:outline-none focus:ring ${
              !isValidTimestamp(end)
                ? 'border-rose-400 focus:ring-rose-200/40'
                : 'border-slate-200 focus:ring-indigo-300/40'
            }`}
          />
        </div>
        <div className="flex justify-between text-[10px] text-slate-500">
          <span className="uppercase tracking-widest">Duration</span>
          <span className="font-medium text-indigo-600">{duration}</span>
        </div>
        {error && <p className="text-[10px] text-rose-500">{error}</p>}
        <button
          type="submit"
          disabled={invalid}
          className="w-full rounded-lg bg-indigo-600 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
        >
          Apply
        </button>
      </form>

      {/* Confirmation dialog */}
      {pendingStart && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
          <div className="w-72 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl">
            <p className="mb-4 text-sm text-slate-700">
              Applying this window will remove{' '}
              <strong>
                {affected.length} anchor{affected.length !== 1 ? 's' : ''}
              </strong>{' '}
              outside the new range. Continue?
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setPendingStart(null);
                  setPendingEnd(null);
                }}
                className="rounded border border-slate-200 px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmApply}
                className="rounded bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
