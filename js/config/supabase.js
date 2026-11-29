
const SUPABASE_URL = "https://wpwwdnsblnancsvtfizv.supabase.co";
const SUPABASE_KEY = "sb_publishable_k84FOEFZuk64RY3oZDBhVg_pPVvHubp";

if (!window.supabase) {
  throw new Error("No se cargó la librería supabase-js.");
}

export const configuracionCompleta =
  !SUPABASE_URL.includes("PEGA_AQUI") &&
  !SUPABASE_KEY.includes("PEGA_AQUI");


const urlCliente = configuracionCompleta ? SUPABASE_URL : "https://example.supabase.co";
const keyCliente = configuracionCompleta ? SUPABASE_KEY : "clave-publica-pendiente";

export const supabaseClient = window.supabase.createClient(
  urlCliente,
  keyCliente,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true
    }
  }
);
