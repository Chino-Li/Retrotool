import { useEffect, useState } from 'react';
import type { Anchor } from '../../types/session';
import {
  autoPadTimestamp,
  clampToWindow,
  isValidTimestamp,
  parseTimestampToSeconds,
} from '../../lib/time';

export interface AnchorDialogProps {
  mode: 'create' | 'edit';
  anchorId: string;
  initialTimestampUtc: string;
  initialScore: number;
  initialTitle: string;
  initialNote: string;
  startSeconds: number;
  durationSeconds: number;
  existingAnchors: Anchor[];
  onSave: (anchor: Anchor) => void;
  onCancel: () => void;
  onDelete?: () => void;
}

export function AnchorDialog({
  mode,
  anchorId,
  initialTimestampUtc,
  initialScore,
  initialTitle,
  initialNote,
  startSeconds,
  durationSeconds,
  existingAnchors,
  onSave,
  onCancel,
  onDelete,
}: AnchorDialogProps) {
  const [timestampUtc, setTimestampUtc] = useState(initialTimestampUtc);
  const [score, setScore] = useState(initialScore);
  const [title, setTitle] = useState(initialTitle);
  const [note, setNote] = useState(initialNote);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setTimestampUtc(initialTimestampUtc);
    setScore(initialScore);
    setTitle(initialTitle);
    setNote(initialNote);
    setError(null);
  }, [initialTimestampUtc, initialScore, initialTitle, initialNote]);

  const handleTimestampBlur = () => {
    const padded = autoPadTimestamp(timestampUtc);
    setTimestampUtc(padded);
  };

  const validate = (): string | null => {
    const padded = autoPadTimestamp(timestampUtc);
    if (!padded) return 'Timestamp is required.';
    if (!isValidTimestamp(padded)) return 'Use HH:MM:SS format.';
    const anchorSeconds = parseTimestampToSeconds(padded);
    const relativeSecond = anchorSeconds - startSeconds;
    if (relativeSecond < 0 || relativeSecond > durationSeconds) {
      return 'Timestamp is outside the session window.';
    }
    const duplicate = existingAnchors.some(
      (a) =>
        a.id !== anchorId &&
        Math.round(a.relativeSecond) === Math.round(clampToWindow(relativeSecond, durationSeconds))
    );
    if (duplicate) return 'Another anchor already exists at this second.';
    return null;
  };

  const handleSave = () => {
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }
    const padded = autoPadTimestamp(timestampUtc);
    const anchorSeconds = parseTimestampToSeconds(padded);
    const relativeSecond = Math.round(clampToWindow(anchorSeconds - startSeconds, durationSeconds));
    onSave({
      id: anchorId,
      timestampUtc: padded,
      relativeSecond,
      title,
      note,
      experienceScore: score,
    });
  };

  return (
    <div className="w-72 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <h3 className="mb-4 text-sm font-semibold text-slate-900">
          {mode === 'create' ? 'New Anchor' : 'Edit Anchor'}
        </h3>

        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700" htmlFor="ad-title">
              Title
            </label>
            <input
              id="ad-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none focus:ring focus:ring-indigo-300/40"
              placeholder="Optional"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700" htmlFor="ad-timestamp">
              Timestamp (UTC)
            </label>
            <input
              id="ad-timestamp"
              type="text"
              inputMode="numeric"
              value={timestampUtc}
              onChange={(e) => {
                setTimestampUtc(e.target.value);
                setError(null);
              }}
              onBlur={handleTimestampBlur}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-indigo-400 focus:outline-none focus:ring focus:ring-indigo-300/40"
              placeholder="HH:MM:SS"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700" htmlFor="ad-score">
              Experience Score
            </label>
            <div className="flex items-center gap-3">
              <input
                id="ad-score"
                type="range"
                min={0}
                max={100}
                value={score}
                onChange={(e) => setScore(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer accent-indigo-500"
              />
              <span className="w-10 text-right text-sm tabular-nums text-slate-700">{score}</span>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700" htmlFor="ad-note">
              Note
            </label>
            <textarea
              id="ad-note"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none focus:ring focus:ring-indigo-300/40"
              placeholder="Optional"
            />
          </div>

          {error && <p className="text-xs text-rose-600">{error}</p>}
        </div>

        <div className="mt-5 flex items-center justify-between">
          <div>
            {mode === 'edit' && onDelete && (
              <button
                type="button"
                onClick={onDelete}
                className="rounded border border-rose-200 px-3 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
              >
                Delete
              </button>
            )}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="rounded border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="rounded bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Save
            </button>
          </div>
        </div>
      </div>
  );
}
