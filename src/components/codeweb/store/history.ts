/* eslint-disable @typescript-eslint/no-explicit-any */
// src/components/codeweb/store/history.ts

/* ==========================================================================
   Undo/Redo History (genérico)
   - Estado inmutable (devuelve nuevos objetos)
   - Límite configurable
   - Clonado opcional para evitar mutaciones accidentales
   ========================================================================== */

export type HistoryOptions<T> = {
  limit?: number;
  /** Si quieres clonado profundo (seguro) o identidad (rápido) */
  clone?: (value: T) => T;
};

export type HistoryState<T> = {
  past: T[];
  present: T;
  future: T[];
  limit: number;
  clone: (value: T) => T;
};

function defaultClone<T>(value: T): T {
  // structuredClone es lo ideal para objetos JSON (nuestro caso)
  const sc = (globalThis as any).structuredClone as ((v: any) => any) | undefined;
  if (sc) return sc(value);

  // fallback: suficiente para estados JSON (sin functions/Date/Map/etc.)
  return JSON.parse(JSON.stringify(value)) as T;
}

export function createHistory<T>(initial: T, opts: HistoryOptions<T> = {}): HistoryState<T> {
  const limit = Math.max(1, opts.limit ?? 50);
  const clone = opts.clone ?? defaultClone;

  return {
    past: [],
    present: clone(initial),
    future: [],
    limit,
    clone,
  };
}

export function canUndo<T>(h: HistoryState<T>): boolean {
  return h.past.length > 0;
}

export function canRedo<T>(h: HistoryState<T>): boolean {
  return h.future.length > 0;
}

/**
 * Push de un nuevo "present" a la historia.
 * - Limpia future (porque creaste una nueva línea temporal)
 * - Respeta limit
 */
export function pushHistory<T>(h: HistoryState<T>, nextPresent: T): HistoryState<T> {
  const pastNext = [...h.past, h.clone(h.present)];
  const trimmedPast =
    pastNext.length > h.limit ? pastNext.slice(pastNext.length - h.limit) : pastNext;

  return {
    ...h,
    past: trimmedPast,
    present: h.clone(nextPresent),
    future: [],
  };
}

/**
 * Reemplaza el present SIN afectar undo/redo.
 * Útil para: selección UI, cambios efímeros, o “hydrate” sin ensuciar historial.
 */
export function replacePresent<T>(h: HistoryState<T>, present: T): HistoryState<T> {
  return {
    ...h,
    present: h.clone(present),
  };
}

/** Undo: mueve present a future y saca el último de past */
export function undoHistory<T>(h: HistoryState<T>): HistoryState<T> {
  if (!canUndo(h)) return h;

  const previous = h.past[h.past.length - 1];
  const past = h.past.slice(0, -1);
  const future = [h.clone(h.present), ...h.future];

  return {
    ...h,
    past,
    present: h.clone(previous),
    future,
  };
}

/** Redo: mueve present a past y toma el primero de future */
export function redoHistory<T>(h: HistoryState<T>): HistoryState<T> {
  if (!canRedo(h)) return h;

  const next = h.future[0];
  const future = h.future.slice(1);

  const pastNext = [...h.past, h.clone(h.present)];
  const trimmedPast =
    pastNext.length > h.limit ? pastNext.slice(pastNext.length - h.limit) : pastNext;

  return {
    ...h,
    past: trimmedPast,
    present: h.clone(next),
    future,
  };
}

/**
 * Resetea toda la historia.
 * Útil para: “Nuevo proyecto”, “Cargar proyecto”, etc.
 */
export function resetHistory<T>(h: HistoryState<T>, present: T): HistoryState<T> {
  return {
    ...h,
    past: [],
    present: h.clone(present),
    future: [],
  };
}

/** Limpia SOLO el future (por si ocupas cortar redo sin push completo) */
export function clearFuture<T>(h: HistoryState<T>): HistoryState<T> {
  if (h.future.length === 0) return h;
  return { ...h, future: [] };
}
