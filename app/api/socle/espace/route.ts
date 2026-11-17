import { appelant } from '@/lib/api/socle';
import { createClient } from '@/lib/supabase/server';

/** GET /api/socle/espace : l'accueil de l'espace membre (son compte, sa date d'inscription, ses trois derniers événements). */
export async function GET(req: Request) {
  const membre = await appelant(req);
  if (membre instanceof Response) return membre;
  const supabase = await createClient();
  const [{ data: profil }, { data: lignes }] = await Promise.all([
    supabase.from('profils').select('cree_le').eq('id', membre.id).maybeSingle(),
    supabase.from('journal').select('id, action, detail, cree_le').eq('compte', membre.id).order('cree_le', { ascending: false }).limit(3)
  ]);
  return Response.json({ ok: true, membre: { name: membre.name, email: membre.email, role: membre.role }, creeLe: profil?.cree_le ?? null, journal: lignes ?? [] });
}
