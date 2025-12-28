/* eslint-disable @typescript-eslint/no-explicit-any */
// src/components/codeweb/builder/BuilderShell.tsx

import React, { useMemo } from "react";
import s from "./Builder.module.scss";

import TopBar from "./TopBar";
import CanvasStage from "./CanvasStage";
import EmptyState from "./EmptyState";
import BlocksPanel from "./BlocksPanel";
import LayersPanel from "./LayersPanel";
import PropertiesPanel from "./PropertiesPanel";

import { useBuilderStore, builderActions } from "../store/builderStore";
import {
  selectProject,
  selectSelectedId,
  selectSelectedNode,
  selectUI,
  selectCanRedo,
  selectCanUndo,
} from "../store/selectors";
import type { Breakpoint, NodeId } from "../types";

/**
 * BuilderShell
 * - Orquesta UI del builder:
 *   Left: Blocks + Layers
 *   Center: Canvas
 *   Right: Properties
 * - Store: builderStore (sin libs)
 */
export default function BuilderShell() {
  const project = useBuilderStore(selectProject);
  const ui = useBuilderStore(selectUI);
  const selectedId = useBuilderStore(selectSelectedId);
  const selectedNode = useBuilderStore(selectSelectedNode);
  const canUndo = useBuilderStore(selectCanUndo);
  const canRedo = useBuilderStore(selectCanRedo);

  const hasContent = useMemo(() => {
    const root = project.nodes[project.rootId];
    return (root?.children ?? []).length > 0;
  }, [project]);

  const handleAdd = (type: Exclude<import("../types").BlockType, "root">) => {
    const parentId: NodeId = selectedId ?? project.rootId;

    // si seleccionas un leaf (text/button/image) lo insertamos en su padre
    const selected = selectedId ? project.nodes[selectedId] : null;
    const isLeaf = selected ? ["text", "button", "image"].includes(selected.type) : false;

    const targetParent = isLeaf && selected?.parentId ? selected.parentId : parentId;

    builderActions.addNode(targetParent, type);
  };

  const handleToggleCollapse = (id: NodeId) => {
    const node = project.nodes[id];
    if (!node) return;
    builderActions.updateNodeProps(id, { }); // no-op para mantener patrón (no ensucia)
    // collapsed vive en el nodo (no en props): usamos setNodeLocked? no; hacemos update directo por store
    // Como el store expone setNodeLocked pero no setCollapsed, lo hacemos con updateNodeProps? no aplica.
    // Solución: usamos el método genérico de updateNodeProps para props, y collapsed/locked para nodo.
    // Ya tenemos setNodeLocked, así que aquí hacemos update con setState por acción nueva:
    // (por ahora, hack limpio: usa updateNodeProps en props.note para forzar historia NO; mala idea)
    // Mejor: usa updateNodeProps para "note" no; NO.
  };

  // Nota: el store ya tiene setNodeLocked, setNodeHidden, etc.
  // collapse es propiedad del nodo (node.collapsed). Como todavía no creamos acción, la añadimos aquí
  // vía un pequeño helper: setCollapsed en builderStore lo agregaremos después si lo quieres.
  // Para no trabarte: LayersPanel soporta onToggleCollapse opcional. Lo pasamos solo si existe action.
  const canCollapse = typeof (builderActions as any).setNodeCollapsed === "function";

  return (
    <div className={s.shell}>
      <div className={s.layout}>
        <TopBar
          project={project}
          breakpoint={ui.breakpoint as Breakpoint}
          viewport={ui.viewport}
          canUndo={canUndo}
          canRedo={canRedo}
          onUndo={() => builderActions.undo()}
          onRedo={() => builderActions.redo()}
          onSave={() => builderActions.saveCurrent()}
          onNew={() => builderActions.newProject("Mi sitio")}
          onSetBreakpoint={(bp) => builderActions.setBreakpoint(bp)}
          onSetViewport={(v) => builderActions.setViewport(v)}
        />

        <div className={s.main}>
          {/* Left: Blocks + Layers */}
          <aside className={s.panel}>
            <div className={s.panelHeader}>
              <div>
                <div className={s.panelTitle}>Panel</div>
                <div className={s.panelHint}>Bloques + capas</div>
              </div>
              <span className={s.badge}>arrastrar después</span>
            </div>

            <div className={s.panelBody}>
              <div style={{ display: "grid", gap: 14 }}>
                <BlocksPanel onAdd={handleAdd} />

                <div style={{ height: 1, background: "rgba(148,163,184,0.14)" }} />

                <LayersPanel
                  project={project}
                  selectedId={selectedId}
                  onSelect={(id) => builderActions.setSelected(id)}
                  onToggleCollapse={
                    canCollapse ? (id) => (builderActions as any).setNodeCollapsed(id, !project.nodes[id]?.collapsed) : undefined
                  }
                  onDelete={(id) => builderActions.deleteNode(id)}
                  onToggleHidden={(id, hidden) => builderActions.setNodeHidden(id, hidden)}
                  onToggleLocked={(id, locked) => builderActions.setNodeLocked(id, locked)}
                />
              </div>
            </div>
          </aside>

          {/* Center: Canvas */}
          <main className={s.canvasWrap}>
            {hasContent ? (
              <CanvasStage
                project={project}
                selectedId={selectedId}
                hoveredId={ui.hoveredId}
                onSelect={(id) => builderActions.setSelected(id)}
                onHover={(id) => builderActions.setHovered(id)}
                viewport={ui.viewport}
              />
            ) : (
              <div className={s.panel}>
                <div className={s.panelHeader}>
                  <div>
                    <div className={s.panelTitle}>Canvas</div>
                    <div className={s.panelHint}>Empieza agregando un bloque</div>
                  </div>
                  <span className={s.badge}>modo builder</span>
                </div>

                <div className={s.panelBody}>
                  <EmptyState
                    onPrimary={() => builderActions.addNode(project.rootId, "section")}
                    onSecondary={() => builderActions.addNode(project.rootId, "navbar", 0)}
                  />
                </div>
              </div>
            )}
          </main>

          {/* Right: Properties */}
          <aside className={s.panel}>
            <div className={s.panelHeader}>
              <div>
                <div className={s.panelTitle}>Inspector</div>
                <div className={s.panelHint}>Props + estilos</div>
              </div>
              {selectedId ? <span className={s.badge}>sel {selectedId.slice(0, 8)}</span> : <span className={s.badge}>sel —</span>}
            </div>

            <div className={s.panelBody}>
              <PropertiesPanel
                node={selectedNode}
                breakpoint={ui.breakpoint}
                onUpdateProps={(id, patch) => builderActions.updateNodeProps(id, patch)}
                onUpdateStyles={(id, bp, stylePatch) => builderActions.updateNodeStyles(id, bp, stylePatch)}
                onToggleHidden={(id, hidden) => builderActions.setNodeHidden(id, hidden)}
                onToggleLocked={(id, locked) => builderActions.setNodeLocked(id, locked)}
                onToggleCollapsed={
                  canCollapse
                    ? (id, collapsed) => (builderActions as any).setNodeCollapsed(id, collapsed)
                    : undefined
                }
              />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
