/**
 * Le client des adresses du socle (`/api/socle/*`), côté navigateur : les lectures (`useLecture`), puis la
 * connexion et le compte. Chaque fonction a la
 * forme d'une action de formulaire (`useActionState`) : elle envoie le formulaire tel quel et rend l'état à montrer ;
 * quand le serveur renvoie vers une page, le navigateur y va.
 */
import useSWR, { mutate } from 'swr';
import type { ActionState } from '@/lib/auth/middleware';

const lire = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
};

/** Une lecture par l'API ; `undefined` tant qu'elle n'est pas arrivée (comme les écrans de Scorix). */
export function useLecture<T>(url: string | null): T | undefined {
  return useSWR<T>(url, lire, { keepPreviousData: true }).data;
}

/** Après un geste réussi, tout ce que la page a lu par l'API est relu. */
const relireTout = () => void mutate(() => true);

const ECHEC = 'Le service ne répond pas pour le moment. Réessaie dans un instant.';

function formulaireApi(url: string) {
  return async (_etat: ActionState, donnees: FormData): Promise<ActionState> => {
    const r = await fetch(url, { method: 'POST', body: donnees })
      .then((x) => x.json() as Promise<ActionState & { redirect?: string; message?: string }>)
      .catch(() => null);
    if (!r) return { error: ECHEC };
    if (r.redirect) {
      window.location.assign(r.redirect);
      return {};
    }
    // Un refus du socle (origine, session) a la forme { ok: false, message }.
    if ('message' in r && !r.error) return { error: r.message };
    if (!r.error) relireTout();
    return r;
  };
}

export const signIn = formulaireApi('/api/socle/connexion');
export const signUp = formulaireApi('/api/socle/inscription');
export const verifyCode = formulaireApi('/api/socle/verification');
export const resendCode = formulaireApi('/api/socle/verification/renvoi');
export const requestPasswordReset = formulaireApi('/api/socle/mot-de-passe/oubli');
export const setNewPassword = formulaireApi('/api/socle/mot-de-passe/nouveau');
export const updatePassword = formulaireApi('/api/socle/mot-de-passe');
export const updateAccount = formulaireApi('/api/socle/compte');
export const deleteAccount = formulaireApi('/api/socle/compte/suppression');
export const changeRole = formulaireApi('/api/socle/equipe/role');
