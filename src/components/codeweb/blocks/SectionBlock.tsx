// src/components/codeweb/blocks/SectionBlock.tsx

import React from "react";
import type { SectionBlockProps } from "../types";
import { mergeResponsiveStyles, styleFor } from "../utils/layout";

/**
 * Sección / contenedor
 * - centered: centra con margin auto
 * - maxWidth: limita ancho (si no, 100%)
 * - styles: aplica al contenedor
 */

export default function SectionBlock({
  children,
  centered = true,
  maxWidth,
  styles,
  className,
  hidden,
}: React.PropsWithChildren<SectionBlockProps>) {
  if (hidden) return null;

  const merged = mergeResponsiveStyles(styles);

  const base: React.CSSProperties = {
    width: "100%",
    ...(centered ? { marginLeft: "auto", marginRight: "auto" } : null),
    ...(maxWidth != null ? { maxWidth } : null),
  };

  return (
    <section className={className} style={{ ...base, ...styleFor(merged) }}>
      {children}
    </section>
  );
}
