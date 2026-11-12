// Les deux valeurs publiques du projet Supabase. Elles ne sont pas secrètes :
// la clé « publishable » est faite pour être visible, les règles d'accès de la
// base décident de ce qu'elle peut lire. Aucune clé secrète ne doit vivre ici.
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
export const SUPABASE_PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '';

export const hasSupabaseEnv =
  SUPABASE_URL.startsWith('https://') && SUPABASE_PUBLISHABLE_KEY.length > 0;
