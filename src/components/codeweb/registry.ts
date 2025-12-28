// src/components/codeweb/registry.ts

import type{ BlockType } from "./types";

import TextBlock from "./blocks/TextBlock";
import ButtonBlock from "./blocks/ButtonBlock";
import ImageBlock from "./blocks/ImageBlock";
import SectionBlock from "./blocks/SectionBlock";
import NavbarBlock from "./blocks/NavbarBlock";

/**
 * Registry
 * - Mapa: type -> componente de render
 * - Permite extender bloques sin tocar el renderer (solo registras aquí).
 *
 * Nota: Root no se renderiza como bloque “visual”,
 * se maneja como contenedor en WebRenderer.
 */

export const blockRegistry: Record<
  Exclude<BlockType, "root">,
  React.ComponentType<Record<string, unknown>>
> = {
  section: SectionBlock,
  text: TextBlock,
  button: ButtonBlock,
  image: ImageBlock,
  navbar: NavbarBlock,
};

export function hasBlock(type: BlockType): type is Exclude<BlockType, "root"> {
  return type !== "root" && type in blockRegistry;
}
