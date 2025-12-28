// src/components/codeweb/blocks/ImageBlock.tsx

import React from "react";
import type { ImageBlockProps } from "../types";
import { mergeResponsiveStyles, styleFor } from "../utils/layout";

/**
 * Imagen renderizable.
 * - Si trae href => imagen clickeable (<a><img/></a>)
 * - fit controla object-fit
 * - styles aplica al contenedor (wrapper) para control de tamaño/ratio/bordes
 */

export default function ImageBlock({
  src,
  alt = "",
  fit = "cover",
  href,
  target = "_self",
  styles,
  className,
  hidden,
}: ImageBlockProps) {
  if (hidden) return null;

  const merged = mergeResponsiveStyles(styles);

  const wrapperStyle: React.CSSProperties = {
    display: "block",
    width: "100%",
    overflow: "hidden",
    ...styleFor(merged),
  };

  const imgStyle: React.CSSProperties = {
    display: "block",
    width: "100%",
    height: "100%",
    objectFit: fit,
  };

  const img = <img src={src} alt={alt} style={imgStyle} />;

  if (href) {
    const rel = target === "_blank" ? "noreferrer noopener" : undefined;
    return (
      <a className={className} href={href} target={target} rel={rel} style={wrapperStyle}>
        {img}
      </a>
    );
  }

  return (
    <div className={className} style={wrapperStyle}>
      {img}
    </div>
  );
}
