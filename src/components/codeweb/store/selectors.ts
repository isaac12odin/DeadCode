// src/components/codeweb/store/selectors.ts

import type{ AnyNode, CodeWebProject, NodeId } from "../types";
import type{ BuilderState } from "./builderStore";

/* ==========================================================================
   Selectors (puros)
   - Evitan repetir lógica en componentes.
   - Mantienen el render estable y predecible.
   ========================================================================== */

export const selectProject = (s: BuilderState): CodeWebProject => s.history.present;

export const selectUI = (s: BuilderState) => s.ui;

export const selectSelectedId = (s: BuilderState): NodeId | null => s.ui.selectedId;

export const selectSelectedNode = (s: BuilderState): AnyNode | null => {
  const p = s.history.present;
  const id = s.ui.selectedId;
  return id ? p.nodes[id] ?? null : null;
};

export const selectHoveredNode = (s: BuilderState): AnyNode | null => {
  const p = s.history.present;
  const id = s.ui.hoveredId;
  return id ? p.nodes[id] ?? null : null;
};

export const selectNodeById =
  (id: NodeId) =>
  (s: BuilderState): AnyNode | null =>
    s.history.present.nodes[id] ?? null;

export const selectChildren =
  (id: NodeId) =>
  (s: BuilderState): AnyNode[] => {
    const p = s.history.present;
    const n = p.nodes[id];
    if (!n) return [];
    return (n.children ?? []).map((cid) => p.nodes[cid]).filter(Boolean) as AnyNode[];
  };

export const selectCanUndo = (s: BuilderState): boolean => s.history.past.length > 0;

export const selectCanRedo = (s: BuilderState): boolean => s.history.future.length > 0;

/* ==========================================================================
   Tree helpers (para LayersPanel)
   ========================================================================== */

export type TreeItem = {
  id: NodeId;
  node: AnyNode;
  depth: number;
};

export function buildTreeList(project: CodeWebProject, startId: NodeId): TreeItem[] {
  const out: TreeItem[] = [];

  const walk = (id: NodeId, depth: number) => {
    const node = project.nodes[id];
    if (!node) return;

    out.push({ id, node, depth });

    // si está colapsado, no expandimos
    if (node.collapsed) return;

    for (const cid of node.children ?? []) {
      walk(cid, depth + 1);
    }
  };

  walk(startId, 0);
  return out;
}

/* ==========================================================================
   Safe picks
   ========================================================================== */

export function safeGetNode(project: CodeWebProject, id: NodeId | null): AnyNode | null {
  if (!id) return null;
  return project.nodes[id] ?? null;
}

export function getParent(project: CodeWebProject, id: NodeId): AnyNode | null {
  const node = project.nodes[id];
  if (!node?.parentId) return null;
  return project.nodes[node.parentId] ?? null;
}
