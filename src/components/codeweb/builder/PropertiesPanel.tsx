/* eslint-disable @typescript-eslint/no-explicit-any */
// src/components/codeweb/builder/PropertiesPanel.tsx

import React, { useMemo } from "react";
import s from "./Builder.module.scss";
import  type{
  AnyNode,
  Breakpoint,
  NavbarItem,
  StyleValue,
  TextTag,
} from "../types";
import { createShortId } from "../utils/id";

type PropertiesPanelProps = {
  node: AnyNode | null;
  breakpoint: Breakpoint;

  onUpdateProps: (id: string, patch: Record<string, any>) => void;
  onUpdateStyles: (id: string, bp: Breakpoint, stylePatch: Record<string, any>) => void;

  onToggleHidden?: (id: string, hidden: boolean) => void;
  onToggleLocked?: (id: string, locked: boolean) => void;
  onToggleCollapsed?: (id: string, collapsed: boolean) => void;
};

function isEmpty(v: unknown) {
  return v === "" || v === null || v === undefined;
}


function toStyleValueOrUndefined(v: string): StyleValue | undefined {
  const t = v.trim();
  if (!t) return undefined;
  // Si es número puro => number, si no => string (ej: "16px", "1.2rem", "100%")
  const n = Number(t);
  if (String(n) === t) return n;
  return t;
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div style={{ display: "grid", gap: 6 }}>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 10 }}>
        <div style={{ fontWeight: 900, letterSpacing: "-0.02em" }}>{label}</div>
        {hint ? <div style={{ fontSize: 12, color: "rgba(255,255,255,0.62)", fontWeight: 700 }}>{hint}</div> : null}
      </div>
      {children}
    </div>
  );
}

function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      style={{
        width: "100%",
        height: 40,
        borderRadius: 14,
        border: "1px solid rgba(148,163,184,0.22)",
        background: "rgba(255,255,255,0.06)",
        color: "rgba(255,255,255,0.92)",
        padding: "0 12px",
        outline: "none",
        ...(props.style as any),
      }}
    />
  );
}

function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      style={{
        width: "100%",
        minHeight: 88,
        borderRadius: 14,
        border: "1px solid rgba(148,163,184,0.22)",
        background: "rgba(255,255,255,0.06)",
        color: "rgba(255,255,255,0.92)",
        padding: "10px 12px",
        outline: "none",
        resize: "vertical",
        ...(props.style as any),
      }}
    />
  );
}

function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      style={{
        width: "100%",
        height: 40,
        borderRadius: 14,
        border: "1px solid rgba(148,163,184,0.22)",
        background: "rgba(255,255,255,0.06)",
        color: "rgba(255,255,255,0.92)",
        padding: "0 10px",
        outline: "none",
      }}
    />
  );
}

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      className={`${s.btn} ${checked ? s.btnPrimary : s.btnGhost}`}
      style={{ height: 38, padding: "0 12px" }}
      onClick={() => onChange(!checked)}
      aria-pressed={checked}
    >
      {label}: {checked ? "ON" : "OFF"}
    </button>
  );
}

