import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { hasSupabaseEnv, SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from './env';

// Pages réservées aux membres connectés.
const PROTECTED_PREFIXES = ['/dashboard', '/admin'];
// Pages inutiles une fois connecté.
const GUEST_ONLY = ['/sign-in', '/sign-up'];

function startsWithAny(pathname: string, prefixes: string[]) {
  return prefixes.some((p) => pathname === p || pathname.startsWith(p + '/'));
}

export async function updateSession(request: NextRequest) {
  // Le chemin demandé, lu par le serveur pour savoir s'il est sur une adresse
  // de l'API (lib/supabase/server.ts). Une valeur envoyée par le visiteur est
  // écrasée.
  request.headers.set('x-chemin', request.nextUrl.pathname);

  let response = NextResponse.next({ request });

  // Projet pas encore relié à Supabase : personne ne peut être connecté. Les
  // pages réservées renvoient donc à la connexion (fermé par défaut), les
  // autres s'affichent avec leur message de configuration.
  if (!hasSupabaseEnv) {
    if (startsWithAny(request.nextUrl.pathname, PROTECTED_PREFIXES)) {
      const url = request.nextUrl.clone();
      url.pathname = '/sign-in';
      url.search = '';
      return NextResponse.redirect(url);
    }
    return response;
  }

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, {
            ...options,
            httpOnly: true,
            sameSite: 'lax',
            secure: process.env.NODE_ENV === 'production'
          })
        );
      }
    }
  });

  // Ne rien exécuter entre la création du client et getClaims() : c'est cet
  // appel qui vérifie la signature du jeton et rafraîchit la session.
  const { data } = await supabase.auth.getClaims();
  const isSignedIn = Boolean(data?.claims);
  const { pathname } = request.nextUrl;

  function redirectTo(path: string) {
    const url = request.nextUrl.clone();
    url.pathname = path;
    url.search = '';
    const redirect = NextResponse.redirect(url);
    // On reporte les cookies de session éventuellement rafraîchis.
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    return redirect;
  }

  if (!isSignedIn && startsWithAny(pathname, PROTECTED_PREFIXES)) {
    return redirectTo('/sign-in');
  }

  if (isSignedIn && startsWithAny(pathname, GUEST_ONLY)) {
    return redirectTo('/dashboard');
  }

  return response;
}
