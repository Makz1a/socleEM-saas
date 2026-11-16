import 'server-only';
import { cache } from 'react';
import { createClient, jetonAppli } from '@/lib/supabase/server';
import { hasSupabaseEnv } from '@/lib/supabase/env';
import { estUnRole, type Role } from '@/lib/site';

export type Member = {
  id: string;
  email: string;
  name: string;
  role: Role;
};

/**
 * Membre connecté, ou null. La signature du jeton est vérifiée à chaque appel
 * (getClaims) : on ne fait jamais confiance au simple contenu du cookie.
 *
 * Le nom et le rôle sont lus dans la table « profils », jamais dans le jeton :
 * la partie « user_metadata » d'un jeton est modifiable par le membre
 * lui-même, elle ne peut donc pas porter un droit.
 *
 * Une seule vérification par requête grâce à cache().
 */
export const getMember = cache(async (): Promise<Member | null> => {
  if (!hasSupabaseEnv) {
    return null;
  }

  const supabase = await createClient();
  // Sur l'API, le jeton d'une appli est vérifié de la même façon que le cookie.
  // Un jeton illisible fait échouer la lecture : il vaut « pas connecté ».
  const { data, error } = await supabase.auth
    .getClaims((await jetonAppli()) ?? undefined)
    .catch(() => ({ data: null, error: true }));

  if (error || !data?.claims?.sub) {
    return null;
  }

  const claims = data.claims;

  // Les règles d'accès de la base ne laissent lire que sa propre ligne.
  const { data: profil } = await supabase
    .from('profils')
    .select('nom, role')
    .eq('id', claims.sub)
    .maybeSingle();

  return {
    id: claims.sub,
    email: typeof claims.email === 'string' ? claims.email : '',
    name: typeof profil?.nom === 'string' ? profil.nom : '',
    // Sans profil lisible, on retombe sur le rôle le plus faible.
    role: estUnRole(profil?.role) ? profil.role : 'membre'
  };
});

export function estAdmin(member: Member | null): member is Member {
  return member?.role === 'admin';
}

/** Deux lettres pour l'avatar : tirées du nom, sinon de l'adresse. */
export function initiales(member: { name: string; email: string }) {
  const mots = member.name.trim().split(/\s+/).filter(Boolean);
  if (mots.length >= 2) {
    return (mots[0][0] + mots[1][0]).toUpperCase();
  }
  const source = mots[0] || member.email;
  return source.slice(0, 2).toUpperCase();
}
