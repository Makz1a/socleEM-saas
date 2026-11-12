import { estUnRole, site } from '@/lib/site';

export type LigneJournal = {
  id: number;
  action: string;
  detail: Record<string, unknown> | null;
  cree_le: string;
};

function nomDuRole(detail: LigneJournal['detail']) {
  const role = detail?.role;
  return estUnRole(role) ? site.roles[role] : 'inconnu';
}

/** Le texte affiché pour une ligne du journal écrite par la base. */
export function libelleJournal(ligne: LigneJournal) {
  switch (ligne.action) {
    case 'compte_cree':
      return 'Compte créé';
    case 'connexion':
      return 'Connexion';
    case 'mot_de_passe_modifie':
      return 'Mot de passe changé';
    case 'email_modifie':
      return 'Adresse e-mail changée';
    case 'nom_modifie':
      return 'Nom changé';
    case 'role_modifie':
      return `Ton rôle est devenu : ${nomDuRole(ligne.detail)}`;
    case 'role_attribue':
      return `Tu as donné le rôle ${nomDuRole(ligne.detail)} à un autre compte`;
    default:
      return 'Événement du compte';
  }
}
