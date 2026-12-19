import type { RoomObject } from '@/types';

export interface HistoryState {
  past: RoomObject[][];
  future: RoomObject[][];
  maxSteps: number;
}

export function createHistoryState(maxSteps = 50): HistoryState {
  return { past: [], future: [], maxSteps };
}

export function pushHistory(history: HistoryState, snapshot: RoomObject[]): HistoryState {
  const cloned = snapshot.map((obj) => ({ ...obj }));
  const nextPast = [...history.past, cloned].slice(-history.maxSteps);
  return {
    ...history,
    past: nextPast,
    future: [],
  };
}

export function undoHistory(
  history: HistoryState,
  current: RoomObject[]
): { history: HistoryState; objects: RoomObject[] } | null {
  if (history.past.length === 0) return null;
  const previous = history.past[history.past.length - 1];
  const nextPast = history.past.slice(0, -1);
  const nextFuture = [current.map((o) => ({ ...o })), ...history.future].slice(0, history.maxSteps);
  return {
    history: { ...history, past: nextPast, future: nextFuture },
    objects: previous.map((o) => ({ ...o })),
  };
}

export function redoHistory(
  history: HistoryState,
  current: RoomObject[]
): { history: HistoryState; objects: RoomObject[] } | null {
  if (history.future.length === 0) return null;
  const next = history.future[0];
  const nextFuture = history.future.slice(1);
  const nextPast = [...history.past, current.map((o) => ({ ...o }))].slice(-history.maxSteps);
  return {
    history: { ...history, past: nextPast, future: nextFuture },
    objects: next.map((o) => ({ ...o })),
  };
}
