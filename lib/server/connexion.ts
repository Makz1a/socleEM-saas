import 'server-only';

import { z } from 'zod';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { hasSupabaseEnv } from '@/lib/supabase/env';
import { siteUrl } from '@/lib/site-url';
import {
  validatedAction,
  validatedActionWithMember,
  type ActionState
} from '@/lib/auth/middleware';

const NOT_CONFIGURED =
  "Le site n'est pas encore relié à Supabase. Ajoute les deux variables d'environnement dans Vercel.";

// Adresse en attente de vérification. Elle voyage dans un cookie illisible par
// les scripts, pas dans l'adresse de la page.
const PENDING_EMAIL_COOKIE = 'attente_email';
const PENDING_EMAIL_MAX_AGE = 60 * 30;

async function setPendingEmail(email: string) {
  (await cookies()).set(PENDING_EMAIL_COOKIE, email, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: PENDING_EMAIL_MAX_AGE,
    path: '/'
  });
}

async function getPendingEmail() {
  return (await cookies()).get(PENDING_EMAIL_COOKIE)?.value ?? null;
}

async function clearPendingEmail() {
  (await cookies()).delete(PENDING_EMAIL_COOKIE);
}

export const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .email('Adresse e-mail invalide.')
  .max(254, 'Adresse e-mail trop longue.');

// 72 caractères : au-delà, Supabase refuse le mot de passe.
const newPasswordField = z
  .string()
  .min(8, 'Le mot de passe doit contenir au moins 8 caractères.')
  .max(72, 'Le mot de passe ne peut pas dépasser 72 caractères.');

export const SERVICE_UNAVAILABLE =
  'Le service de connexion ne répond pas. Réessaie dans un instant.';

// Panne ou réseau : à distinguer d'un mauvais mot de passe, pour ne pas
// afficher « mot de passe incorrect » quand le problème vient du service.
export function isServiceError(error: { status?: number }) {
  const status = error.status ?? 0;
  return status === 0 || status >= 500;
}

const confirmUrl = (next: string) =>
  `${siteUrl()}/auth/confirm?next=${encodeURIComponent(next)}`;

/* ------------------------------------------------------------------ */
/* Connexion                                                           */
/* ------------------------------------------------------------------ */

const signInSchema = z.object({
  email: emailField,
  password: z.string().min(1, 'Saisis ton mot de passe.').max(72)
});

export const signIn = validatedAction(signInSchema, async (data) => {
  const { email, password } = data;

  if (!hasSupabaseEnv) {
    return { error: NOT_CONFIGURED, email };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    // Bon mot de passe, mais adresse jamais vérifiée : on renvoie un code.
    if (error.code === 'email_not_confirmed') {
      await setPendingEmail(email);
      await supabase.auth.resend({
        type: 'signup',
        email,
        options: { emailRedirectTo: confirmUrl('/dashboard') }
      });
      redirect('/verify');
    }

    if (isServiceError(error)) {
      return { error: SERVICE_UNAVAILABLE, email };
    }

    // Même message dans tous les autres cas, pour ne pas révéler si un compte
    // existe pour cette adresse.
    return { error: 'E-mail ou mot de passe incorrect.', email };
  }

  redirect('/dashboard');
});

/* ------------------------------------------------------------------ */
/* Inscription                                                         */
/* ------------------------------------------------------------------ */

const signUpSchema = z.object({
  email: emailField,
  password: newPasswordField
});

