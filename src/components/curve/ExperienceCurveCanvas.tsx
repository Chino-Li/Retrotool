import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { nanoid } from 'nanoid/non-secure';
import { curveCatmullRom, line } from 'd3-shape';
import { useSessionStore } from '../../store/sessionStore';
import { useAnchorActions } from '../../hooks/useAnchors';
import { formatTimestamp, parseTimestampToSeconds } from '../../lib/time';
import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  canvasXToRelativeSecond,
  canvasYToScore,
} from '../../lib/canvas';
import { AnchorDialog } from './AnchorDialog';
import { TimelineAxis } from '../timeline/TimelineAxis';
import { AnchorTable } from './AnchorTable';
import type { Anchor } from '../../types/session';

const AXIS_LABELS = ['Want to Give Up', 'Serious Struggle', 'Minor Friction', 'Fluent Operation'];
const DOT_RADIUS = 6;
const HIT_RADIUS = 12;

interface CurvePoint {
  x: number;
  y: number;
  anchorId: string;
}

interface DialogState {
  mode: 'create' | 'edit';
  anchorId: string;
  initialTimestampUtc: string;
  initialScore: number;
  initialTitle: string;
  initialNote: string;
}

interface DragState {
  anchorId: string;
  originalAnchor: Anchor;
  currentX: number;
  currentY: number;
  startX: number;
  startY: number;
}

