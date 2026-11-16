import { formulaire } from '@/lib/api/socle';
import { signOutEverywhere } from '@/lib/server/connexion';

/** POST /api/socle/deconnexion/partout (formulaire) : fermer la session sur tous les appareils. */
export async function POST(req: Request) {
  return formulaire(req, async () => signOutEverywhere());
}
