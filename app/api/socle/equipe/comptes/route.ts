import { admin } from '@/lib/api/socle';
import { createClient } from '@/lib/supabase/server';

/** GET /api/socle/equipe/comptes : la liste des comptes et de leurs rôles (admins seulement ; la base refuse aussi les autres). */
export async function GET(req: Request) {
  const membre = await admin(req);
  if (membre instanceof Response) return membre;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('liste_comptes');
  return Response.json({ ok: true, moi: membre.id, comptes: data ?? [], erreur: Boolean(error) });
}
