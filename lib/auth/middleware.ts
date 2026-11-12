import 'server-only';
import { z } from 'zod';
import { redirect } from 'next/navigation';
import { getMember, type Member } from '@/lib/auth/user';

// Ce que les formulaires reçoivent en retour. Un mot de passe n'y figure
// jamais : il ne doit pas repartir vers le navigateur.
export type ActionState = {
  error?: string;
  success?: string;
  email?: string;
  name?: string;
};

type ValidatedActionFunction<S extends z.ZodType<any, any>> = (
  data: z.infer<S>,
  formData: FormData
) => Promise<ActionState>;

/** Vérifie le formulaire côté serveur avant d'exécuter l'action. */
export function validatedAction<S extends z.ZodType<any, any>>(
  schema: S,
  action: ValidatedActionFunction<S>
) {
  return async (
    _prevState: ActionState,
    formData: FormData
  ): Promise<ActionState> => {
    const result = schema.safeParse(Object.fromEntries(formData));
    if (!result.success) {
      return { error: result.error.errors[0].message };
    }

    return action(result.data, formData);
  };
}

type ValidatedActionWithMemberFunction<S extends z.ZodType<any, any>> = (
  data: z.infer<S>,
  formData: FormData,
  member: Member
) => Promise<ActionState>;

/** Même chose, réservée à un membre connecté. */
export function validatedActionWithMember<S extends z.ZodType<any, any>>(
  schema: S,
  action: ValidatedActionWithMemberFunction<S>
) {
  return async (
    _prevState: ActionState,
    formData: FormData
  ): Promise<ActionState> => {
    const member = await getMember();
    if (!member) {
      redirect('/sign-in');
    }

    const result = schema.safeParse(Object.fromEntries(formData));
    if (!result.success) {
      return { error: result.error.errors[0].message };
    }

    return action(result.data, formData, member);
  };
}
