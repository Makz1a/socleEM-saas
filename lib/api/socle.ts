import 'server-only';
import { getURLFromRedirectError } from 'next/dist/client/components/redirect';
import { isRedirectError } from 'next/dist/client/components/redirect-error';
import type { ActionState } from '@/lib/auth/middleware';
import { estAdmin, getMember, type Member } from '@/lib/auth/user';
import { jetonAppli } from '@/lib/supabase/server';

/**
 * Le socle des adresses `app/api/` : le site et une future appli passent
 * tous les deux par elles, comme chez Scorix. Une adresse ne décide rien : elle reconnaît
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
  return (await origineRefusee(req)) ?? (await getMember()) ?? refus(401, 'Connecte-toi.');
}

/** Le refus d'une écriture par cookie venue d'une autre origine ; `null` si elle est permise. */
async function origineRefusee(req: Request): Promise<Response | null> {
  if (req.method === 'GET' || (await jetonAppli())) return null;
  const origine = req.headers.get('origin');
  return !origine || !URL.canParse(origine) || new URL(origine).host !== req.headers.get('host') ? refus(403, 'Origine refusée.') : null;
}

type ActionDeFormulaire = (etat: ActionState, donnees: FormData) => Promise<ActionState | void>;

/**
 * Un formulaire de connexion ou de compte (le formulaire tel quel, `FormData`), passé à la fonction de `lib/server/`.
 * Ouvert sans session (se connecter, s'inscrire) : seule l'origine est contrôlée ; la fonction vérifie le membre
 * quand il le faut. Quand elle renvoie vers une page, la réponse le dit : `{ redirect }` pour un appel du navigateur,
 * un renvoi 303 pour un formulaire envoyé sans JavaScript.
 */
export async function formulaire(req: Request, action: ActionDeFormulaire): Promise<Response> {
  const refuse = await origineRefusee(req);
  if (refuse) return refuse;
  const donnees = await req.formData().catch(() => new FormData());
  try {
    return Response.json((await action({}, donnees)) ?? {});
  } catch (e) {
    if (!isRedirectError(e)) throw e;
    const vers = getURLFromRedirectError(e);
    return (req.headers.get('accept') ?? '').includes('text/html')
      ? new Response(null, { status: 303, headers: { Location: vers } })
      : Response.json({ redirect: vers });
  }
}

/** Le corps JSON d'une écriture, ou un objet vide s'il est illisible. */
export async function corps(req: Request): Promise<Record<string, unknown>> {
  const c = await req.json().catch(() => null);
  return c && typeof c === 'object' && !Array.isArray(c) ? c : {};
}

/** La réponse d'une action du site, rendue à l'appli : 200 si c'est fait, 400 avec la phrase du refus sinon. */
export const repondre = (r: Reponse) => Response.json(r, { status: r.ok ? 200 : 400 });

/** L'admin qui appelle, ou le refus à rendre tel quel. La page renvoie ailleurs qui n'est pas admin ; l'adresse refuse de même. */
export async function admin(req: Request): Promise<Member | Response> {
  const membre = await appelant(req);
  if (membre instanceof Response) return membre;
  return estAdmin(membre) ? membre : refus(403, 'Réservé aux admins.');
}
