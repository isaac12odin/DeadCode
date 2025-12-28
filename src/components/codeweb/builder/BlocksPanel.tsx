// src/components/codeweb/builder/BlocksPanel.tsx

import React, { useMemo, useState } from "react";
import s from "./Builder.module.scss";
import type { BlockType} from "../types";

type BlockDef = {
  type: Exclude<BlockType, "root">;
  title: string;
  desc: string;
  badge?: string;
};

const ALL_BLOCKS: BlockDef[] = [
  { type: "section", title: "Sección", desc: "Contenedor blanco. Base para armar tu layout.", badge: "layout" },
  { type: "navbar", title: "Navbar", desc: "Menú responsive pro (desktop + móvil).", badge: "pro" },
  { type: "text", title: "Texto", desc: "Párrafo o título (h1-h6).", badge: "content" },
  { type: "button", title: "Botón", desc: "CTA con link o acción.", badge: "cta" },
  { type: "image", title: "Imagen", desc: "Imagen con fit, link opcional.", badge: "media" },
];

type BlocksPanelProps = {
  onAdd: (type: Exclude<BlockType, "root">) => void;
};

export default function BlocksPanel({ onAdd }: BlocksPanelProps) {
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return ALL_BLOCKS;

    return ALL_BLOCKS.filter((b) => {
      return (
        b.title.toLowerCase().includes(query) ||
        b.desc.toLowerCase().includes(query) ||
        (b.badge ?? "").toLowerCase().includes(query) ||
        b.type.toLowerCase().includes(query)
      );
    });
  }, [q]);

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div style={{ display: "grid", gap: 8 }}>
        <div className={s.panelTitle}>Bloques</div>
        <div className={s.panelHint}>Arma tu web con piezas.</div>

        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Buscar bloque…"
          style={{
            width: "100%",
            height: 40,
            borderRadius: 14,
            border: "1px solid rgba(148,163,184,0.22)",
            background: "rgba(255,255,255,0.06)",
            color: "rgba(255,255,255,0.92)",
            padding: "0 12px",
            outline: "none",
          }}
        />
      </div>

      <div className={s.scroll} style={{ paddingRight: 2 }}>
        <div style={{ display: "grid", gap: 10 }}>
          {filtered.map((b) => (
            <button
              key={b.type}
              type="button"
              onClick={() => onAdd(b.type)}
              className={s.btn}
              style={{
                width: "100%",
                justifyContent: "space-between",
                height: "auto",
                padding: "12px 12px",
                borderRadius: 16,
              }}
            >
              <span style={{ display: "grid", gap: 4, textAlign: "left" }}>
                <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontWeight: 900, letterSpacing: "-0.02em" }}>{b.title}</span>
                  {b.badge ? <span className={s.badge}>{b.badge}</span> : null}
                </span>
                <span style={{ color: "rgba(255,255,255,0.72)", fontWeight: 700, fontSize: 12 }}>
                  {b.desc}
                </span>
              </span>

              <span
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 12,
                  display: "grid",
                  placeItems: "center",
                  border: "1px solid rgba(148,163,184,0.22)",
                  background: "rgba(255,255,255,0.04)",
                  flex: "0 0 auto",
                }}
                aria-hidden="true"
              >
                +
              </span>
            </button>
          ))}

          {filtered.length === 0 ? (
            <div style={{ padding: 12, color: "rgba(255,255,255,0.72)", fontWeight: 700 }}>
              No hay resultados. No inventes bloques… aún.
            </div>
          ) : null}
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <span className={s.pill}>Click para agregar</span>
        <span className={s.pill}>Luego editas props</span>
      </div>
    </div>
  );
}
