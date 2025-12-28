// src/components/codeweb/builder/TopBar.tsx

import React, { useMemo } from "react";
import s from "./Builder.module.scss";
import type { Breakpoint, CodeWebProject } from "../types";

type TopBarProps = {
  project: CodeWebProject;
  breakpoint: Breakpoint;
  viewport: "desktop" | "mobile";

  canUndo: boolean;
  canRedo: boolean;

  onUndo: () => void;
  onRedo: () => void;

  onSave: () => void;
  onNew: () => void;

  onSetBreakpoint: (bp: Breakpoint) => void;
  onSetViewport: (v: "desktop" | "mobile") => void;
};

function SegButton({
  active,
  label,
  onClick,
  title,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
  title?: string;
}) {
  return (
    <button
      type="button"
      className={`${s.btn} ${active ? s.btnPrimary : s.btnGhost}`}
      style={{ height: 36, padding: "0 10px", borderRadius: 12 }}
      onClick={onClick}
      title={title}
      aria-pressed={active}
    >
      {label}
    </button>
  );
}

export default function TopBar({
  project,
  breakpoint,
  viewport,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onSave,
  onNew,
  onSetBreakpoint,
  onSetViewport,
}: TopBarProps) {
  const updatedLabel = useMemo(() => {
    try {
      const d = new Date(project.updatedAt);
      const hh = String(d.getHours()).padStart(2, "0");
      const mm = String(d.getMinutes()).padStart(2, "0");
      return `${hh}:${mm}`;
    } catch {
      return "—";
    }
  }, [project.updatedAt]);

  return (
    <div className={s.topbar}>
      <div className={s.topbarInner}>
        <div className={s.brand}>
          <span className={s.logoDot} />
          <div className={s.brandText}>CodeWeb</div>
          <div className={s.subText}>{project.name}</div>
        </div>

        <div className={s.actions}>
          <span className={s.badge}>v{project.version}</span>
          <span className={s.badge}>upd {updatedLabel}</span>

          <button
            type="button"
            className={`${s.btn} ${s.btnGhost}`}
            onClick={onUndo}
            disabled={!canUndo}
            title="Undo"
          >
            ↶ <span style={{ fontWeight: 900 }}>Undo</span>
          </button>

          <button
            type="button"
            className={`${s.btn} ${s.btnGhost}`}
            onClick={onRedo}
            disabled={!canRedo}
            title="Redo"
          >
            ↷ <span style={{ fontWeight: 900 }}>Redo</span>
          </button>

          <div style={{ width: 1, height: 26, background: "rgba(148,163,184,0.18)", margin: "0 4px" }} />

          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
            <span className={s.badge}>bp</span>
            {(["base", "sm", "md", "lg"] as Breakpoint[]).map((bp) => (
              <SegButton
                key={bp}
                active={breakpoint === bp}
                label={bp}
                onClick={() => onSetBreakpoint(bp)}
                title={`Breakpoint: ${bp}`}
              />
            ))}
          </div>

          <div style={{ width: 1, height: 26, background: "rgba(148,163,184,0.18)", margin: "0 4px" }} />

          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
            <span className={s.badge}>view</span>
            <SegButton active={viewport === "desktop"} label="desktop" onClick={() => onSetViewport("desktop")} />
            <SegButton active={viewport === "mobile"} label="mobile" onClick={() => onSetViewport("mobile")} />
          </div>

          <div style={{ width: 1, height: 26, background: "rgba(148,163,184,0.18)", margin: "0 4px" }} />

          <button type="button" className={`${s.btn} ${s.btnPrimary}`} onClick={onSave} title="Guardar">
            💾 Guardar
          </button>

          <button type="button" className={`${s.btn} ${s.btnDanger}`} onClick={onNew} title="Nuevo proyecto">
            ＋ Nuevo
          </button>
        </div>
      </div>
    </div>
  );
}
