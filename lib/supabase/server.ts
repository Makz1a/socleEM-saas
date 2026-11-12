import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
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
