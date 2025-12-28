// src/components/codeweb/services/projectStorage.ts

import { SCHEMA_VERSION } from "../types";
import type { CodeWebProject } from "../types";
/* ==========================================================================
   Storage local (MVP)
   - Guarda proyectos en localStorage.
   - Mantiene un índice para listarlos rápido.
   - Valida lo mínimo para no cargar basura.
   ========================================================================== */

const NS = "codeweb";
const INDEX_KEY = `${NS}:index:v${SCHEMA_VERSION}`;
const PROJECT_KEY = (id: string) => `${NS}:project:v${SCHEMA_VERSION}:${id}`;

export type ProjectMeta = {
  id: string;
  name: string;
  createdAt: string; // ISO
  updatedAt: string; // ISO
};

export type StorageResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: string };

function hasLocalStorage(): boolean {
  try {
    return typeof window !== "undefined" && !!window.localStorage;
  } catch {
    return false;
  }
}

function safeJsonParse<T>(raw: string | null): StorageResult<T> {
  if (!raw) return { ok: false, error: "EMPTY" };
  try {
    return { ok: true, value: JSON.parse(raw) as T };
  } catch {
    return { ok: false, error: "INVALID_JSON" };
  }
}

function isRecord(x: unknown): x is Record<string, unknown> {
  return !!x && typeof x === "object" && !Array.isArray(x);
}

/** Validación mínima para no reventar la app con JSON roto */
export function isValidProject(x: unknown): x is CodeWebProject {
  if (!isRecord(x)) return false;

  const version = x.version;
  const id = x.id;
  const name = x.name;
  const createdAt = x.createdAt;
  const updatedAt = x.updatedAt;
  const rootId = x.rootId;
  const nodes = x.nodes;

  if (version !== SCHEMA_VERSION) return false;
  if (typeof id !== "string" || id.length < 3) return false;
  if (typeof name !== "string" || !name.trim()) return false;
  if (typeof createdAt !== "string" || typeof updatedAt !== "string") return false;
  if (typeof rootId !== "string" || !rootId) return false;
  if (!isRecord(nodes)) return false;

  // No verificamos toda la forma de cada nodo aquí (eso se hace en runtime),
  // solo que exista.
  return true;
}

function readIndex(): ProjectMeta[] {
  if (!hasLocalStorage()) return [];

  const parsed = safeJsonParse<ProjectMeta[]>(localStorage.getItem(INDEX_KEY));
  if (!parsed.ok || !Array.isArray(parsed.value)) return [];

  // Sanitiza rápido
  return parsed.value.filter(
    (m) =>
      m &&
      typeof m.id === "string" &&
      typeof m.name === "string" &&
      typeof m.createdAt === "string" &&
      typeof m.updatedAt === "string"
  );
}

function writeIndex(index: ProjectMeta[]): StorageResult<true> {
  if (!hasLocalStorage()) return { ok: false, error: "NO_STORAGE" };
  try {
    localStorage.setItem(INDEX_KEY, JSON.stringify(index));
    return { ok: true, value: true };
  } catch {
    return { ok: false, error: "WRITE_FAILED" };
  }
}

export function listProjects(): StorageResult<ProjectMeta[]> {
  const index = readIndex()
    .slice()
    .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
  return { ok: true, value: index };
}

export function getProjectMeta(id: string): StorageResult<ProjectMeta | null> {
  const index = readIndex();
  const meta = index.find((m) => m.id === id) ?? null;
  return { ok: true, value: meta };
}

export function loadProject(id: string): StorageResult<CodeWebProject> {
  if (!hasLocalStorage()) return { ok: false, error: "NO_STORAGE" };

  const parsed = safeJsonParse<unknown>(localStorage.getItem(PROJECT_KEY(id)));
  if (!parsed.ok) return { ok: false, error: parsed.error };

  if (!isValidProject(parsed.value)) {
    return { ok: false, error: "INVALID_PROJECT_SCHEMA" };
  }

  return { ok: true, value: parsed.value };
}

export function saveProject(project: CodeWebProject): StorageResult<true> {
  if (!hasLocalStorage()) return { ok: false, error: "NO_STORAGE" };
  if (!isValidProject(project)) return { ok: false, error: "INVALID_PROJECT_SCHEMA" };

  try {
    localStorage.setItem(PROJECT_KEY(project.id), JSON.stringify(project));
  } catch {
    return { ok: false, error: "WRITE_FAILED" };
  }

  const index = readIndex();
  const meta: ProjectMeta = {
    id: project.id,
    name: project.name,
    createdAt: project.createdAt,
    updatedAt: project.updatedAt,
  };

  const next = upsertMeta(index, meta);
  const w = writeIndex(next);
  if (!w.ok) return w;

  return { ok: true, value: true };
}

export function deleteProject(id: string): StorageResult<true> {
  if (!hasLocalStorage()) return { ok: false, error: "NO_STORAGE" };

  try {
    localStorage.removeItem(PROJECT_KEY(id));
  } catch {
    return { ok: false, error: "DELETE_FAILED" };
  }

  const index = readIndex().filter((m) => m.id !== id);
  const w = writeIndex(index);
  if (!w.ok) return w;

  return { ok: true, value: true };
}

export function renameProject(id: string, name: string): StorageResult<true> {
  const loaded = loadProject(id);
  if (!loaded.ok) return loaded;

  const trimmed = name.trim();
  if (!trimmed) return { ok: false, error: "EMPTY_NAME" };

  const next: CodeWebProject = {
    ...loaded.value,
    name: trimmed,
    updatedAt: new Date().toISOString(),
  };

  return saveProject(next);
}

export function clearAllProjects(): StorageResult<true> {
  if (!hasLocalStorage()) return { ok: false, error: "NO_STORAGE" };

  const index = readIndex();
  try {
    for (const m of index) localStorage.removeItem(PROJECT_KEY(m.id));
    localStorage.removeItem(INDEX_KEY);
    return { ok: true, value: true };
  } catch {
    return { ok: false, error: "CLEAR_FAILED" };
  }
}

function upsertMeta(index: ProjectMeta[], meta: ProjectMeta): ProjectMeta[] {
  const i = index.findIndex((m) => m.id === meta.id);
  if (i === -1) return [meta, ...index];

  const next = index.slice();
  next[i] = meta;
  return next;
}
