import { CANVAS_WIDTH } from '../../lib/canvas';
import { formatTimestamp, parseTimestampToSeconds } from '../../lib/time';

interface TimelineAxisProps {
  durationSeconds: number;
  startTimestampUtc: string;
  tickIntervalSeconds?: number;
}

export function TimelineAxis({
  durationSeconds,
  startTimestampUtc,
  tickIntervalSeconds = 60,
}: TimelineAxisProps) {
  const startSeconds = parseTimestampToSeconds(startTimestampUtc);
  const ticks = createTicks(durationSeconds, tickIntervalSeconds);

  return (
    <div
      style={{
        width: `${CANVAS_WIDTH}px`,
        height: '28px',
        borderTop: '2px solid #6366f1',
        borderRight: '1px solid #e2e8f0',
        borderBottom: '1px solid #e2e8f0',
        borderLeft: '1px solid #e2e8f0',
      }}
      className="relative bg-slate-50 font-mono"
    >
      {ticks.map((second) => {
        const left = (second / durationSeconds) * CANVAS_WIDTH;
        return (
          <span
            key={second}
            style={{ left: `${left}px` }}
            className="absolute top-1.5 -translate-x-1/2 select-none text-[9px] text-slate-400"
          >
            {formatTimestamp(startSeconds + second)}
          </span>
        );
      })}
    </div>
  );
}

function createTicks(durationSeconds: number, interval: number) {
  if (durationSeconds <= 0 || interval <= 0) return [];
  const ticks: number[] = [];
  for (let second = 0; second <= durationSeconds; second += interval) {
    ticks.push(second);
  }
  if (ticks[ticks.length - 1] !== durationSeconds) {
    ticks.push(durationSeconds);
  }
  return ticks;
}
