import 'server-only';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { estAdmin, getMember } from '@/lib/auth/user';
import type { ActionState } from '@/lib/auth/middleware';
import { estUnRole, site } from '@/lib/site';

const changeRoleSchema = z.object({
  compte: z.string().guid('Compte inconnu.'),
  role: z.string().refine(estUnRole, 'Rôle inconnu.')
});

/**
 * Changer le rôle d'un autre compte.
 *
 * Trois contrôles se suivent : le portier (proxy.ts) exige une connexion,
 * cette action exige le rôle admin, et la fonction changer_role de la base
 * revérifie tout elle-même. Aucun des trois ne fait confiance aux deux autres.
 */
export async function changeRole(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const member = await getMember();
  if (!member) {
    redirect('/sign-in');
  }
  if (!estAdmin(member)) {
    return { error: 'Cette action est réservée aux admins.' };
  }

  const result = changeRoleSchema.safeParse(Object.fromEntries(formData));
  if (!result.success) {
    return { error: result.error.issues[0].message };
  }
  const { compte, role } = result.data;

  if (compte === member.id) {
    return { error: 'Personne ne change son propre rôle.' };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc('changer_role', {
    cible: compte,
    nouveau_role: role
  });

  if (error) {
    return { error: 'Le rôle n’a pas pu être changé. Réessaie dans un instant.' };
  }

  revalidatePath('/admin');
  return {
    success: `Rôle enregistré : ${estUnRole(role) ? site.roles[role] : role}.`
  };
}
