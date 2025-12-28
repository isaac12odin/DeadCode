/* eslint-disable @typescript-eslint/no-explicit-any */
// src/components/codeweb/store/builderStore.ts

import { useSyncExternalStore } from "react";

import { SCHEMA_VERSION } from "../types";
import type {
  AnyNode,
  BlockType,
  Breakpoint,
  CodeWebProject,
  NodeId,
} from "../types";

import { createId, createShortId, nowISO } from "../utils/id";

import {
  canRedo,
  canUndo,
  createHistory,
  pushHistory,
  redoHistory,
  resetHistory,
  undoHistory,
} from "./history";
import type { HistoryState } from "./history";

import { saveProject as saveProjectToStorage } from "../services/projectStorage";

/* ==========================================================================
   Builder Store (sin librerías)
   - Estado global con subscribe/getState (estilo Zustand, pero casero)
   - Undo/Redo SOLO para el proyecto (nodos/props/estructura)
   - UI state (selección/breakpoint) NO ensucia el historial
   ========================================================================== */

export type ViewportMode = "desktop" | "mobile";

export type BuilderUIState = {
  selectedId: NodeId | null;
  hoveredId: NodeId | null;
  breakpoint: Breakpoint;
  viewport: ViewportMode;
  lastError: string | null;
};

export type BuilderState = {
  history: HistoryState<CodeWebProject>;
  ui: BuilderUIState;
};

type Listener = () => void;

function isRecord(x: unknown): x is Record<string, unknown> {
  return !!x && typeof x === "object" && !Array.isArray(x);
}

/* ==========================================================================
   Defaults (MVP)
   ========================================================================== */

function createDefaultProject(name = "Mi sitio"): CodeWebProject {
  const createdAt = nowISO();
  const rootId = createId("node");
  const sectionId = createId("node");
  const titleId = createId("node");
  const buttonId = createId("node");

  const root: AnyNode = {
    id: rootId,
    type: "root",
    parentId: null,
    children: [sectionId],
    props: {
      siteMaxWidth: 1100,
      siteBackground: "#f3f4f6",
      styles: {
        base: {
          minHeight: "100vh",
          backgroundColor: "#f3f4f6",
          padding: 24,
        },
      },
    },
  };

  const section: AnyNode = {
    id: sectionId,
    type: "section",
    parentId: rootId,
    children: [titleId, buttonId],
    props: {
      centered: true,
      maxWidth: 900,
      styles: {
        base: {
          backgroundColor: "#ffffff",
          borderRadius: 18,
          padding: 28,
          boxShadow: "0 12px 34px rgba(0,0,0,0.10)",
          margin: "24px auto",
        },
        sm: { padding: 24 },
        md: { padding: 28 },
      },
    },
  };

  const title: AnyNode = {
    id: titleId,
    type: "text",
    parentId: sectionId,
    children: [],
    props: {
      text: "Tu web empieza aquí.",
      as: "h2",
      styles: {
        base: {
          color: "#0f172a",
          fontSize: 28,
          fontWeight: 800,
          lineHeight: 1.15,
          marginBottom: 14,
        },
        sm: { fontSize: 30 },
        md: { fontSize: 34 },
      },
    },
  };

  const cta: AnyNode = {
    id: buttonId,
    type: "button",
    parentId: sectionId,
    children: [],
    props: {
      label: "Editar este botón",
      href: "#",
      target: "_self",
      variant: "solid",
      styles: {
        base: {
          display: "inline-block",
          backgroundColor: "#111827",
          color: "#ffffff",
          padding: "12px 16px",
          borderRadius: 12,
          fontWeight: 700,
        },
      },
    },
  };

  return {
    version: SCHEMA_VERSION,
    id: createId("proj"),
    name,
    createdAt,
    updatedAt: createdAt,
    rootId,
    nodes: {
      [rootId]: root,
      [sectionId]: section,
      [titleId]: title,
      [buttonId]: cta,
    },
    meta: {
      description: "",
      lastOpenedAt: createdAt,
    },
  };
}

function touch(project: CodeWebProject): CodeWebProject {
  return { ...project, updatedAt: nowISO() };
}

function assertNode(project: CodeWebProject, id: NodeId): AnyNode {
  const n = project.nodes[id];
  if (!n) throw new Error(`NODE_NOT_FOUND:${id}`);
  return n;
}

