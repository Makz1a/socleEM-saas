import { appelant } from '@/lib/api/socle';
import { createClient } from '@/lib/supabase/server';

const LIMITE = 50;

/** GET /api/socle/activite : les 50 derniers événements du compte (la base ne laisse lire à chacun que les siens). */
export async function GET(req: Request) {
  const membre = await appelant(req);
  if (membre instanceof Response) return membre;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('journal')
    .select('id, action, detail, cree_le')
    .eq('compte', membre.id)
    .order('cree_le', { ascending: false })
    .limit(LIMITE);
  return Response.json({ ok: true, limite: LIMITE, journal: data ?? [], erreur: Boolean(error) });
}
