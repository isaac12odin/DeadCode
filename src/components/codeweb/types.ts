// src/components/codeweb/types.ts

/* ==========================================================================
   CodeWeb Builder — Tipos base (JSON serializable)
   - Diseñado para: normalizar nodos, renderizar por registry, y guardar/cargar.
   ========================================================================== */

export const SCHEMA_VERSION = 1 as const;
export type SchemaVersion = typeof SCHEMA_VERSION;

export type NodeId = string;

/** Breakpoints simples para estilos responsive dentro del builder */
export type Breakpoint = "base" | "sm" | "md" | "lg";

/** Valores típicos de estilo (CSS-in-JS friendly) */
export type StyleValue = string | number;

/** Estilos permitidos (mínimo viable, extensible) */
export type Style = Partial<{
  // layout
  display: "block" | "inline-block" | "flex" | "grid" | "none";
  flexDirection: "row" | "column";
  justifyContent:
    | "flex-start"
    | "center"
    | "flex-end"
    | "space-between"
    | "space-around"
    | "space-evenly";
  alignItems: "flex-start" | "center" | "flex-end" | "stretch";
  gap: StyleValue;

  // sizing
  width: StyleValue;
  height: StyleValue;
  minWidth: StyleValue;
  minHeight: StyleValue;
  maxWidth: StyleValue;
  maxHeight: StyleValue;

  // spacing
  padding: StyleValue;
  paddingTop: StyleValue;
  paddingRight: StyleValue;
  paddingBottom: StyleValue;
  paddingLeft: StyleValue;

  margin: StyleValue;
  marginTop: StyleValue;
  marginRight: StyleValue;
  marginBottom: StyleValue;
  marginLeft: StyleValue;

  // typography
  color: string;
  fontSize: StyleValue;
  fontWeight: StyleValue;
  lineHeight: StyleValue;
  textAlign: "left" | "center" | "right" | "justify";
  letterSpacing: StyleValue;

  // visuals
  backgroundColor: string;
  backgroundImage: string; // url(...) o linear-gradient(...)
  backgroundSize: "cover" | "contain" | "auto";
  backgroundPosition: string;

  borderRadius: StyleValue;
  borderWidth: StyleValue;
  borderColor: string;
  borderStyle: "solid" | "dashed" | "dotted" | "none";
  boxShadow: string;
  opacity: StyleValue;

  // misc
  overflow: "visible" | "hidden" | "scroll" | "auto";
}>;

/** Estilos por breakpoint */
export type ResponsiveStyles = Partial<Record<Breakpoint, Style>>;

/** Props comunes para cualquier bloque */
export type CommonProps = {
  /** estilos del bloque (por breakpoint) */
  styles?: ResponsiveStyles;
  /** clases opcionales (por si quieres permitir Tailwind/SCSS hooks) */
  className?: string;
  /** estado de visibilidad */
  hidden?: boolean;
  /** nota interna del editor (no se renderiza) */
  note?: string;
};

/* ==========================================================================
   Bloques disponibles (MVP)
   ========================================================================== */

export const BLOCK_TYPES = [
  "root",
  "section",
  "text",
  "button",
  "image",
  "navbar",
] as const;

export type BlockType = (typeof BLOCK_TYPES)[number];

/** Tipos de heading para TextBlock */
export type TextTag = "p" | "span" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

/** Link target */
export type LinkTarget = "_self" | "_blank";

/* ==========================================================================
   Props específicas por bloque
   ========================================================================== */

export type RootProps = CommonProps & {
  /** ancho máximo del sitio (ej: 1200) */
  siteMaxWidth?: StyleValue;
  /** color de fondo general */
  siteBackground?: string;
};

export type SectionBlockProps = CommonProps & {
  /** ancho máximo de esta sección (si no, hereda del sitio) */
  maxWidth?: StyleValue;
  /** centra contenido (container) */
  centered?: boolean;
};

export type TextBlockProps = CommonProps & {
  text: string;
  as?: TextTag;
};

export type ButtonBlockProps = CommonProps & {
  label: string;
  href?: string;
  target?: LinkTarget;
  variant?: "solid" | "outline" | "ghost";
};

export type ImageBlockProps = CommonProps & {
  src: string;
  alt?: string;
  fit?: "cover" | "contain";
  href?: string;
  target?: LinkTarget;
};

export type NavbarItem = {
  id: string;
  label: string;
  href: string;
  target?: LinkTarget;
};

export type NavbarBlockProps = CommonProps & {
  brandText?: string;
  brandHref?: string;
  items: NavbarItem[];
  sticky?: boolean;
};

/** Mapa tipo->props para tipado fuerte */
export type BlockPropsMap = {
  root: RootProps;
  section: SectionBlockProps;
  text: TextBlockProps;
  button: ButtonBlockProps;
  image: ImageBlockProps;
  navbar: NavbarBlockProps;
};

/* ==========================================================================
   Nodo (árbol normalizado)
   ========================================================================== */

export type NodeBase<T extends BlockType> = {
  id: NodeId;
  type: T;

  /** relación */
  parentId: NodeId | null;
  children: NodeId[];

  /** estado del editor */
  locked?: boolean; // no se puede mover/editar
  collapsed?: boolean; // para LayersPanel

  /** props serializables */
  props: BlockPropsMap[T];
};

/** Nodos concretos */
export type RootNode = NodeBase<"root">;
export type SectionNode = NodeBase<"section">;
export type TextNode = NodeBase<"text">;
export type ButtonNode = NodeBase<"button">;
export type ImageNode = NodeBase<"image">;
export type NavbarNode = NodeBase<"navbar">;

export type AnyNode =
  | RootNode
  | SectionNode
  | TextNode
  | ButtonNode
  | ImageNode
  | NavbarNode;

/* ==========================================================================
   Proyecto (lo que se guarda como JSON)
   ========================================================================== */

export type CodeWebProject = {
  version: SchemaVersion;

  id: string;
  name: string;

  createdAt: string; // ISO string
  updatedAt: string; // ISO string

  /** nodo raíz del sitio */
  rootId: NodeId;

  /** store normalizado */
  nodes: Record<NodeId, AnyNode>;

  /** metadata opcional */
  meta?: {
    description?: string;
    lastOpenedAt?: string; // ISO
  };
};

/* ==========================================================================
   Tipos para export/import
   ========================================================================== */

export type ProjectExport = {
  schema: "codeweb-project";
  project: CodeWebProject;
};

/* ==========================================================================
   Helpers de tipos (por si los necesitas en el store/renderer)
   ========================================================================== */

export const CONTAINER_BLOCKS: BlockType[] = ["root", "section", "navbar"];
export const LEAF_BLOCKS: BlockType[] = ["text", "button", "image"];

export function isContainerBlock(type: BlockType): type is "root" | "section" | "navbar" {
  return (CONTAINER_BLOCKS as string[]).includes(type);
}
