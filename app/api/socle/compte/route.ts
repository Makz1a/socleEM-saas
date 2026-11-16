import { appelant } from '@/lib/api/socle';

/** GET /api/socle/compte : le compte du membre connecté (nom, adresse, rôle). */
export async function GET(req: Request) {
  const membre = await appelant(req);
  if (membre instanceof Response) return membre;
  return Response.json({ ok: true, compte: membre });
}
