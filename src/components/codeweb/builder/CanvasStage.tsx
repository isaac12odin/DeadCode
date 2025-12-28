// src/components/codeweb/builder/CanvasStage.tsx

import React, { useMemo } from "react";
import s from "./Builder.module.scss";
import WebRenderer from "../renderer/WebRenderer";
import type { CodeWebProject, NodeId } from "../types";

type CanvasStageProps = {
  project: CodeWebProject;

  selectedId: NodeId | null;
  hoveredId: NodeId | null;

  onSelect: (id: NodeId) => void;
  onHover: (id: NodeId | null) => void;

  viewport: "desktop" | "mobile";
};

/**
 * CanvasStage
 * - Contiene el “papel” blanco donde renderizamos la web.
 * - Simula viewport (desktop/mobile) sin romper el layout.
 * - Deja el renderer en modo builder (seleccionable).
 */
export default function CanvasStage({
  project,
  selectedId,
  hoveredId,
  onSelect,
  onHover,
  viewport,
}: CanvasStageProps) {
  const frameStyle = useMemo<React.CSSProperties>(() => {
    if (viewport === "mobile") {
      return {
        width: 390, // iPhone-ish
        maxWidth: "92vw",
        margin: "0 auto",
        borderRadius: 22,
        overflow: "hidden",
        border: "1px solid rgba(15,23,42,0.12)",
        boxShadow: "0 22px 60px rgba(0,0,0,0.20)",
        background: "#ffffff",
      };
    }

    return {
      width: "100%",
      borderRadius: 18,
      overflow: "hidden",
      border: "1px solid rgba(15,23,42,0.08)",
      background: "#ffffff",
    };
  }, [viewport]);

  return (
    <div className={s.canvasWrap}>
      <div className={s.canvasCard}>
        <div className={s.canvasTop}>
          <div className={s.canvasTitle}>Canvas</div>
          <div className={s.canvasMeta}>
            <span className={s.pill}>modo: builder</span>
            <span className={s.pill}>viewport: {viewport}</span>
          </div>
        </div>

        <div className={s.canvasInner}>
          <div className={s.canvasPaper} style={{ background: "transparent" }}>
            <div style={frameStyle}>
              <WebRenderer
                project={project}
                mode="builder"
                selectedId={selectedId}
                hoveredId={hoveredId}
                onSelect={onSelect}
                onHover={onHover}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