export default function PropertiesPanel({
  node,
  breakpoint,
  onUpdateProps,
  onUpdateStyles,
  onToggleHidden,
  onToggleLocked,
  onToggleCollapsed,
}: PropertiesPanelProps) {
  const propsAny = useMemo(() => (node?.props ?? {}) as any, [node]);

  const currentStyle = useMemo(() => {
    const styles = (propsAny?.styles ?? {}) as Record<string, any>;
    return (styles?.[breakpoint] ?? {}) as Record<string, any>;
  }, [propsAny, breakpoint]);

  const setProp = (patch: Record<string, any>) => {
    if (!node) return;
    onUpdateProps(node.id, patch);
  };

  const setStyle = (stylePatch: Record<string, any>) => {
    if (!node) return;
    onUpdateStyles(node.id, breakpoint, stylePatch);
  };

  if (!node) {
    return (
      <div style={{ display: "grid", gap: 12 }}>
        <div>
          <div className={s.panelTitle}>Propiedades</div>
          <div className={s.panelHint}>Selecciona un bloque para editar.</div>
        </div>

        <div style={{ padding: 14, borderRadius: 16, border: "1px solid rgba(148,163,184,0.14)", background: "rgba(255,255,255,0.04)" }}>
          <div style={{ fontWeight: 900, letterSpacing: "-0.02em" }}>Nada seleccionado</div>
          <div style={{ marginTop: 6, color: "rgba(255,255,255,0.72)", fontWeight: 700, lineHeight: 1.5 }}>
            Tip: usa “Capas” o haz click en el canvas para seleccionar.
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <span className={s.pill}>Texto</span>
          <span className={s.pill}>Estilos</span>
          <span className={s.pill}>Links</span>
        </div>
      </div>
    );
  }

  const hidden = !!propsAny.hidden;
  const locked = !!node.locked;
  const collapsed = !!node.collapsed;

  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div>
        <div className={s.panelTitle}>Propiedades</div>
        <div className={s.panelHint}>
          {node.type} • {node.id.slice(0, 14)} • bp: <b>{breakpoint}</b>
        </div>
      </div>

      {/* Toggles rápidos */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <Toggle checked={hidden} onChange={(v) => onToggleHidden?.(node.id, v)} label="Oculto" />
        <Toggle checked={locked} onChange={(v) => onToggleLocked?.(node.id, v)} label="Lock" />
        {(node.type === "root" || node.type === "section" || node.type === "navbar") ? (
          <Toggle checked={collapsed} onChange={(v) => onToggleCollapsed?.(node.id, v)} label="Colapsado" />
        ) : null}
      </div>

      {/* Controles por tipo */}
      <div className={s.scroll} style={{ paddingRight: 2 }}>
        <div style={{ display: "grid", gap: 14 }}>
          {node.type === "text" ? (
            <div style={{ display: "grid", gap: 12 }}>
              <Field label="Texto" hint="contenido">
                <Textarea
                  value={String(propsAny.text ?? "")}
                  onChange={(e) => setProp({ text: e.target.value })}
                  placeholder="Escribe tu texto…"
                />
              </Field>

              <Field label="Etiqueta" hint="p / h1…">
                <Select
                  value={(propsAny.as ?? "p") as TextTag}
                  onChange={(e) => setProp({ as: e.target.value })}
                >
                  {(["p", "span", "h1", "h2", "h3", "h4", "h5", "h6"] as TextTag[]).map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
          ) : null}

          {node.type === "button" ? (
            <div style={{ display: "grid", gap: 12 }}>
              <Field label="Label" hint="texto del botón">
                <Input
                  value={String(propsAny.label ?? "")}
                  onChange={(e) => setProp({ label: e.target.value })}
                  placeholder="Comprar ahora…"
                />
              </Field>

              <Field label="Link (href)" hint="opcional">
                <Input
                  value={String(propsAny.href ?? "")}
                  onChange={(e) => setProp({ href: e.target.value })}
                  placeholder="# / https://…"
                />
              </Field>

              <Field label="Target">
                <Select
                  value={String(propsAny.target ?? "_self")}
                  onChange={(e) => setProp({ target: e.target.value })}
                >
                  <option value="_self">_self</option>
                  <option value="_blank">_blank</option>
                </Select>
              </Field>

              <Field label="Variante">
                <Select
                  value={String(propsAny.variant ?? "solid")}
                  onChange={(e) => setProp({ variant: e.target.value })}
                >
                  <option value="solid">solid</option>
                  <option value="outline">outline</option>
                  <option value="ghost">ghost</option>
                </Select>
              </Field>
            </div>
          ) : null}

          {node.type === "image" ? (
            <div style={{ display: "grid", gap: 12 }}>
              <Field label="SRC" hint="url">
                <Input
                  value={String(propsAny.src ?? "")}
                  onChange={(e) => setProp({ src: e.target.value })}
                  placeholder="https://…"
                />
              </Field>

              <Field label="Alt" hint="accesibilidad">
                <Input
                  value={String(propsAny.alt ?? "")}
                  onChange={(e) => setProp({ alt: e.target.value })}
                  placeholder="Descripción corta…"
                />
              </Field>

              <Field label="Fit">
                <Select
                  value={String(propsAny.fit ?? "cover")}
                  onChange={(e) => setProp({ fit: e.target.value })}
                >
                  <option value="cover">cover</option>
                  <option value="contain">contain</option>
                </Select>
              </Field>

              <Field label="Link (href)" hint="opcional">
                <Input
                  value={String(propsAny.href ?? "")}
                  onChange={(e) => setProp({ href: e.target.value })}
                  placeholder="# / https://…"
                />
              </Field>

              <Field label="Target">
                <Select
                  value={String(propsAny.target ?? "_self")}
                  onChange={(e) => setProp({ target: e.target.value })}
                >
                  <option value="_self">_self</option>
                  <option value="_blank">_blank</option>
                </Select>
              </Field>
            </div>
          ) : null}

          {node.type === "section" ? (
            <div style={{ display: "grid", gap: 12 }}>
              <Field label="Centrado" hint="container">
                <Select
                  value={String(!!propsAny.centered)}
                  onChange={(e) => setProp({ centered: e.target.value === "true" })}
                >
                  <option value="true">true</option>
                  <option value="false">false</option>
                </Select>
              </Field>

              <Field label="Max width" hint="ej: 900 / 100%">
                <Input
                  value={isEmpty(propsAny.maxWidth) ? "" : String(propsAny.maxWidth)}
                  onChange={(e) => setProp({ maxWidth: toStyleValueOrUndefined(e.target.value) })}
                  placeholder="900"
                />
              </Field>
            </div>
          ) : null}

          {node.type === "navbar" ? (
            <div style={{ display: "grid", gap: 12 }}>
              <Field label="Brand text">
                <Input
                  value={String(propsAny.brandText ?? "")}
                  onChange={(e) => setProp({ brandText: e.target.value })}
                  placeholder="Mi Marca"
                />
              </Field>

              <Field label="Brand href">
                <Input
                  value={String(propsAny.brandHref ?? "")}
                  onChange={(e) => setProp({ brandHref: e.target.value })}
                  placeholder="# / https://…"
                />
              </Field>

              <Field label="Sticky" hint="se pega arriba">
                <Select
                  value={String(!!propsAny.sticky)}
                  onChange={(e) => setProp({ sticky: e.target.value === "true" })}
                >
                  <option value="true">true</option>
                  <option value="false">false</option>
                </Select>
              </Field>

              <div style={{ height: 1, background: "rgba(148,163,184,0.14)", margin: "6px 0" }} />

              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                <div>
                  <div style={{ fontWeight: 900, letterSpacing: "-0.02em" }}>Items</div>
                  <div style={{ fontSize: 12, color: "rgba(255,255,255,0.62)", fontWeight: 700 }}>
                    Links del menú
                  </div>
                </div>

                <button
                  type="button"
                  className={`${s.btn} ${s.btnPrimary}`}
                  style={{ height: 38 }}
                  onClick={() => {
                    const next: NavbarItem[] = Array.isArray(propsAny.items) ? [...propsAny.items] : [];
                    next.push({
                      id: createShortId("item"),
                      label: `Link ${next.length + 1}`,
                      href: "#",
                      target: "_self",
                    });
                    setProp({ items: next });
                  }}
                >
                  + Agregar
                </button>
              </div>

              <div style={{ display: "grid", gap: 10 }}>
                {(Array.isArray(propsAny.items) ? (propsAny.items as NavbarItem[]) : []).map((it, idx, arr) => (
                  <div
                    key={it.id}
                    style={{
                      border: "1px solid rgba(148,163,184,0.14)",
                      background: "rgba(255,255,255,0.04)",
                      borderRadius: 16,
                      padding: 10,
                      display: "grid",
                      gap: 10,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                      <div style={{ fontWeight: 900, letterSpacing: "-0.02em" }}>
                        Item {idx + 1} <span style={{ opacity: 0.6, fontSize: 12 }}>({it.id})</span>
                      </div>

                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          type="button"
                          className={`${s.btn} ${s.btnGhost}`}
                          style={{ height: 34, padding: "0 10px" }}
                          onClick={() => {
                            if (idx === 0) return;
                            const next = [...arr];
                            [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                            setProp({ items: next });
                          }}
                          title="Subir"
                          disabled={idx === 0}
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          className={`${s.btn} ${s.btnGhost}`}
                          style={{ height: 34, padding: "0 10px" }}
                          onClick={() => {
                            if (idx === arr.length - 1) return;
                            const next = [...arr];
                            [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
                            setProp({ items: next });
                          }}
                          title="Bajar"
                          disabled={idx === arr.length - 1}
                        >
                          ↓
                        </button>
                        <button
                          type="button"
                          className={`${s.btn} ${s.btnDanger}`}
                          style={{ height: 34, padding: "0 10px" }}
                          onClick={() => {
                            const next = arr.filter((x) => x.id !== it.id);
                            setProp({ items: next });
                          }}
                          title="Eliminar"
                        >
                          🗑
                        </button>
                      </div>
                    </div>

                    <div style={{ display: "grid", gap: 10 }}>
                      <Field label="Label">
                        <Input
                          value={it.label}
                          onChange={(e) => {
                            const next = [...arr];
                            next[idx] = { ...it, label: e.target.value };
                            setProp({ items: next });
                          }}
                        />
                      </Field>

                      <Field label="Href">
                        <Input
                          value={it.href}
                          onChange={(e) => {
                            const next = [...arr];
                            next[idx] = { ...it, href: e.target.value };
                            setProp({ items: next });
                          }}
                          placeholder="# / https://…"
                        />
                      </Field>

                      <Field label="Target">
                        <Select
                          value={it.target ?? "_self"}
                          onChange={(e) => {
                            const next = [...arr];
                            next[idx] = { ...it, target: e.target.value as any };
                            setProp({ items: next });
                          }}
                        >
                          <option value="_self">_self</option>
                          <option value="_blank">_blank</option>
                        </Select>
                      </Field>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {/* ROOT: propiedades globales */}
          {node.type === "root" ? (
            <div style={{ display: "grid", gap: 12 }}>
              <Field label="Nombre del sitio" hint="solo UI (por ahora)">
                <Input
                  value={String(propsAny.note ?? "")}
                  onChange={(e) => setProp({ note: e.target.value })}
                  placeholder="Opcional…"
                />
              </Field>

              <Field label="Max width sitio" hint="ej: 1100">
                <Input
                  value={isEmpty(propsAny.siteMaxWidth) ? "" : String(propsAny.siteMaxWidth)}
                  onChange={(e) => setProp({ siteMaxWidth: toStyleValueOrUndefined(e.target.value) })}
                  placeholder="1100"
                />
              </Field>

              <Field label="Background sitio" hint="hex/rgb">
                <Input
                  value={String(propsAny.siteBackground ?? "")}
                  onChange={(e) => setProp({ siteBackground: e.target.value })}
                  placeholder="#f3f4f6"
                />
              </Field>
            </div>
          ) : null}

          {/* Estilos comunes */}
          <div style={{ height: 1, background: "rgba(148,163,184,0.14)", margin: "6px 0" }} />

          <div style={{ display: "grid", gap: 12 }}>
            <div>
              <div style={{ fontWeight: 900, letterSpacing: "-0.02em" }}>Estilos</div>
              <div style={{ fontSize: 12, color: "rgba(255,255,255,0.62)", fontWeight: 700 }}>
                Se guardan por breakpoint: <b>{breakpoint}</b>
              </div>
            </div>

            <Field label="Background">
              <Input
                value={String(currentStyle.backgroundColor ?? "")}
                onChange={(e) => setStyle({ backgroundColor: e.target.value || undefined })}
                placeholder="#ffffff"
              />
            </Field>

            <Field label="Color texto">
              <Input
                value={String(currentStyle.color ?? "")}
                onChange={(e) => setStyle({ color: e.target.value || undefined })}
                placeholder="#0f172a"
              />
            </Field>

            <Field label="Font size" hint="16 / 16px / 1.2rem">
              <Input
                value={isEmpty(currentStyle.fontSize) ? "" : String(currentStyle.fontSize)}
                onChange={(e) => setStyle({ fontSize: toStyleValueOrUndefined(e.target.value) })}
                placeholder="16"
              />
            </Field>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <Field label="Padding" hint="24 / 24px">
                <Input
                  value={isEmpty(currentStyle.padding) ? "" : String(currentStyle.padding)}
                  onChange={(e) => setStyle({ padding: toStyleValueOrUndefined(e.target.value) })}
                  placeholder="24"
                />
              </Field>

              <Field label="Margin" hint="auto / 16 / 16px">
                <Input
                  value={isEmpty(currentStyle.margin) ? "" : String(currentStyle.margin)}
                  onChange={(e) => setStyle({ margin: toStyleValueOrUndefined(e.target.value) })}
                  placeholder="auto"
                />
              </Field>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <Field label="Border radius" hint="12 / 12px">
                <Input
                  value={isEmpty(currentStyle.borderRadius) ? "" : String(currentStyle.borderRadius)}
                  onChange={(e) => setStyle({ borderRadius: toStyleValueOrUndefined(e.target.value) })}
                  placeholder="16"
                />
              </Field>

              <Field label="Box shadow" hint="CSS">
                <Input
                  value={String(currentStyle.boxShadow ?? "")}
                  onChange={(e) => setStyle({ boxShadow: e.target.value || undefined })}
                  placeholder="0 12px 34px rgba(0,0,0,0.10)"
                />
              </Field>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <Field label="Width" hint="100% / 900">
                <Input
                  value={isEmpty(currentStyle.width) ? "" : String(currentStyle.width)}
                  onChange={(e) => setStyle({ width: toStyleValueOrUndefined(e.target.value) })}
                  placeholder="100%"
                />
              </Field>

              <Field label="Max width" hint="900 / 100%">
                <Input
                  value={isEmpty(currentStyle.maxWidth) ? "" : String(currentStyle.maxWidth)}
                  onChange={(e) => setStyle({ maxWidth: toStyleValueOrUndefined(e.target.value) })}
                  placeholder="1000"
                />
              </Field>
            </div>

            <Field label="Text align">
              <Select
                value={String(currentStyle.textAlign ?? "")}
                onChange={(e) => setStyle({ textAlign: e.target.value || undefined })}
              >
                <option value="">(default)</option>
                <option value="left">left</option>
                <option value="center">center</option>
                <option value="right">right</option>
                <option value="justify">justify</option>
              </Select>
            </Field>

            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <span className={s.pill}>bp: {breakpoint}</span>
              <span className={s.pill}>props + styles</span>
              <span className={s.pill}>JSON listo</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
