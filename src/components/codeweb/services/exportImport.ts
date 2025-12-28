// src/components/codeweb/services/exportImport.ts

import type {
  CodeWebProject,
  ProjectExport,
  SCHEMA_VERSION,
} from "../types";
import { isValidProject, saveProject } from "./projectStorage";

/* ==========================================================================
   Export / Import (MVP)
   - Exporta un JSON descargable (o string).
   - Importa desde string o File.
   - Valida esquema mínimo para no meter basura al storage.
   ========================================================================== */

export type ExportResult =
  | { ok: true; value: string } // JSON string
  | { ok: false; error: string };

export type ImportResult =
  | { ok: true; value: CodeWebProject }
  | { ok: false; error: string };

function isRecord(x: unknown): x is Record<string, unknown> {
  return !!x && typeof x === "object" && !Array.isArray(x);
}

function safeParse(raw: string): { ok: true; value: unknown } | { ok: false; error: string } {
  try {
    return { ok: true, value: JSON.parse(raw) };
  } catch {
    return { ok: false, error: "INVALID_JSON" };
  }
}

/** Construye el payload estándar de exportación */
export function buildProjectExport(project: CodeWebProject): ProjectExport {
  return {
    schema: "codeweb-project",
    project,
  };
}

/** Devuelve el JSON string listo para guardar/mandar */
export function exportToJsonString(project: CodeWebProject, pretty = true): ExportResult {
  if (!isValidProject(project)) return { ok: false, error: "INVALID_PROJECT_SCHEMA" };

  const payload = buildProjectExport(project);
  try {
    const json = JSON.stringify(payload, null, pretty ? 2 : 0);
    return { ok: true, value: json };
  } catch {
    return { ok: false, error: "STRINGIFY_FAILED" };
  }
}

/**
 * Descarga el export como archivo .json (browser)
 * Nota: si lo llamas en SSR/Node, te regresa error.
 */
export function downloadProjectJson(project: CodeWebProject, filename?: string): ExportResult {
  if (typeof window === "undefined") return { ok: false, error: "NO_WINDOW" };

  const exp = exportToJsonString(project, true);
  if (!exp.ok) return exp;

  const safeName =
    (filename?.trim() || project.name || "codeweb-project")
      // eslint-disable-next-line no-useless-escape
      .replace(/[^\w\-]+/g, "_")
      .slice(0, 60) || "codeweb-project";

  try {
    const blob = new Blob([exp.value], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `${safeName}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();

    URL.revokeObjectURL(url);
    return exp;
  } catch {
    return { ok: false, error: "DOWNLOAD_FAILED" };
  }
}

/** Importa desde un JSON string (pegado/recibido por red/etc.) */
export function importFromJsonString(raw: string): ImportResult {
  const parsed = safeParse(raw);
  if (!parsed.ok) return parsed;

  // Aceptamos 2 formatos:
  // 1) wrapper: { schema:"codeweb-project", project:{...} }
  // 2) directo: { version:1, ... } (por si alguien lo guardó “pelón”)
  const data = parsed.value;

  if (isRecord(data) && data.schema === "codeweb-project" && "project" in data) {
    const proj = (data as ProjectExport).project;
    if (!isValidProject(proj)) return { ok: false, error: "INVALID_PROJECT_SCHEMA" };
    return { ok: true, value: proj };
  }

  if (isValidProject(data)) {
    return { ok: true, value: data };
  }

  // Si la versión no coincide, avisamos con precisión
  if (isRecord(data) && "version" in data && data.version !== SCHEMA_VERSION) {
    return { ok: false, error: `UNSUPPORTED_SCHEMA_VERSION_${String(data.version)}` };
  }

  return { ok: false, error: "INVALID_EXPORT_FORMAT" };
}

/** Lee un File .json y lo convierte a proyecto (browser) */
export async function importFromFile(file: File): Promise<ImportResult> {
  if (!file) return { ok: false, error: "NO_FILE" };

  const nameOk = file.name.toLowerCase().endsWith(".json");
  if (!nameOk) {
    // no bloqueamos, pero avisamos por si suben un .txt
    // (igual lo intentamos leer)
  }

  try {
    const raw = await file.text();
    return importFromJsonString(raw);
  } catch {
    return { ok: false, error: "FILE_READ_FAILED" };
  }
}

/**
 * Importa y guarda en storage (atajo útil para TopBar)
 * Si el ID ya existe, lo sobrescribe (MVP). Luego podemos ofrecer “duplicar”.
 */
export function importAndSave(raw: string): ImportResult {
  const imp = importFromJsonString(raw);
  if (!imp.ok) return imp;

  const saved = saveProject(imp.value);
  if (!saved.ok) return { ok: false, error: saved.error };

  return imp;
}
