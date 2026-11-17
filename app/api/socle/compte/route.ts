import { appelant, formulaire } from '@/lib/api/socle';
import { updateAccount } from '@/lib/server/connexion';

/** GET /api/socle/compte : le compte du membre connecté (nom, adresse, rôle). */
export async function GET(req: Request) {
  const membre = await appelant(req);
  if (membre instanceof Response) return membre;
  return Response.json({ ok: true, compte: membre });
}

/** POST /api/socle/compte (formulaire) : changer le nom ou l'e-mail de son compte. */
export async function POST(req: Request) {
  return formulaire(req, updateAccount, true);
}
