import { formulaire } from '@/lib/api/socle';
import { requestPasswordReset } from '@/lib/server/connexion';

/** POST /api/socle/mot-de-passe/oubli (formulaire) : recevoir un lien pour choisir un nouveau mot de passe. */
export async function POST(req: Request) {
  return formulaire(req, requestPasswordReset);
}