/* ==========================================================================
   Mutators inmutables (proyecto)
   ========================================================================== */

function updateNodeInProject(
  project: CodeWebProject,
  nodeId: NodeId,
  patch: Partial<AnyNode>
): CodeWebProject {
  const node = assertNode(project, nodeId);
  const nextNode = { ...node, ...patch } as AnyNode;

  return {
    ...project,
    nodes: {
      ...project.nodes,
      [nodeId]: nextNode,
    },
  };
}

function updateNodePropsInProject(
  project: CodeWebProject,
  nodeId: NodeId,
  patch: Record<string, any>
): CodeWebProject {
  const node = assertNode(project, nodeId);
  const nextProps = { ...(node.props as any), ...(patch as any) };
  return updateNodeInProject(project, nodeId, { props: nextProps } as any);
}

function updateNodeStylesInProject(
  project: CodeWebProject,
  nodeId: NodeId,
  bp: Breakpoint,
  stylePatch: Record<string, any>
): CodeWebProject {
  const node = assertNode(project, nodeId);
  const props: any = node.props ?? {};
  const styles = (props.styles ?? {}) as Record<string, any>;
  const current = (styles[bp] ?? {}) as Record<string, any>;

  const nextStyles = {
    ...styles,
    [bp]: { ...current, ...stylePatch },
  };

  return updateNodePropsInProject(project, nodeId, { styles: nextStyles });
}

function addChild(project: CodeWebProject, parentId: NodeId, childId: NodeId, index?: number) {
  const parent = assertNode(project, parentId);
  const children = parent.children ?? [];

  const nextChildren =
    typeof index === "number"
      ? [...children.slice(0, index), childId, ...children.slice(index)]
      : [...children, childId];

  return updateNodeInProject(project, parentId, { children: nextChildren } as any);
}

function removeChild(project: CodeWebProject, parentId: NodeId, childId: NodeId) {
  const parent = assertNode(project, parentId);
  const nextChildren = (parent.children ?? []).filter((id) => id !== childId);
  return updateNodeInProject(project, parentId, { children: nextChildren } as any);
}

function deleteNodeRecursive(project: CodeWebProject, nodeId: NodeId): CodeWebProject {
  if (nodeId === project.rootId) return project; // nunca borres el root
  const node = assertNode(project, nodeId);

  let next = project;
  for (const cid of node.children ?? []) next = deleteNodeRecursive(next, cid);

  if (node.parentId) next = removeChild(next, node.parentId, nodeId);

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { [nodeId]: _, ...rest } = next.nodes;
  return { ...next, nodes: rest };
}

function moveNodeInProject(
  project: CodeWebProject,
  nodeId: NodeId,
  newParentId: NodeId,
  index?: number
): CodeWebProject {
  if (nodeId === project.rootId) return project;

  const node = assertNode(project, nodeId);
  const oldParentId = node.parentId;

  const isDescendant = (maybeChild: NodeId, maybeParent: NodeId): boolean => {
    const parent = project.nodes[maybeParent];
    if (!parent) return false;
    if ((parent.children ?? []).includes(maybeChild)) return true;
    return (parent.children ?? []).some((cid) => isDescendant(maybeChild, cid));
  };
  if (isDescendant(newParentId, nodeId)) return project;

  // mismo parent => reorder
  if (oldParentId === newParentId) {
    const parent = assertNode(project, newParentId);
    const arr = [...(parent.children ?? [])];
    const from = arr.indexOf(nodeId);
    if (from === -1) return project;

    const to =
      typeof index === "number" ? Math.max(0, Math.min(index, arr.length - 1)) : arr.length - 1;

    arr.splice(from, 1);
    arr.splice(to, 0, nodeId);
    return updateNodeInProject(project, newParentId, { children: arr } as any);
  }

  let next = project;
  if (oldParentId) next = removeChild(next, oldParentId, nodeId);
  next = addChild(next, newParentId, nodeId, index);
  next = updateNodeInProject(next, nodeId, { parentId: newParentId } as any);
  return next;
}

/* ==========================================================================
   Factory de nodos (MVP)
   ========================================================================== */

