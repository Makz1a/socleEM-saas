import { formulaire } from '@/lib/api/socle';
import { changeRole } from '@/lib/server/equipe';

/** POST /api/socle/equipe/role (formulaire) : l'admin change le rôle d'un compte ; la base revérifie tout. */
export async function POST(req: Request) {
  return formulaire(req, changeRole, true);
}
