import { useMemo } from 'react';
import { CANVAS_WIDTH } from '../../lib/canvas';
import type { Anchor } from '../../types/session';

interface AnchorTableProps {
  anchors: Anchor[];
  onSelectAnchor: (id: string) => void;
}

export function AnchorTable({ anchors, onSelectAnchor }: AnchorTableProps) {
  const sorted = useMemo(
    () => [...anchors].sort((a, b) => a.relativeSecond - b.relativeSecond),
    [anchors]
  );

  if (anchors.length === 0) return null;

  return (
    <div
      style={{ width: `${CANVAS_WIDTH}px` }}
      className="mt-4 overflow-hidden rounded-xl border border-slate-200 text-xs"
    >
      <table className="w-full">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50">
            <th className="w-24 px-3 py-2 text-left font-medium text-slate-500">Time</th>
            <th className="w-16 px-3 py-2 text-left font-medium text-slate-500">Score</th>
            <th className="w-32 px-3 py-2 text-left font-medium text-slate-500">Title</th>
            <th className="px-3 py-2 text-left font-medium text-slate-500">Note</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((anchor, i) => {
            const scoreColor =
              anchor.experienceScore >= 70
                ? 'bg-emerald-100 text-emerald-700'
                : anchor.experienceScore >= 40
                  ? 'bg-amber-100 text-amber-700'
                  : 'bg-rose-100 text-rose-700';
            return (
              <tr
                key={anchor.id}
                className={`cursor-pointer hover:bg-slate-50 ${
                  i < sorted.length - 1 ? 'border-b border-slate-100' : ''
                }`}
                onClick={() => onSelectAnchor(anchor.id)}
              >
                <td className="px-3 py-2 font-mono text-slate-700">{anchor.timestampUtc}</td>
                <td className="px-3 py-2">
                  <span
                    className={`inline-block rounded px-1.5 py-0.5 font-medium tabular-nums ${scoreColor}`}
                  >
                    {anchor.experienceScore}
                  </span>
                </td>
                <td className="px-3 py-2 text-slate-700">{anchor.title || '—'}</td>
                <td className="px-3 py-2 text-slate-500">{anchor.note || '—'}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
