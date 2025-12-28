// src/components/codeweb/codeweb.tsx

import BuilderShell from "./builder/BuilderShell";

/**
 * CodeWeb = entrypoint único del “GoDaddy/WordPress pero en React”.
 * Todo el motor vive en /codeweb/* (builder, blocks, renderer, store, services),
 * y este archivo solo lo monta para que tu app no sea un “archivo monstruo”
 * imposible de mantener.
 */
export default function CodeWeb() {
  return <BuilderShell />;
}