export function ExperienceCurveCanvas() {
  const anchors = useSessionStore((state) => state.anchors);
  const curveMode = useSessionStore((state) => state.settings.curveMode);
  const setCurveMode = useSessionStore((state) => state.setCurveMode);
  const durationSeconds = useSessionStore((state) => state.settings.durationSeconds);
  const startTimestampUtc = useSessionStore((state) => state.settings.startTimestampUtc);
  const activeAnchorId = useSessionStore((state) => state.activeAnchorId);
  const setActiveAnchorId = useSessionStore((state) => state.setActiveAnchorId);
  const { addAnchor, updateAnchor, removeAnchor } = useAnchorActions();
  // startTimestampUtc is always valid because setTimelineWindow validates it before writing to the store.
  const startSeconds = parseTimestampToSeconds(startTimestampUtc);

  const [hoverPos, setHoverPos] = useState<{ x: number; y: number } | null>(null);
  const [dialogState, setDialogState] = useState<DialogState | null>(null);
  const [dragging, setDragging] = useState<DragState | null>(null);
  const [previewPoint, setPreviewPoint] = useState<{ x: number; y: number } | null>(null);
  const [dialogFixedPos, setDialogFixedPos] = useState<{ left: number; top: number } | null>(null);

  // Recompute dialog position whenever it opens, anchored to the SVG's right edge
  useEffect(() => {
    if (dialogState && svgRef.current) {
      const rect = svgRef.current.getBoundingClientRect();
      setDialogFixedPos({ left: rect.right + 16, top: rect.top });
    }
  }, [dialogState]);
  const svgRef = useRef<SVGSVGElement>(null);
  const hasDraggedRef = useRef(false);
  const dragJustCompletedRef = useRef(false); // prevents handleClick from firing after a drag drop

  // Sync with sidebar list selection: open edit dialog when activeAnchorId changes
  useEffect(() => {
    if (!activeAnchorId) return;
    const anchor = anchors.find((a) => a.id === activeAnchorId);
    if (!anchor) {
      setActiveAnchorId(null);
      return;
    }
    setDialogState({
      mode: 'edit',
      anchorId: anchor.id,
      initialTimestampUtc: anchor.timestampUtc,
      initialScore: anchor.experienceScore,
      initialTitle: anchor.title,
      initialNote: anchor.note,
    });
  }, [activeAnchorId, anchors, setActiveAnchorId]);

  const closeDialog = useCallback(() => {
    setDialogState(null);
    setActiveAnchorId(null);
    setPreviewPoint(null);
  }, [setActiveAnchorId]);

  const points = useMemo<CurvePoint[]>(
    () =>
      anchors
        .slice()
        .sort((a, b) => a.relativeSecond - b.relativeSecond)
        .map((anchor) => ({
          anchorId: anchor.id,
          x: (anchor.relativeSecond / durationSeconds) * CANVAS_WIDTH,
          y: CANVAS_HEIGHT - (anchor.experienceScore / 100) * CANVAS_HEIGHT,
        })),
    [anchors, durationSeconds]
  );

  const displayPoints = useMemo<CurvePoint[]>(() => {
    if (!dragging) return points;
    return points.map((p) =>
      p.anchorId === dragging.anchorId ? { ...p, x: dragging.currentX, y: dragging.currentY } : p
    );
  }, [points, dragging]);

  const { pathData, areaPath } = useMemo(() => {
    if (displayPoints.length < 2) return { pathData: '', areaPath: '' };
    const generator =
      curveMode === 'bezier'
        ? line<CurvePoint>().curve(curveCatmullRom.alpha(0.5))
        : line<CurvePoint>();
    const serialized = generator.x((p) => p.x).y((p) => p.y)(displayPoints);
    if (!serialized) return { pathData: '', areaPath: '' };
    const firstX = displayPoints[0].x;
    const lastX = displayPoints[displayPoints.length - 1].x;
    const closedPath = `${serialized} L ${lastX} ${CANVAS_HEIGHT} L ${firstX} ${CANVAS_HEIGHT} Z`;
    return { pathData: serialized, areaPath: closedPath };
  }, [curveMode, displayPoints]);

  const getClientCoords = useCallback((clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * CANVAS_WIDTH,
      y: ((clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
    };
  }, []);

  const findNearAnchor = useCallback(
    (x: number, y: number): CurvePoint | null =>
      points.find((p) => Math.hypot(p.x - x, p.y - y) <= HIT_RADIUS) ?? null,
    [points]
  );

  const handleAnchorMouseDown = useCallback(
    (e: React.MouseEvent<SVGCircleElement>, anchorId: string) => {
      e.stopPropagation();
      e.preventDefault();
      const anchor = anchors.find((a) => a.id === anchorId);
      if (!anchor) return;
      const { x, y } = getClientCoords(e.clientX, e.clientY);
      hasDraggedRef.current = false;
      setDragging({
        anchorId,
        originalAnchor: anchor,
        currentX: x,
        currentY: y,
        startX: x,
        startY: y,
      });
    },
    [anchors, getClientCoords]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<SVGSVGElement>) => {
      const { x, y } = getClientCoords(e.clientX, e.clientY);
      if (dragging) {
        if (!hasDraggedRef.current && Math.hypot(x - dragging.startX, y - dragging.startY) > 5) {
          hasDraggedRef.current = true;
        }
        setDragging((d) => d && { ...d, currentX: x, currentY: y });
      } else {
        setHoverPos({ x, y });
      }
    },
    [dragging, getClientCoords]
  );

  const handleMouseLeave = useCallback(() => {
    if (dragging) {
      setDragging(null);
    }
    setHoverPos(null);
  }, [dragging]);

  const handleMouseUp = useCallback(
    (e: React.MouseEvent<SVGSVGElement>) => {
      if (!dragging) return;
      if (hasDraggedRef.current) {
        dragJustCompletedRef.current = true;
        const { x, y } = getClientCoords(e.clientX, e.clientY);
        const relativeSecond = canvasXToRelativeSecond(x, durationSeconds);
        const score = canvasYToScore(y);
        const timestampUtc = formatTimestamp(startSeconds + relativeSecond);
        setDialogState({
          mode: 'edit',
          anchorId: dragging.anchorId,
          initialTimestampUtc: timestampUtc,
          initialScore: score,
          initialTitle: dragging.originalAnchor.title,
          initialNote: dragging.originalAnchor.note,
        });
      }
      setDragging(null);
      setHoverPos(null);
    },
    [dragging, getClientCoords, durationSeconds, startSeconds]
  );

  const handleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (dragJustCompletedRef.current) {
      dragJustCompletedRef.current = false;
      return;
    }
    if (dialogState !== null) return;
    const { x, y } = getClientCoords(e.clientX, e.clientY);
    const nearby = findNearAnchor(x, y);
    if (nearby) {
      const anchor = anchors.find((a) => a.id === nearby.anchorId);
      if (!anchor) return;
      setDialogState({
        mode: 'edit',
        anchorId: anchor.id,
        initialTimestampUtc: anchor.timestampUtc,
        initialScore: anchor.experienceScore,
        initialTitle: anchor.title,
        initialNote: anchor.note,
      });
      return;
    }
    const relativeSecond = canvasXToRelativeSecond(x, durationSeconds);
    const score = canvasYToScore(y);
    const timestampUtc = formatTimestamp(startSeconds + relativeSecond);
    setPreviewPoint({ x, y });
    setDialogState({
      mode: 'create',
      anchorId: nanoid(),
      initialTimestampUtc: timestampUtc,
      initialScore: score,
      initialTitle: '',
      initialNote: '',
    });
  };

  const handleSave = (anchor: Anchor) => {
    try {
      if (dialogState?.mode === 'create') {
        addAnchor(anchor);
      } else {
        updateAnchor(anchor);
      }
      closeDialog();
    } catch {
      // useAnchorActions throws on validation failure — dialog stays open
    }
  };

  const handleDelete = () => {
    if (dialogState?.anchorId) {
      removeAnchor(dialogState.anchorId);
      closeDialog();
    }
  };

  const hoverRelative = hoverPos ? canvasXToRelativeSecond(hoverPos.x, durationSeconds) : null;
  const hoverScore = hoverPos ? canvasYToScore(hoverPos.y) : null;
  const hoverTimestamp =
    hoverRelative !== null ? formatTimestamp(startSeconds + hoverRelative) : null;

  return (
    <>
      <div className="flex items-center justify-end mb-2">
        <div className="flex gap-2">
          {(['bezier', 'linear'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setCurveMode(m)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium capitalize transition-colors ${
                curveMode === m
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-300 text-slate-600 hover:border-indigo-400 hover:text-indigo-600'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-4 items-start">
        <YAxis />
        <div>
          <svg
            ref={svgRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            viewBox={`0 0 ${CANVAS_WIDTH} ${CANVAS_HEIGHT}`}
            className="block rounded-t-2xl border border-b-0 border-slate-200 bg-white"
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            onMouseUp={handleMouseUp}
            onClick={handleClick}
            style={{ cursor: dragging ? 'grabbing' : 'crosshair' }}
          >
            <defs>
              <linearGradient id="curve-fill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="rgba(99,102,241,0.25)" />
                <stop offset="100%" stopColor="rgba(99,102,241,0.04)" />
              </linearGradient>
            </defs>

            {/* Horizontal grid lines */}
            {[0.25, 0.5, 0.75].map((ratio) => (
              <line
                key={ratio}
                x1={0}
                y1={ratio * CANVAS_HEIGHT}
                x2={CANVAS_WIDTH}
                y2={ratio * CANVAS_HEIGHT}
                stroke="#f1f5f9"
                strokeWidth={1}
              />
            ))}

            {/* Case 1: no anchors — placeholder */}
            {points.length === 0 && (
              <text
                x="50%"
                y="50%"
                dominantBaseline="middle"
                textAnchor="middle"
                fill="#94a3b8"
                fontSize={13}
              >
                Click anywhere to place the first anchor
              </text>
            )}

            {/* Case 2: single anchor — dot only, no path */}
            {points.length === 1 && (
              <circle
                cx={displayPoints[0].x}
                cy={displayPoints[0].y}
                r={DOT_RADIUS}
                fill="#22d3ee"
                stroke="#0f172a"
                strokeWidth={2}
                style={{ cursor: 'grab' }}
                onMouseDown={(e) => handleAnchorMouseDown(e, points[0].anchorId)}
              />
            )}

            {/* Case 3: two or more anchors — full curve + dots */}
            {points.length >= 2 && (
              <>
                <path d={areaPath} fill="url(#curve-fill)" />
                <path d={pathData} fill="none" stroke="#6366f1" strokeWidth={2.5} />
                {displayPoints.map((point) => (
                  <circle
                    key={point.anchorId}
                    cx={point.x}
                    cy={point.y}
                    r={DOT_RADIUS}
                    fill="#22d3ee"
                    stroke="#0f172a"
                    strokeWidth={2}
                    style={{ cursor: 'grab' }}
                    onMouseDown={(e) => handleAnchorMouseDown(e, point.anchorId)}
                  />
                ))}
              </>
            )}

            {/* Preview dot — pending anchor while create dialog is open */}
            {previewPoint && (
              <circle
                cx={previewPoint.x}
                cy={previewPoint.y}
                r={DOT_RADIUS}
                fill="#22d3ee"
                stroke="#6366f1"
                strokeWidth={2}
                strokeDasharray="3 2"
                opacity={0.7}
                style={{ pointerEvents: 'none' }}
              />
            )}

            {/* Hover ghost dot — only when not hovering near an existing anchor */}
            {hoverPos && !dragging && !findNearAnchor(hoverPos.x, hoverPos.y) && (
              <circle
                cx={hoverPos.x}
                cy={hoverPos.y}
                r={DOT_RADIUS}
                fill="#6366f1"
                opacity={0.35}
                style={{ pointerEvents: 'none' }}
              />
            )}

            {/* Hover crosshair */}
            {hoverPos && !dragging && (
              <>
                <line
                  x1={hoverPos.x}
                  y1={0}
                  x2={hoverPos.x}
                  y2={CANVAS_HEIGHT}
                  stroke="#f59e0b"
                  strokeWidth={1}
                  strokeDasharray="4 3"
                  opacity={0.6}
                />
                <line
                  x1={0}
                  y1={hoverPos.y}
                  x2={CANVAS_WIDTH}
                  y2={hoverPos.y}
                  stroke="#f59e0b"
                  strokeWidth={1}
                  strokeDasharray="4 3"
                  opacity={0.6}
                />
                {(() => {
                  const rectX = Math.min(hoverPos.x + 8, CANVAS_WIDTH - 130);
                  const rectCenterX = rectX + 61;
                  const textY = Math.max(hoverPos.y - 12, 18);
                  return (
                    <>
                      <rect
                        x={rectX}
                        y={Math.max(hoverPos.y - 26, 4)}
                        width={122}
                        height={20}
                        rx={4}
                        fill="#0f172a"
                        opacity={0.85}
                      />
                      <text
                        x={rectCenterX}
                        y={textY}
                        textAnchor="middle"
                        fill="white"
                        fontSize={10}
                      >
                        {hoverTimestamp} · score {hoverScore}
                      </text>
                    </>
                  );
                })()}
              </>
            )}
          </svg>
          <TimelineAxis durationSeconds={durationSeconds} startTimestampUtc={startTimestampUtc} />
          <AnchorTable anchors={anchors} onSelectAnchor={setActiveAnchorId} />
        </div>
      </div>

      {dialogState && dialogFixedPos && (
        <div style={{ position: 'fixed', left: dialogFixedPos.left, top: dialogFixedPos.top, zIndex: 50 }}>
          <AnchorDialog
            mode={dialogState.mode}
            anchorId={dialogState.anchorId}
            initialTimestampUtc={dialogState.initialTimestampUtc}
            initialScore={dialogState.initialScore}
            initialTitle={dialogState.initialTitle}
            initialNote={dialogState.initialNote}
            startSeconds={startSeconds}
            durationSeconds={durationSeconds}
            existingAnchors={anchors}
            onSave={handleSave}
            onCancel={closeDialog}
            onDelete={dialogState.mode === 'edit' ? handleDelete : undefined}
          />
        </div>
      )}
    </>
  );
}

function YAxis() {
  return (
    <div
      style={{ width: '64px', height: `${CANVAS_HEIGHT}px` }}
      className="flex flex-col justify-between py-2 text-right text-xs font-medium"
    >
      {AXIS_LABELS.map((label, i) => (
        <span
          key={label}
          className={
            i === 0
              ? 'text-rose-500'
              : i === AXIS_LABELS.length - 1
                ? 'text-emerald-600'
                : 'text-slate-400'
          }
        >
          {label}
        </span>
      ))}
    </div>
  );
}
