import { useMemo } from 'react';
import { useSessionStore } from '../../store/sessionStore';

export function AnchorList() {
  const anchors = useSessionStore((state) => state.anchors);
  const activeAnchorId = useSessionStore((state) => state.activeAnchorId);
  const setActiveAnchorId = useSessionStore((state) => state.setActiveAnchorId);

  const sorted = useMemo(
    () => anchors.slice().sort((a, b) => a.relativeSecond - b.relativeSecond),
    [anchors]
  );

  if (sorted.length === 0) {
    return <p className="text-[10px] italic text-slate-400">Click the canvas to add anchors.</p>;
  }

  return (
    <ul className="space-y-1">
      {sorted.map((anchor) => {
        const isActive = activeAnchorId === anchor.id;
        return (
          <li key={anchor.id}>
            <button
              type="button"
              onClick={() => setActiveAnchorId(anchor.id)}
              className={`flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left transition ${
                isActive ? 'bg-indigo-50 ring-1 ring-indigo-200' : 'hover:bg-slate-50'
              }`}
            >
              <span className="font-mono text-[10px] text-slate-500">{anchor.timestampUtc}</span>
              <span
                className={`ml-2 rounded-full px-1.5 py-0.5 text-[9px] font-semibold ${
                  anchor.experienceScore >= 70
                    ? 'bg-emerald-100 text-emerald-700'
                    : anchor.experienceScore >= 40
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-rose-100 text-rose-700'
                }`}
              >
                {anchor.experienceScore}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
