import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { createClient as creerClientSimple } from '@supabase/supabase-js';
import { cookies, headers } from 'next/headers';
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from './env';

/**
 * Client Supabase côté serveur. À créer à chaque appel, jamais dans une
 * variable globale.
 *
 * Le navigateur ne parle jamais à Supabase directement dans ce projet : toute
 * lecture et toute écriture passent par le serveur. On peut donc rendre les
 * cookies de session illisibles par les scripts de la page (httpOnly), ce qui
 * empêche un script injecté de voler la session.
 */
export async function createClient() {
  // Une appli n'a pas de cookie : elle envoie le jeton de session du membre.
  const jeton = await jetonAppli();
  if (jeton) {
    return creerClientSimple(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      global: { headers: { Authorization: `Bearer ${jeton}` } },
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
    });
  }

  const cookieStore = await cookies();

  return createServerClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, {
              ...options,
              httpOnly: true,
              sameSite: 'lax',
              secure: process.env.NODE_ENV === 'production'
            })
          );
        } catch {
          // Appel depuis un composant serveur : l'écriture de cookies y est
          // interdite. Sans gravité, proxy.ts rafraîchit la session à chaque
          // requête.
        }
      }
    }
  });
}

/**
 * Le jeton envoyé par une appli (en-tête « Authorization: Bearer … »), ou null.
 * Il n'est écouté que sur les adresses de l'API : `x-chemin` est posé par
 * proxy.ts, une valeur envoyée par le visiteur est écrasée. Sa signature est
 * vérifiée par getMember(), et la base le revérifie à chaque appel.
 */
export async function jetonAppli(): Promise<string | null> {
  const h = await headers();
  if (!(h.get('x-chemin') ?? '').startsWith('/api/')) return null;
  const [genre, jeton] = (h.get('authorization') ?? '').split(' ');
  return genre === 'Bearer' && jeton ? jeton : null;
}
