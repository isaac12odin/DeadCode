// src/components/codeweb/utils/id.ts

/**
 * Generador de IDs para nodos/proyectos.
 * - No dependemos de libs.
 * - Usa crypto.randomUUID cuando existe (moderno y seguro).
 * - Fallback: timestamp + random base36 (suficiente para UI/local).
 */

export type IdPrefix = "node" | "proj" | "item";

export function createId(prefix: IdPrefix = "node"): string {
  // Browser moderno / Node moderno (Vite dev suele tenerlo)
  const cryptoAny = globalThis.crypto as Crypto | undefined;

  if (cryptoAny?.randomUUID) {
    return `${prefix}_${cryptoAny.randomUUID()}`;
  }

  // Fallback: no es “cripto”, pero para un builder local es más que suficiente
  const ts = Date.now().toString(36);
  const rnd = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${ts}_${rnd}`;
}

/** ISO string consistente */
export function nowISO(): string {
  return new Date().toISOString();
}

/**
 * IDs cortos (para UI: nombres de layers, items de navbar, etc.)
 * Ej: item_k3p9x2
 */
export function createShortId(prefix: IdPrefix = "item"): string {
  const rnd = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${rnd}`;
}
