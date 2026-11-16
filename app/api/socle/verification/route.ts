import { formulaire } from '@/lib/api/socle';
import { verifyCode } from '@/lib/server/connexion';

/** POST /api/socle/verification (formulaire) : saisir le code de vérification reçu par e-mail. */
export async function POST(req: Request) {
  return formulaire(req, verifyCode);
}