function createNode(type: BlockType, parentId: NodeId): AnyNode {
  const id = createId("node");

  switch (type) {
    case "section":
      return {
        id,
        type,
        parentId,
        children: [],
        props: {
          centered: true,
          maxWidth: 1000,
          styles: {
            base: {
              backgroundColor: "#ffffff",
              borderRadius: 16,
              padding: 24,
              margin: "16px auto",
            },
          },
        },
      };

    case "text":
      return {
        id,
        type,
        parentId,
        children: [],
        props: {
          text: "Texto",
          as: "p",
          styles: {
            base: { color: "#0f172a", fontSize: 16, lineHeight: 1.6 },
          },
        },
      };

    case "button":
      return {
        id,
        type,
        parentId,
        children: [],
        props: {
          label: "Botón",
          href: "#",
          target: "_self",
          variant: "solid",
          styles: {
            base: {
              display: "inline-block",
              backgroundColor: "#111827",
              color: "#ffffff",
              padding: "10px 14px",
              borderRadius: 12,
              fontWeight: 700,
            },
          },
        },
      };

    case "image":
      return {
        id,
        type,
        parentId,
        children: [],
        props: {
          src: "https://picsum.photos/1200/600",
          alt: "Imagen",
          fit: "cover",
          styles: {
            base: { width: "100%", borderRadius: 14, overflow: "hidden" },
          },
        },
      };

    case "navbar":
      return {
        id,
        type,
        parentId,
        children: [],
        props: {
          brandText: "Mi Marca",
          brandHref: "#",
          sticky: false,
          items: [
            { id: createShortId("item"), label: "Inicio", href: "#", target: "_self" },
            { id: createShortId("item"), label: "Contacto", href: "#", target: "_self" },
          ],
          styles: {
            base: {
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "14px 16px",
              borderRadius: 14,
              backgroundColor: "#ffffff",
              boxShadow: "0 10px 26px rgba(0,0,0,0.08)",
              marginBottom: 16,
            },
          },
        },
      };

    case "root":
    default:
      return {
        id,
        type: "root",
        parentId: null,
        children: [],
        props: { siteMaxWidth: 1100, siteBackground: "#f3f4f6" },
      } as AnyNode;
  }
}

/* ==========================================================================
   Store core
   ========================================================================== */

function createInitialState(): BuilderState {
  const project = createDefaultProject();
  return {
    history: createHistory(project, { limit: 60 }),
    ui: {
      selectedId: project.rootId,
      hoveredId: null,
      breakpoint: "base",
      viewport: "desktop",
      lastError: null,
    },
  };
}

