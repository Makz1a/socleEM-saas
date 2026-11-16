import 'server-only';
import { getMember, type Member } from '@/lib/auth/user';
import { jetonAppli } from '@/lib/supabase/server';

/**
 * Le socle des adresses `app/api/` : elles servent une appli, le site
 * garde ses actions du serveur. Une adresse ne décide rien : elle reconnaît
 * l'appelant, appelle la même fonction que le site, et rend sa réponse. Les
 * règles restent dans la base.
 */
export type Reponse = { ok: true } | { ok: false; message: string };

const refus = (status: number, message: string) => Response.json({ ok: false, message }, { status });

/**
 * Le membre qui appelle, ou la réponse de refus à rendre telle quelle.
 * Par cookie (le site), une écriture doit venir du site lui-même : une autre
 * origine est refusée. Par jeton (une appli), il n'y a pas de cookie à détourner.
 */
export async function appelant(req: Request): Promise<Member | Response> {
  if (req.method !== 'GET' && !(await jetonAppli())) {
    const origine = req.headers.get('origin');
    if (!origine || !URL.canParse(origine) || new URL(origine).host !== req.headers.get('host')) return refus(403, 'Origine refusée.');
  }
  return (await getMember()) ?? refus(401, 'Connecte-toi.');
}

/** Le corps JSON d'une écriture, ou un objet vide s'il est illisible. */
export async function corps(req: Request): Promise<Record<string, unknown>> {
  const c = await req.json().catch(() => null);
  return c && typeof c === 'object' && !Array.isArray(c) ? c : {};
}

/** La réponse d'une action du site, rendue à l'appli : 200 si c'est fait, 400 avec la phrase du refus sinon. */
export const repondre = (r: Reponse) => Response.json(r, { status: r.ok ? 200 : 400 });
