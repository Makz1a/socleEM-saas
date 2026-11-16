import { formulaire } from '@/lib/api/socle';
import { signUp } from '@/lib/server/connexion';

/** POST /api/socle/inscription (formulaire) : créer un compte ; un code de vérification part par e-mail. */
export async function POST(req: Request) {
  return formulaire(req, signUp);
}
