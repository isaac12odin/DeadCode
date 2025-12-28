/* eslint-disable @typescript-eslint/no-explicit-any */
// src/components/codeweb/builder/LayersPanel.tsx

import React, { useMemo, useState } from "react";
import s from "./Builder.module.scss";

import type { BlockType, CodeWebProject, NodeId } from "../types";
import { useBuilderStore, builderActions } from "../store/builderStore";

type TreeRow = {
  id: NodeId;
  type: BlockType;
  depth: number;
  label: string;
  locked: boolean;
  hidden: boolean;
  parentId: NodeId | null;
  childCount: number;
};

function isRecord(x: unknown): x is Record<string, unknown> {
  return !!x && typeof x === "object" && !Array.isArray(x);
}

function short(text: string, max = 26) {
  const t = String(text ?? "");
  if (t.length <= max) return t;
  return t.slice(0, max - 1) + "…";
}

function nodeLabel(project: CodeWebProject, id: NodeId): string {
  const node = project.nodes[id] as any;
  if (!node) return `#${id}`;

  const type = node.type as BlockType;
  const props = (node.props ?? {}) as any;

  switch (type) {
    case "root":
      return "Root";
    case "section":
      return "Section";
    case "navbar":
      return props.brandText ? `Navbar · ${short(props.brandText)}` : "Navbar";
    case "text":
      return props.text ? `Text · ${short(props.text)}` : "Text";
    case "button":
      return props.label ? `Button · ${short(props.label)}` : "Button";
    case "image": {
      if (props.alt) return `Image · ${short(props.alt)}`;
      if (props.src) return `Image · ${short(props.src, 32)}`;
      return "Image";
    }
    default:
      return type;
  }
}

/**
 * buildTreeList
 * - DFS preorder (Layers típicos)
 * - Protege contra ciclos con visited
 * - includeRoot: true para mostrar Root como primer fila
 */
function buildTreeList(
  project: CodeWebProject,
  opts: { includeRoot?: boolean } = {}
): TreeRow[] {
  const includeRoot = opts.includeRoot ?? true;

  const out: TreeRow[] = [];
  const visited = new Set<NodeId>();

  const walk = (id: NodeId, depth: number) => {
    if (visited.has(id)) return;
    visited.add(id);

    const node = project.nodes[id] as any;
    if (!node) return;

    const type = node.type as BlockType;
    const locked = !!node.locked;
    const hidden = !!(node.props as any)?.hidden;
    const parentId = (node.parentId ?? null) as NodeId | null;
    const children = Array.isArray(node.children) ? (node.children as NodeId[]) : [];

    out.push({
      id,
      type,
      depth,
      label: nodeLabel(project, id),
      locked,
      hidden,
      parentId,
      childCount: children.length,
    });

    for (const cid of children) walk(cid, depth + 1);
  };

  if (includeRoot) walk(project.rootId, 0);
  else {
    const root = project.nodes[project.rootId] as any;
    const kids = Array.isArray(root?.children) ? (root.children as NodeId[]) : [];
    for (const cid of kids) walk(cid, 0);
  }

  return out;
}

type LayersPanelProps = {
  /** Opcional: si lo pasas por props, se usa; si no, toma del store */
  project?: CodeWebProject;
  selectedId?: NodeId | null;
  className?: string;
};

export default function LayersPanel(props: LayersPanelProps) {
  // Store (si no vienen props)
  const storeProject = useBuilderStore((st) => st.history.present);
  const storeSelectedId = useBuilderStore((st) => st.ui.selectedId);

  const project = props.project ?? storeProject;
  const selectedId = props.selectedId ?? storeSelectedId;

  const [query, setQuery] = useState("");

  const rows = useMemo(() => buildTreeList(project, { includeRoot: true }), [project]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;

    // Filtra pero conserva “contexto” mínimo: si un hijo matchea,
    // mantiene también sus ancestros para que no quede huérfano visualmente.
    const byId = new Map(rows.map((r) => [r.id, r]));
    const keep = new Set<NodeId>();

    const matches = (r: TreeRow) =>
      r.label.toLowerCase().includes(q) || r.type.toLowerCase().includes(q);

    for (const r of rows) {
      if (!matches(r)) continue;
      keep.add(r.id);

      // agrega ancestros
      let p = r.parentId;
      while (p) {
        keep.add(p);
        const pr = byId.get(p);
        p = pr?.parentId ?? null;
      }
    }

    return rows.filter((r) => keep.has(r.id));
  }, [rows, query]);

  const onSelect = (id: NodeId) => builderActions.setSelected(id);

  const toggleHidden = (id: NodeId) => {
    const node = project.nodes[id] as any;
    const hidden = !!(node?.props as any)?.hidden;
    builderActions.setNodeHidden(id, !hidden);
  };

  const toggleLocked = (id: NodeId) => {
    const node = project.nodes[id] as any;
    const locked = !!node?.locked;
    builderActions.setNodeLocked(id, !locked);
  };

  return (
    <div className={`${s.panel} ${props.className ?? ""}`}>
      <div className={s.panelHeader}>
        <div className={s.panelTitle}>Layers</div>

        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar…"
            className={s.input}
            style={{ width: 180 }}
          />
        </div>
      </div>

      <div className={s.panelBody} style={{ padding: 10 }}>
        {filtered.length === 0 ? (
          <div className={s.muted} style={{ padding: 12 }}>
            No hay resultados.
          </div>
        ) : (
          <div className={s.layersList}>
            {filtered.map((r) => {
              const isSelected = selectedId === r.id;
              const indent = Math.min(8, r.depth) * 14;

              return (
                <div
                  key={r.id}
                  className={`${s.layerRow} ${isSelected ? s.layerRowSelected : ""}`}
                  onClick={() => onSelect(r.id)}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr auto",
                    alignItems: "center",
                    gap: 8,
                    padding: "8px 10px",
                    borderRadius: 12,
                    cursor: "pointer",
                    opacity: r.hidden ? 0.55 : 1,
                  }}
                  title={`${r.type} · ${r.id}`}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ width: indent }} />
                    <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
                      <div style={{ fontWeight: 800, fontSize: 12, letterSpacing: 0.2 }}>
                        {r.label}
                      </div>
                      <div style={{ fontSize: 11, opacity: 0.7 }}>
                        {r.type}
                        {r.childCount > 0 ? ` · ${r.childCount} hijos` : ""}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: 6 }}>
                    <button
                      type="button"
                      className={`${s.btn} ${s.btnGhost}`}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        toggleHidden(r.id);
                      }}
                      title={r.hidden ? "Mostrar" : "Ocultar"}
                      style={{ height: 28, padding: "0 10px", borderRadius: 10 }}
                    >
                      {r.hidden ? "🙈" : "👁️"}
                    </button>

                    <button
                      type="button"
                      className={`${s.btn} ${s.btnGhost}`}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        toggleLocked(r.id);
                      }}
                      title={r.locked ? "Desbloquear" : "Bloquear"}
                      style={{ height: 28, padding: "0 10px", borderRadius: 10 }}
                    >
                      {r.locked ? "🔒" : "🔓"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
