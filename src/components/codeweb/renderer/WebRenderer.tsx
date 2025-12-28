/* eslint-disable @typescript-eslint/no-explicit-any */
// src/components/codeweb/renderer/WebRenderer.tsx

import React, { useMemo } from "react";
import RenderNode from "./RenderNode";
import type { RenderMode } from "./RenderNode";
import type { CodeWebProject, RootProps } from "../types";
import { mergeResponsiveStyles, styleFor } from "../utils/layout";

type WebRendererProps = {
  project: CodeWebProject;

  /** preview = usuario final, builder = seleccionable (no navega links) */
  mode?: RenderMode;

  selectedId?: string | null;
  hoveredId?: string | null;

  onSelect?: (id: string) => void;
  onHover?: (id: string | null) => void;

  className?: string;

  /**
   * Si quieres renderizar en un contenedor (ej: iframe/card) sin forzar 100vh.
   * Default: true (comportamiento “sitio”).
   */
  fullHeight?: boolean;

  /**
   * Padding global del sitio (si el root no define nada).
   * Default: 0
   */
  sitePadding?: number | string;
};

/**
 * WebRenderer
 * - Renderiza el proyecto completo.
 * - Root controla "sitio": fondo, maxWidth y estilos base.
 * - No sabe nada de Panels/Store.
 * - Evita errores runtime por imports de types (RenderMode se importa como type).
 */
export default function WebRenderer({
  project,
  mode = "preview",
  selectedId,
  hoveredId,
  onSelect,
  onHover,
  className,
  fullHeight = true,
  sitePadding = 0,
}: WebRendererProps) {
  const root = project.nodes[project.rootId];
  const rootProps = (root?.props ?? {}) as RootProps;

  const rootMerged = useMemo(() => mergeResponsiveStyles(rootProps.styles), [rootProps.styles]);

  const siteBg =
    rootProps.siteBackground ??
    (rootMerged as any)?.backgroundColor ??
    "#f3f4f6";

  const siteMaxWidth = rootProps.siteMaxWidth ?? 1100;

  // Estilo del “body” del sitio
  const outerStyle: React.CSSProperties = {
    width: "100%",
    backgroundColor: siteBg,
    ...(fullHeight ? { minHeight: "100vh" } : null),
    ...styleFor(rootMerged),
  };

  // “Canvas” del sitio (centra y limita ancho)
  const innerStyle: React.CSSProperties = {
    width: "100%",
    maxWidth: siteMaxWidth as any,
    marginLeft: "auto",
    marginRight: "auto",
    padding: sitePadding as any,
  };

  // UX en builder: evita selección de texto + asegura clicks consistentes
  const builderUX: React.CSSProperties =
    mode === "builder"
      ? {
          userSelect: "none",
          WebkitUserSelect: "none",
          cursor: "default",
        }
      : {};

  // Guardas básicas por si el JSON viene roto (mejor render parcial que crash)
  if (!project?.rootId || !project?.nodes?.[project.rootId]) {
    return (
      <div
        className={className}
        style={{
          ...outerStyle,
          ...builderUX,
          display: "grid",
          placeItems: "center",
          padding: 24,
          color: "#111827",
        }}
      >
        <div style={{ maxWidth: 680 }}>
          <div style={{ fontWeight: 900, fontSize: 18, marginBottom: 6 }}>
            Proyecto inválido
          </div>
          <div style={{ opacity: 0.8, lineHeight: 1.5 }}>
            Falta <code>rootId</code> o el nodo raíz no existe en <code>nodes</code>.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={className} style={{ ...outerStyle, ...builderUX }}>
      <div style={innerStyle}>
        <RenderNode
          project={project}
          nodeId={project.rootId}
          mode={mode}
          selectedId={selectedId}
          hoveredId={hoveredId}
          onSelect={onSelect}
          onHover={onHover}
        />
      </div>
    </div>
  );
}
