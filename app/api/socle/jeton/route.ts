import { createClient as creerClientSimple } from '@supabase/supabase-js';
import { z } from 'zod';
import { corps } from '@/lib/api/socle';
import { emailField, isServiceError, SERVICE_UNAVAILABLE } from '@/lib/server/connexion';
import { hasSupabaseEnv, SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from '@/lib/supabase/env';

/**
 * La connexion d'une appli : elle rend un jeton, à envoyer ensuite dans l'en-tête « Authorization: Bearer <jeton> »,
 * au lieu de poser un cookie. Aucun cookie n'est lu ni posé ici, donc aucune origine à contrôler. Mêmes règles et
 * mêmes phrases que la connexion du site ; les limites de rythme sont celles de Supabase.
 */
const client = () =>
  creerClientSimple(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
  });
const refus = (message: string, status = 400) => Response.json({ ok: false, message }, { status });
const jeton = (s: { access_token: string; refresh_token: string; expires_at?: number }) =>
  Response.json({ ok: true, jeton: s.access_token, renouvellement: s.refresh_token, expire: s.expires_at ?? null });

const saisie = z.object({ email: emailField, password: z.string().min(1, 'Saisis ton mot de passe.').max(72) });

/** POST /api/socle/jeton { email, password } : se connecter depuis une appli ; rend le jeton et de quoi le renouveler. */
export async function POST(req: Request) {
  if (!hasSupabaseEnv) return refus('Le site n’est pas encore relié à Supabase.', 503);
  const lu = saisie.safeParse(await corps(req));
  if (!lu.success) return refus(lu.error.errors[0].message);
  const { data, error } = await client().auth.signInWithPassword({ email: lu.data.email, password: lu.data.password });
  if (error || !data.session) {
    if (error?.code === 'email_not_confirmed') return refus('Vérifie d’abord ton adresse e-mail : le code est dans le message reçu à l’inscription.');
    if (error && isServiceError(error)) return refus(SERVICE_UNAVAILABLE, 503);
    // Même message dans tous les autres cas, pour ne pas révéler si un compte existe pour cette adresse.
    return refus('E-mail ou mot de passe incorrect.', 401);
  }
  return jeton(data.session);
}

/** PUT /api/socle/jeton { renouvellement } : un nouveau jeton avant que l'ancien expire. */
export async function PUT(req: Request) {
  if (!hasSupabaseEnv) return refus('Le site n’est pas encore relié à Supabase.', 503);
  const { renouvellement } = await corps(req);
  if (typeof renouvellement !== 'string' || !renouvellement || renouvellement.length > 500) return refus('Reconnecte-toi.', 401);
  const { data, error } = await client().auth.refreshSession({ refresh_token: renouvellement });
  return error || !data.session ? refus('Reconnecte-toi.', 401) : jeton(data.session);
}
