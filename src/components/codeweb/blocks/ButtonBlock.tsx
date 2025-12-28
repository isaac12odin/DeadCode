// src/components/codeweb/blocks/ButtonBlock.tsx

import React from "react";
import type { ButtonBlockProps } from "../types";
import { mergeResponsiveStyles, styleFor } from "../utils/layout";
/**
 * Botón/Link renderizable.
 * - Si trae href => <a>
 * - Si no trae href => <button>
 * - variant solo afecta estilos por default (si no te mandan styles).
 */

function defaultStyleByVariant(variant: ButtonBlockProps["variant"]): React.CSSProperties {
  switch (variant) {
    case "outline":
      return {
        backgroundColor: "transparent",
        borderWidth: 1,
        borderStyle: "solid",
        borderColor: "#111827",
        color: "#111827",
      };
    case "ghost":
      return {
        backgroundColor: "transparent",
        color: "#111827",
      };
    case "solid":
    default:
      return {
        backgroundColor: "#111827",
        color: "#ffffff",
      };
  }
}

export default function ButtonBlock({
  label,
  href,
  target = "_self",
  variant = "solid",
  styles,
  className,
  hidden,
}: ButtonBlockProps) {
  if (hidden) return null;

  const merged = mergeResponsiveStyles(styles);
  const baseDefault: React.CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: "10px 14px",
    borderRadius: 12,
    fontWeight: 700,
    textDecoration: "none",
    cursor: "pointer",
    userSelect: "none",
    border: "none",
    ...defaultStyleByVariant(variant),
  };

  const computed = { ...baseDefault, ...styleFor(merged) };

  if (href) {
    const rel = target === "_blank" ? "noreferrer noopener" : undefined;

    return (
      <a className={className} href={href} target={target} rel={rel} style={computed}>
        {label}
      </a>
    );
  }

  return (
    <button className={className} type="button" style={computed}>
      {label}
    </button>
  );
}