export const signUp = validatedAction(signUpSchema, async (data) => {
  const { email, password } = data;

  if (!hasSupabaseEnv) {
    return { error: NOT_CONFIGURED, email };
  }

  const supabase = await createClient();
  const { data: result, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: confirmUrl('/dashboard') }
  });

  if (error) {
    if (isServiceError(error)) {
      return { error: SERVICE_UNAVAILABLE, email };
    }
    if (error.code === 'weak_password') {
      return {
        error: 'Ce mot de passe est trop facile à deviner. Choisis-en un autre.',
        email
      };
    }
    // Inscriptions coupées dans Supabase (« Allow new users to sign up »).
    if (error.code === 'signup_disabled') {
      return {
        error: 'Les inscriptions sont fermées pour l’instant.',
        email
      };
    }
    if (error.status === 429) {
      return {
        error: 'Trop de demandes en peu de temps. Patiente une minute.',
        email
      };
    }
    return {
      error: "L'inscription n'a pas pu aboutir. Réessaie dans un instant.",
      email
    };
  }

  // Cas où la vérification d'e-mail est coupée dans Supabase.
  if (result.session) {
    redirect('/dashboard');
  }

  // Pour une adresse déjà inscrite, Supabase répond comme pour une nouvelle :
  // on affiche donc la même page, sans dire si le compte existait.
  await setPendingEmail(email);
  redirect('/verify');
});

/* ------------------------------------------------------------------ */
/* Code reçu par e-mail                                                */
/* ------------------------------------------------------------------ */

const verifyCodeSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^\d{6,10}$/, 'Le code ne contient que des chiffres.')
});

export const verifyCode = validatedAction(verifyCodeSchema, async (data) => {
  const email = await getPendingEmail();
  if (!email) {
    return {
      error: 'La demande a expiré. Recommence la connexion ou l’inscription.'
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({
    email,
    token: data.code,
    type: 'email'
  });

  if (error) {
    return { error: 'Code incorrect ou expiré.' };
  }

  await clearPendingEmail();
  redirect('/dashboard');
});

export async function resendCode(
  _prevState: ActionState,
  _formData: FormData
): Promise<ActionState> {
  const email = await getPendingEmail();
  if (!email) {
    return {
      error: 'La demande a expiré. Recommence la connexion ou l’inscription.'
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.resend({
    type: 'signup',
    email,
    options: { emailRedirectTo: confirmUrl('/dashboard') }
  });

  if (error) {
    return {
      error:
        'Impossible de renvoyer l’e-mail pour l’instant. Patiente une minute.'
    };
  }

  return { success: 'Un nouvel e-mail vient de partir.' };
}

/* ------------------------------------------------------------------ */
/* Déconnexion                                                         */
/* ------------------------------------------------------------------ */

export async function signOut() {
  if (hasSupabaseEnv) {
    const supabase = await createClient();
    // « local » : on ferme la session de cet appareil, pas celles des autres.
    await supabase.auth.signOut({ scope: 'local' });
  }
  redirect('/');
}

/** Ferme la session sur tous les appareils, celui-ci compris. */
export async function signOutEverywhere() {
  if (hasSupabaseEnv) {
    const supabase = await createClient();
    await supabase.auth.signOut({ scope: 'global' });
  }
  redirect('/sign-in');
}

/* ------------------------------------------------------------------ */
/* Mot de passe oublié                                                 */
/* ------------------------------------------------------------------ */

const requestPasswordResetSchema = z.object({ email: emailField });

export const requestPasswordReset = validatedAction(
  requestPasswordResetSchema,
  async (data) => {
    if (!hasSupabaseEnv) {
      return { error: NOT_CONFIGURED, email: data.email };
    }

    const supabase = await createClient();
    await supabase.auth.resetPasswordForEmail(data.email, {
      redirectTo: confirmUrl('/update-password')
    });

    // Même réponse que le compte existe ou non.
    return {
      success:
        'Si un compte existe pour cette adresse, un e-mail vient de partir. Ouvre le lien dans ce même navigateur.'
    };
  }
);

const setNewPasswordSchema = z.object({
  password: newPasswordField,
  confirmPassword: z.string().max(72)
});

/** Après le lien de réinitialisation : choix du nouveau mot de passe. */
export const setNewPassword = validatedActionWithMember(
  setNewPasswordSchema,
  async (data) => {
    if (data.password !== data.confirmPassword) {
      return { error: 'Les deux mots de passe ne sont pas identiques.' };
    }

    const supabase = await createClient();
    const { error } = await supabase.auth.updateUser({
      password: data.password
    });

    if (error) {
      return { error: passwordErrorMessage(error.code) };
    }

    redirect('/dashboard');
  }
);

/* ------------------------------------------------------------------ */
/* Espace membre                                                       */
/* ------------------------------------------------------------------ */

function passwordErrorMessage(code: string | undefined) {
  if (code === 'same_password') {
    return 'Le nouveau mot de passe doit être différent de l’ancien.';
  }
  if (code === 'weak_password') {
    return 'Ce mot de passe est trop facile à deviner. Choisis-en un autre.';
  }
  return 'Le mot de passe n’a pas pu être changé. Réessaie dans un instant.';
}

const updatePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Saisis ton mot de passe actuel.').max(72),
  newPassword: newPasswordField,
  confirmPassword: z.string().max(72)
});

export const updatePassword = validatedActionWithMember(
  updatePasswordSchema,
  async (data, _formData, member) => {
    const { currentPassword, newPassword, confirmPassword } = data;

    if (newPassword !== confirmPassword) {
      return { error: 'Les deux nouveaux mots de passe ne sont pas identiques.' };
    }
    if (newPassword === currentPassword) {
      return {
        error: 'Le nouveau mot de passe doit être différent de l’ancien.'
      };
    }

    const supabase = await createClient();

    // On redemande le mot de passe actuel : une session volée ne suffit pas
    // pour changer le mot de passe.
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: member.email,
      password: currentPassword
    });
    if (signInError) {
      if (isServiceError(signInError)) {
        return { error: SERVICE_UNAVAILABLE };
      }
      return { error: 'Le mot de passe actuel est incorrect.' };
    }

    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      return { error: passwordErrorMessage(error.code) };
    }

    return { success: 'Mot de passe changé.' };
  }
);

const updateAccountSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Le nom est obligatoire.')
    .max(60, 'Le nom ne peut pas dépasser 60 caractères.')
});

export const updateAccount = validatedActionWithMember(
  updateAccountSchema,
  async (data, _formData, member) => {
    // Le nom vit dans la table « profils ». La base n'autorise un membre à
    // modifier que cette colonne, et seulement sur sa propre ligne.
    const supabase = await createClient();
    const { data: lignes, error } = await supabase
      .from('profils')
      .update({ nom: data.name })
      .eq('id', member.id)
      .select('id');

    if (error || !lignes || lignes.length !== 1) {
      return {
        error: 'Le nom n’a pas pu être enregistré. Réessaie dans un instant.',
        name: data.name
      };
    }

    revalidatePath('/dashboard', 'layout');
    return { name: data.name, success: 'Nom enregistré.' };
  }
);

const deleteAccountSchema = z.object({
  password: z.string().min(1, 'Saisis ton mot de passe.').max(72),
  confirmation: z.string().trim().max(20)
});

/** Suppression de son propre compte, après une nouvelle saisie du mot de passe. */
export const deleteAccount = validatedActionWithMember(
  deleteAccountSchema,
  async (data, _formData, member) => {
    if (data.confirmation !== 'SUPPRIMER') {
      return { error: 'Écris SUPPRIMER, en majuscules, pour confirmer.' };
    }

    const supabase = await createClient();

    // Une session volée ne suffit pas pour supprimer le compte.
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: member.email,
      password: data.password
    });
    if (signInError) {
      if (isServiceError(signInError)) {
        return { error: SERVICE_UNAVAILABLE };
      }
      return { error: 'Le mot de passe est incorrect.' };
    }

    // La fonction de la base supprime le compte de la personne connectée, et
    // lui seul. Elle refuse le départ du dernier admin.
    const { error } = await supabase.rpc('supprimer_mon_compte');
    if (error) {
      if (error.message.includes('dernier admin')) {
        return {
          error:
            'Tu es le seul admin. Donne ce rôle à un autre compte avant de supprimer le tien.'
        };
      }
      return {
        error: 'Le compte n’a pas pu être supprimé. Réessaie dans un instant.'
      };
    }

    // Le compte n'existe plus : on efface la session de cet appareil.
    await supabase.auth.signOut({ scope: 'local' });
    redirect('/');
  }
);
