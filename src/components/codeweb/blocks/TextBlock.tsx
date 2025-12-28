// src/components/codeweb/blocks/TextBlock.tsx

import React from "react";
import type { TextBlockProps, TextTag } from "../types";
import { mergeResponsiveStyles, styleFor } from "../utils/layout";

const TAGS: TextTag[] = ["p", "span", "h1", "h2", "h3", "h4", "h5", "h6"];

export default function TextBlock({ text, as = "p", styles, className, hidden }: TextBlockProps) {
  if (hidden) return null;

  const Tag = (TAGS.includes(as) ? as : "p") as keyof JSX.IntrinsicElements;
  const computed = mergeResponsiveStyles(styles);

  return (
    <Tag className={className} style={styleFor(computed)}>
      {text}
    </Tag>
  );
}
