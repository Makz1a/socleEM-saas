import { formulaire } from '@/lib/api/socle';
import { signIn } from '@/lib/server/connexion';

/** POST /api/socle/connexion (formulaire) : se connecter avec son e-mail et son mot de passe. */
export async function POST(req: Request) {
  return formulaire(req, signIn);
}
