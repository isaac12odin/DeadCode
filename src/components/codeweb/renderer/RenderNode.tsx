/* eslint-disable @typescript-eslint/no-explicit-any */
// src/components/codeweb/renderer/RenderNode.tsx

import React from "react";
import type { AnyNode, CodeWebProject, NodeId } from "../types";
import { blockRegistry, hasBlock } from "../registry";

export type RenderMode = "preview" | "builder";

type RenderNodeProps = {
  project: CodeWebProject;
  nodeId: NodeId;

  /** preview = como usuario final, builder = seleccionable (no navega links) */
  mode?: RenderMode;

  selectedId?: NodeId | null;
  hoveredId?: NodeId | null;

  onSelect?: (id: NodeId) => void;
  onHover?: (id: NodeId | null) => void;
};

function getNode(project: CodeWebProject, nodeId: NodeId): AnyNode | null {
  return project.nodes[nodeId] ?? null;
}

function isHidden(node: AnyNode): boolean {
  return !!(node.props as any)?.hidden;
}

function wrapperTagFor(node: AnyNode): keyof JSX.IntrinsicElements {
  if (node.type === "text") {
    const as = (node.props as any)?.as;
    return as === "span" ? "span" : "div";
  }
  return "div";
}

function wrapperStyle(mode: RenderMode, selected: boolean, hovered: boolean): React.CSSProperties {
  if (mode !== "builder") return {};

  const outline = selected
    ? "2px solid rgba(59,130,246,0.95)"
    : hovered
      ? "1px dashed rgba(59,130,246,0.65)"
      : "1px dashed rgba(148,163,184,0.0)";

  return {
    position: "relative",
    outline,
    outlineOffset: 2,
    borderRadius: 12,
    cursor: "pointer",
  };
}

export default function RenderNode({
  project,
  nodeId,
  mode = "preview",
  selectedId,
  hoveredId,
  onSelect,
  onHover,
}: RenderNodeProps) {
  const node = getNode(project, nodeId);
  if (!node) return null;
  if (isHidden(node)) return null;

  // Root: no se renderiza como bloque; solo despacha hijos
  if (node.type === "root") {
    return (
      <>
        {(node.children ?? []).map((cid) => (
          <RenderNode
            key={cid}
            project={project}
            nodeId={cid}
            mode={mode}
            selectedId={selectedId}
            hoveredId={hoveredId}
            onSelect={onSelect}
            onHover={onHover}
          />
        ))}
      </>
    );
  }

  // Render del bloque según registry
  if (!hasBlock(node.type)) return null;
  const Block = blockRegistry[node.type];

  const children =
    node.type === "section"
      ? (node.children ?? []).map((cid) => (
          <RenderNode
            key={cid}
            project={project}
            nodeId={cid}
            mode={mode}
            selectedId={selectedId}
            hoveredId={hoveredId}
            onSelect={onSelect}
            onHover={onHover}
          />
        ))
      : null;

  const selected = !!selectedId && selectedId === node.id;
  const hovered = !!hoveredId && hoveredId === node.id;

  const wrapperTag = wrapperTagFor(node);

  const handleClick = (e: React.MouseEvent) => {
    if (mode !== "builder") return;

    // En builder NO navegamos links, solo seleccionamos
    e.preventDefault();
    e.stopPropagation();
    onSelect?.(node.id);
  };

  const handleEnter = () => {
    if (mode !== "builder") return;
    onHover?.(node.id);
  };

  const handleLeave = () => {
    if (mode !== "builder") return;
    onHover?.(null);
  };

  return React.createElement(
    wrapperTag,
    {
      'data-codeweb-node-id': node.id,
      'data-codeweb-node-type': node.type,
      onClick: handleClick,
      onMouseEnter: handleEnter,
      onMouseLeave: handleLeave,
      style: wrapperStyle(mode, selected, hovered),
    },
    // @ts-expect-error — props tipadas por BlockPropsMap en runtime; aquí es union
    <Block {...(node.props as any)}>{children}</Block>
  );
}
