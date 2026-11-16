import { formulaire } from '@/lib/api/socle';
import { signOut } from '@/lib/server/connexion';

/** POST /api/socle/deconnexion (formulaire) : fermer la session de cet appareil. */
export async function POST(req: Request) {
  return formulaire(req, async () => signOut());
}
