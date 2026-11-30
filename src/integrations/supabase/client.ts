import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types";

// Apenas a chave pública "anon" pode ficar no frontend. Ela é segura SOMENTE
// se o Row Level Security (RLS) estiver ativo nas tabelas — veja
// supabase/migrations/20261129000000_enable_rls_processes.sql.
// NUNCA coloque a chave "service_role" em variáveis VITE_*: elas vão para o
// bundle público.
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  throw new Error(
    "Configuração ausente: defina VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no .env",
  );
}

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
});
