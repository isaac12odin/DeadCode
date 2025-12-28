// src/components/codeweb/blocks/NavbarBlock.tsx

import React, { useEffect, useId, useMemo, useState } from "react";
import type { NavbarBlockProps, NavbarItem } from "../types";
import { mergeResponsiveStyles, styleFor } from "../utils/layout";

/**
 * NavbarBlock (pro)
 * - Desktop + Mobile (hamburger) sin depender de CSS externo.
 * - Accesible: aria, teclado (ESC cierra), focus.
 * - "Selectable parts": data attributes para que el builder pueda
 *   seleccionar marca / items por separado (a futuro).
 */

function safeRel(target?: string) {
  return target === "_blank" ? "noreferrer noopener" : undefined;
}

function normalizeHref(href: string) {
  return (href || "#").trim() || "#";
}

function isActiveLink(item: NavbarItem, current: string) {
  const href = normalizeHref(item.href);
  if (href === "#") return false;
  // activo por hash o pathname (simple, útil)
  if (href.startsWith("#")) return current.includes(href);
  return current === href || current.endsWith(href);
}

export default function NavbarBlock({
  brandText = "Marca",
  brandHref = "#",
  items,
  sticky = false,
  styles,
  className,
  hidden,
}: NavbarBlockProps) {
  const menuId = useId();
  const [open, setOpen] = useState(false);

  const merged = mergeResponsiveStyles(styles);

  const current = useMemo(() => {
    if (typeof window === "undefined") return "";
    return `${window.location.pathname}${window.location.hash || ""}`;
  }, []);

  const safeItems = useMemo(() => {
    const arr = Array.isArray(items) ? items : [];
    return arr.filter((x) => x && typeof x.label === "string" && typeof x.href === "string");
  }, [items]);

  // Cierra con ESC
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Evita scroll del body cuando el menú móvil está abierto
  useEffect(() => {
    if (typeof document === "undefined") return;
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (hidden) return null;

  const wrapperStyle: React.CSSProperties = {
    position: sticky ? "sticky" : "relative",
    top: sticky ? 0 : undefined,
    zIndex: sticky ? 40 : undefined,

    // defaults pro, pero overrideable vía styles
    width: "100%",
    backgroundColor: "#ffffff",
    borderRadius: 16,
    boxShadow: "0 10px 26px rgba(0,0,0,0.08)",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "rgba(15, 23, 42, 0.08)",

    ...styleFor(merged),
  };

  const hasItems = safeItems.length > 0;

  return (
    <nav
      className={className ? `${className} cw-navbar` : "cw-navbar"}
      style={wrapperStyle}
      aria-label="Navegación principal"
      data-codeweb-part="navbar"
    >
      {/* CSS interno: porque un navbar profesional sin responsive es un adorno */}
      <style>{`
        .cw-navbar * { box-sizing: border-box; }
        .cw-navbar__inner{
          display:flex; align-items:center; justify-content:space-between;
          gap: 12px; padding: 12px 14px;
        }
        .cw-navbar__brand{
          display:flex; align-items:center; gap:10px;
          font-weight: 900; letter-spacing: -0.02em;
          color: #0f172a; text-decoration:none;
          min-width: 0;
        }
        .cw-navbar__brandText{
          font-size: 16px;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
          max-width: 52vw;
        }
        .cw-navbar__links{
          display:flex; align-items:center; gap: 8px;
        }
        .cw-navbar__link{
          display:inline-flex; align-items:center; gap:8px;
          padding: 10px 12px;
          border-radius: 12px;
          text-decoration:none;
          font-weight: 700;
          color:#0f172a;
          opacity: 0.85;
          transition: transform .12s ease, background-color .12s ease, opacity .12s ease;
          user-select:none;
          outline: none;
        }
        .cw-navbar__link:hover{
          background: rgba(15,23,42,0.06);
          opacity: 1;
          transform: translateY(-1px);
        }
        .cw-navbar__link:focus-visible{
          box-shadow: 0 0 0 3px rgba(59,130,246,0.35);
        }
        .cw-navbar__link--active{
          background: rgba(15,23,42,0.08);
          opacity: 1;
        }

        .cw-navbar__menuBtn{
          display:none;
          align-items:center; justify-content:center;
          width: 42px; height: 42px;
          border-radius: 14px;
          border: 1px solid rgba(15,23,42,0.10);
          background: rgba(255,255,255,0.9);
          cursor:pointer;
          transition: transform .12s ease, background-color .12s ease;
        }
        .cw-navbar__menuBtn:hover{ background: rgba(15,23,42,0.05); transform: translateY(-1px); }
        .cw-navbar__menuIcon{ width: 18px; height: 18px; display:block; }

        .cw-navbar__mobileOverlay{
          position: fixed;
          inset: 0;
          background: rgba(2,6,23,0.55);
          display: none;
          z-index: 9999;
        }
        .cw-navbar__mobileOverlay[data-open="true"]{ display:block; }

        .cw-navbar__mobilePanel{
          position: absolute;
          right: 12px;
          top: 12px;
          width: min(92vw, 360px);
          background: #ffffff;
          border-radius: 18px;
          padding: 12px;
          box-shadow: 0 30px 80px rgba(0,0,0,0.35);
          border: 1px solid rgba(15,23,42,0.10);
          transform-origin: top right;
          animation: cwPop .14s ease-out;
        }
        @keyframes cwPop{
          from { transform: scale(0.98); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }

        .cw-navbar__mobileHeader{
          display:flex; align-items:center; justify-content:space-between;
          gap: 10px; padding: 6px 6px 10px 6px;
        }
        .cw-navbar__mobileTitle{
          font-weight: 900; color:#0f172a; letter-spacing: -0.02em;
          overflow:hidden; text-overflow:ellipsis; white-space:nowrap;
        }
        .cw-navbar__closeBtn{
          width: 40px; height: 40px;
          border-radius: 14px;
          border: 1px solid rgba(15,23,42,0.10);
          background: rgba(15,23,42,0.04);
          cursor:pointer;
        }

        .cw-navbar__mobileLinks{
          display:flex; flex-direction:column; gap: 6px;
          padding: 6px;
        }
        .cw-navbar__mobileLink{
          width: 100%;
          justify-content:flex-start;
        }

        /* Responsive */
        @media (max-width: 820px){
          .cw-navbar__links{ display:none; }
          .cw-navbar__menuBtn{ display:inline-flex; }
          .cw-navbar__brandText{ max-width: 58vw; }
        }
      `}</style>

      <div className="cw-navbar__inner">
        <a
          className="cw-navbar__brand"
          href={normalizeHref(brandHref)}
          data-codeweb-part="navbar-brand"
          aria-label="Marca"
        >
          <span className="cw-navbar__brandText">{brandText}</span>
        </a>

        {/* Desktop links */}
        <div className="cw-navbar__links" data-codeweb-part="navbar-links">
          {hasItems ? (
            safeItems.map((it) => {
              const active = isActiveLink(it, current);
              return (
                <a
                  key={it.id}
                  className={`cw-navbar__link ${active ? "cw-navbar__link--active" : ""}`}
                  href={normalizeHref(it.href)}
                  target={it.target ?? "_self"}
                  rel={safeRel(it.target)}
                  data-codeweb-part="navbar-item"
                  data-codeweb-item-id={it.id}
                  aria-current={active ? "page" : undefined}
                >
                  {it.label}
                </a>
              );
            })
          ) : (
            <span
              style={{ fontWeight: 700, opacity: 0.6, padding: "10px 12px" }}
              data-codeweb-part="navbar-empty"
            >
              Sin links (agrega items)
            </span>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          type="button"
          className="cw-navbar__menuBtn"
          aria-label="Abrir menú"
          aria-controls={menuId}
          aria-expanded={open}
          onClick={() => setOpen(true)}
          data-codeweb-part="navbar-menu-button"
        >
          {/* icono hamburguesa (sin librerías) */}
          <svg className="cw-navbar__menuIcon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4 7h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <path d="M4 12h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <path d="M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      {/* Mobile overlay/panel */}
      <div
        className="cw-navbar__mobileOverlay"
        data-open={open ? "true" : "false"}
        onClick={() => setOpen(false)}
        aria-hidden={!open}
      >
        <div
          id={menuId}
          className="cw-navbar__mobilePanel"
          role="dialog"
          aria-label="Menú"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="cw-navbar__mobileHeader">
            <div className="cw-navbar__mobileTitle">{brandText}</div>
            <button
              type="button"
              className="cw-navbar__closeBtn"
              aria-label="Cerrar menú"
              onClick={() => setOpen(false)}
              data-codeweb-part="navbar-close-button"
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
                <path
                  d="M6 6l12 12M18 6L6 18"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>

          <div className="cw-navbar__mobileLinks" data-codeweb-part="navbar-mobile-links">
            {hasItems ? (
              safeItems.map((it) => {
                const active = isActiveLink(it, current);
                return (
                  <a
                    key={it.id}
                    className={`cw-navbar__link cw-navbar__mobileLink ${
                      active ? "cw-navbar__link--active" : ""
                    }`}
                    href={normalizeHref(it.href)}
                    target={it.target ?? "_self"}
                    rel={safeRel(it.target)}
                    onClick={() => setOpen(false)}
                    data-codeweb-part="navbar-item"
                    data-codeweb-item-id={it.id}
                    aria-current={active ? "page" : undefined}
                  >
                    {it.label}
                  </a>
                );
              })
            ) : (
              <div style={{ padding: 10, fontWeight: 700, opacity: 0.65 }}>
                Sin links (agrega items)
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
