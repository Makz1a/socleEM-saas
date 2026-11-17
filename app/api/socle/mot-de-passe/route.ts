import { formulaire } from '@/lib/api/socle';
import { updatePassword } from '@/lib/server/connexion';

/** POST /api/socle/mot-de-passe (formulaire) : changer son mot de passe, après avoir redonné l'actuel. */
export async function POST(req: Request) {
  return formulaire(req, updatePassword, true);
}
