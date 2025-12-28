// src/components/codeweb/utils/layout.ts

import type { ResponsiveStyles, Style } from "../types";

export function mergeResponsiveStyles(styles?: ResponsiveStyles): Style {
  // MVP: solo base. Luego lo hacemos dependiente del breakpoint.
  return (styles?.base ?? {}) as Style;
}

export function styleFor(style: Style): React.CSSProperties {
  return style as React.CSSProperties;
}
