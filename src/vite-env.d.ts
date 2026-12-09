/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string
  readonly VITE_SUPABASE_ANON_KEY?: string
  /** Desativa chamadas a serviços públicos externos (Nominatim, OSRM, tiles). */
  readonly VITE_OFFLINE?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

/** Hash do conteúdo de supabase/seed.sql + seed_demo.sql (scripts/vite-seed-hash.ts). */
declare module 'virtual:seed-hash' {
  const hash: string
  export default hash
}
