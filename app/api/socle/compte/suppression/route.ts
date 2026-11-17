import { formulaire } from '@/lib/api/socle';
import { deleteAccount } from '@/lib/server/connexion';

/** POST /api/socle/compte/suppression (formulaire) : supprimer son compte, après une nouvelle saisie du mot de passe. */
export async function POST(req: Request) {
  return formulaire(req, deleteAccount, true);
}