function createBuilderStore() {
  let state: BuilderState = createInitialState();
  const listeners = new Set<Listener>();

  const getState = () => state;

  const setState = (updater: (prev: BuilderState) => BuilderState) => {
    try {
      state = updater(state);
    } catch (e: any) {
      const msg = typeof e?.message === "string" ? e.message : "UNKNOWN_ERROR";
      state = { ...state, ui: { ...state.ui, lastError: msg } };
    } finally {
      listeners.forEach((l) => l());
    }
  };

  const subscribe = (listener: Listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };

  const pushProject = (nextProject: CodeWebProject) => {
    setState((s) => ({
      ...s,
      history: pushHistory(s.history, touch(nextProject)),
      ui: { ...s.ui, lastError: null },
    }));
  };

  const replaceProjectNoHistory = (nextProject: CodeWebProject) => {
    setState((s) => ({
      ...s,
      history: resetHistory(s.history, touch(nextProject)),
      ui: { ...s.ui, selectedId: nextProject.rootId, lastError: null },
    }));
  };

  const actions = {
    /* ===== UI ===== */
    setSelected(id: NodeId | null) {
      setState((s) => ({ ...s, ui: { ...s.ui, selectedId: id } }));
    },
    setHovered(id: NodeId | null) {
      setState((s) => ({ ...s, ui: { ...s.ui, hoveredId: id } }));
    },
    setBreakpoint(bp: Breakpoint) {
      setState((s) => ({ ...s, ui: { ...s.ui, breakpoint: bp } }));
    },
    setViewport(viewport: ViewportMode) {
      setState((s) => ({ ...s, ui: { ...s.ui, viewport } }));
    },
    clearError() {
      setState((s) => ({ ...s, ui: { ...s.ui, lastError: null } }));
    },

    /* ===== Project lifecycle ===== */
    newProject(name?: string) {
      replaceProjectNoHistory(createDefaultProject(name ?? "Mi sitio"));
    },
    loadProject(project: CodeWebProject) {
      if (!isRecord(project) || project.version !== SCHEMA_VERSION) {
        setState((s) => ({ ...s, ui: { ...s.ui, lastError: "INVALID_PROJECT_SCHEMA" } }));
        return;
      }
      replaceProjectNoHistory(project);
    },

    /* ===== Persistencia ===== */
    saveCurrent(): { ok: true } | { ok: false; error: string } {
      const project = getState().history.present;
      const res = saveProjectToStorage(touch(project));
      if (!res.ok) {
        setState((s) => ({ ...s, ui: { ...s.ui, lastError: res.error } }));
        return { ok: false, error: res.error };
      }

      setState((s) => ({
        ...s,
        history: resetHistory(s.history, touch(s.history.present)),
        ui: { ...s.ui, lastError: null },
      }));

      return { ok: true };
    },

    /* ===== Undo/Redo ===== */
    undo() {
      setState((s) => {
        const next = undoHistory(s.history);
        const selectedStillExists = s.ui.selectedId && !!next.present.nodes[s.ui.selectedId];
        return {
          ...s,
          history: next,
          ui: { ...s.ui, selectedId: selectedStillExists ? s.ui.selectedId : next.present.rootId },
        };
      });
    },
    redo() {
      setState((s) => {
        const next = redoHistory(s.history);
        const selectedStillExists = s.ui.selectedId && !!next.present.nodes[s.ui.selectedId];
        return {
          ...s,
          history: next,
          ui: { ...s.ui, selectedId: selectedStillExists ? s.ui.selectedId : next.present.rootId },
        };
      });
    },
    canUndo(): boolean {
      return canUndo(getState().history);
    },
    canRedo(): boolean {
      return canRedo(getState().history);
    },

    /* ===== CRUD de nodos ===== */
    addNode(parentId: NodeId, type: BlockType, index?: number): NodeId | null {
      const project = getState().history.present;
      const parent = project.nodes[parentId];
      if (!parent) return null;

      const node = createNode(type, parentId);
      let next: CodeWebProject = {
        ...project,
        nodes: { ...project.nodes, [node.id]: node },
      };
      next = addChild(next, parentId, node.id, index);

      pushProject(next);
      actions.setSelected(node.id);
      return node.id;
    },

    updateNodeProps(nodeId: NodeId, patch: Record<string, any>) {
      const project = getState().history.present;
      if (!project.nodes[nodeId]) return;
      pushProject(updateNodePropsInProject(project, nodeId, patch));
    },

    updateNodeStyles(nodeId: NodeId, bp: Breakpoint, stylePatch: Record<string, any>) {
      const project = getState().history.present;
      if (!project.nodes[nodeId]) return;
      pushProject(updateNodeStylesInProject(project, nodeId, bp, stylePatch));
    },

    setNodeHidden(nodeId: NodeId, hidden: boolean) {
      actions.updateNodeProps(nodeId, { hidden });
    },

    setNodeLocked(nodeId: NodeId, locked: boolean) {
      const project = getState().history.present;
      if (!project.nodes[nodeId]) return;
      pushProject(updateNodeInProject(project, nodeId, { locked } as any));
    },

    moveNode(nodeId: NodeId, newParentId: NodeId, index?: number) {
      const project = getState().history.present;
      if (!project.nodes[nodeId] || !project.nodes[newParentId]) return;
      const next = moveNodeInProject(project, nodeId, newParentId, index);
      if (next !== project) pushProject(next);
    },

    deleteNode(nodeId: NodeId) {
      const project = getState().history.present;
      if (!project.nodes[nodeId]) return;
      if (nodeId === project.rootId) return;

      pushProject(deleteNodeRecursive(project, nodeId));

      setState((s) => {
        const still = s.ui.selectedId && !!s.history.present.nodes[s.ui.selectedId];
        return {
          ...s,
          ui: { ...s.ui, selectedId: still ? s.ui.selectedId : s.history.present.rootId },
        };
      });
    },
  };

  function useBuilderStore<T>(selector: (s: BuilderState) => T): T {
    return useSyncExternalStore(subscribe, () => selector(getState()), () => selector(getState()));
  }

  return { getState, subscribe, actions, useBuilderStore };
}

/* ==========================================================================
   Export singleton
   ========================================================================== */

export const builderStore = createBuilderStore();
export const useBuilderStore = builderStore.useBuilderStore;
export const builderActions = builderStore.actions;
