// src/components/codeweb/builder/EmptyState.tsx

import React from "react";
import s from "./Builder.module.scss";

type EmptyStateProps = {
  title?: string;
  subtitle?: string;
  onPrimary?: () => void;
  primaryLabel?: string;
  onSecondary?: () => void;
  secondaryLabel?: string;
};

export default function EmptyState({
  title = "Tu sitio está vacío",
  subtitle = "Agrega un bloque y empieza a armar tu web como si supieras… porque sí sabes.",
  onPrimary,
  primaryLabel = "Agregar Sección",
  onSecondary,
  secondaryLabel = "Agregar Navbar",
}: EmptyStateProps) {
  return (
    <div
      style={{
        padding: 18,
        display: "grid",
        gap: 12,
        placeItems: "center",
        textAlign: "center",
      }}
    >
      <div style={{ maxWidth: 520 }}>
        <div style={{ fontWeight: 900, letterSpacing: "-0.02em", fontSize: 20 }}>
          {title}
        </div>
        <div style={{ marginTop: 6, color: "rgba(255,255,255,0.72)", lineHeight: 1.5 }}>
          {subtitle}
        </div>
      </div>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
        <button type="button" className={`${s.btn} ${s.btnPrimary}`} onClick={onPrimary}>
          {primaryLabel}
        </button>
        <button type="button" className={`${s.btn} ${s.btnGhost}`} onClick={onSecondary}>
          {secondaryLabel}
        </button>
      </div>

      <div
        style={{
          display: "flex",
          gap: 8,
          flexWrap: "wrap",
          justifyContent: "center",
          marginTop: 4,
        }}
      >
        <span className={s.pill}>Arrastra bloques</span>
        <span className={s.pill}>Edita propiedades</span>
        <span className={s.pill}>Guarda tu proyecto</span>
      </div>
    </div>
  );
}
