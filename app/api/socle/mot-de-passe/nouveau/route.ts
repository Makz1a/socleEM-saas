import { formulaire } from '@/lib/api/socle';
import { setNewPassword } from '@/lib/server/connexion';

/** POST /api/socle/mot-de-passe/nouveau (formulaire) : choisir un nouveau mot de passe après le lien reçu. */
export async function POST(req: Request) {
  return formulaire(req, setNewPassword);
}
