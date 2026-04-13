import { useState } from 'react';
import { useSessionStore } from '../../store/sessionStore';
import { autoPadTimestamp, isValidTimestamp } from '../../lib/time';

type FieldKey = 'sessionDateUtc' | 'participantId' | 'taskDescription';

export function MetadataFields() {
  const metadata = useSessionStore((state) => state.metadata);
  const setMetadata = useSessionStore((state) => state.setMetadata);

  const [editing, setEditing] = useState<FieldKey | null>(null);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<string | null>(null);

  const startEdit = (key: FieldKey) => {
    setEditing(key);
    setDraft(metadata[key]);
    setError(null);
  };

  const commitEdit = () => {
    if (!editing) return;
    let value = draft;
    if (editing === 'sessionDateUtc') {
      value = autoPadTimestamp(draft);
      if (value && !isValidTimestamp(value)) {
        setError('Use HH:MM:SS format.');
        return;
      }
    }
    setMetadata({ ...metadata, [editing]: value });
    setEditing(null);
    setError(null);
  };

  const field = (key: FieldKey, label: string, multiline = false) => {
    const isActive = editing === key;
    return (
      <div className="grid gap-0.5">
        <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
          {label}
        </span>
        {isActive ? (
          multiline ? (
            <textarea
              autoFocus
              rows={2}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onBlur={commitEdit}
              className="w-full resize-none rounded border border-indigo-300 bg-white px-2 py-1 text-xs text-slate-900 focus:outline-none focus:ring focus:ring-indigo-300/40"
            />
          ) : (
            <input
              autoFocus
              type="text"
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                setError(null);
              }}
              onBlur={commitEdit}
              className={`w-full rounded border px-2 py-1 font-mono text-xs text-slate-900 focus:outline-none focus:ring ${
                key === 'sessionDateUtc' && error
                  ? 'border-rose-400 focus:ring-rose-200/40'
                  : 'border-indigo-300 focus:ring-indigo-300/40'
              }`}
            />
          )
        ) : (
          <button
            type="button"
            onClick={() => startEdit(key)}
            className="w-full border-b border-dashed border-slate-200 pb-0.5 text-left text-xs text-slate-700 hover:border-indigo-300 hover:text-indigo-700"
          >
            {metadata[key] || <span className="text-slate-400 italic">—</span>}
          </button>
        )}
        {isActive && key === 'sessionDateUtc' && error && (
          <span className="text-[10px] text-rose-500">{error}</span>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-3">
      {field('sessionDateUtc', 'Session Time (UTC)')}
      {field('participantId', 'Participant ID')}
      {field('taskDescription', 'Task Description', true)}
    </div>
  );
}
