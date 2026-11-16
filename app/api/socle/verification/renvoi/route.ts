import { formulaire } from '@/lib/api/socle';
import { resendCode } from '@/lib/server/connexion';

/** POST /api/socle/verification/renvoi (formulaire) : renvoyer le code de vérification. */
export async function POST(req: Request) {
  return formulaire(req, resendCode);
}
