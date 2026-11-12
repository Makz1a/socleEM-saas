/**
 * Les réglages du site.
 *
 * C'est le seul fichier à modifier pour changer le nom, les textes d'accueil,
 * les couleurs et la liste des rôles. Les pages lisent tout ici.
 */
export const site = {
  nom: 'Mon SaaS',
  description: 'Un site construit sur le socle SaaS.',

  /** Le site peut-il apparaître dans les moteurs de recherche ? */
  indexable: false,

  /** Fuseau horaire utilisé pour afficher les dates. */
  fuseau: 'Europe/Paris',

  /**
   * Les e-mails de Supabase contiennent-ils un code à 6 chiffres ?
   * false : e-mail par défaut de Supabase, avec un lien seulement.
   * true  : modèles d'e-mail personnalisés, avec un code.
   */
  codeParEmail: false,

  couleurs: {
    /** Boutons, liens, icônes. Texte blanc lisible dessus (contraste 5,2). */
    marque: '#c2410c',
    /** Survol des boutons, texte des encadrés. */
    marqueSurvol: '#9a3412',
    /** Fond des encadrés d'information. */
    marqueClair: '#fff7ed',
    /** Bordure des encadrés d'information. */
    marqueBord: '#fed7aa',
    /** Texte posé sur la couleur de marque. */
    surMarque: '#ffffff'
  },

  /**
   * Les rôles et leur libellé. Pour en ajouter un : l'écrire ici, et dans la
   * liste autorisée de la table « profils » (voir supabase/migrations).
   */
  roles: {
    membre: 'Membre',
    admin: 'Admin'
  },

  accueil: {
    titre: 'Mon SaaS',
    accroche: 'le socle est en place',
    texte:
      'Remplace ce texte dans lib/site.ts : dis en une phrase ce que ton service apporte.',
    bouton: 'Créer un compte',
    /** Les lignes affichées une à une dans l'encadré sombre. */
    etapes: [
      'comptes et connexion',
      'espace membre',
      'rôles et administration',
      'journal d’activité',
      'à toi d’écrire la suite'
    ],
    /** Icônes possibles : 'cadenas', 'bouclier', 'carte'. */
    points: [
      {
        icone: 'cadenas',
        titre: 'Comptes gérés par Supabase',
        texte:
          'Connexion, vérification de l’adresse par e-mail et mot de passe oublié reposent sur les briques de Supabase.'
      },
      {
        icone: 'bouclier',
        titre: 'Tout passe par le serveur',
        texte:
          'Les pages réservées sont vérifiées côté serveur et la session n’est pas lisible par les scripts de la page.'
      },
      {
        icone: 'carte',
        titre: 'Paiement à brancher',
        texte:
          'Le socle ne contient pas encore de paiement. Il se branche ici, dans une version suivante.'
      }
    ],
    rappel: {
      titre: 'Déjà un compte ?',
      texte: 'Connecte-toi pour ouvrir ton espace membre.'
    }
  },

  offres: {
    intro: 'Les offres se décrivent dans lib/site.ts. Aucun prix n’est affiché tant que le paiement n’est pas branché.',
    liste: [
      {
        nom: 'Offre A',
        formule: 'Formule à définir',
        points: ['Premier avantage à écrire', 'Second avantage à écrire']
      },
      {
        nom: 'Offre B',
        formule: 'Formule à définir',
        points: ['Premier avantage à écrire', 'Second avantage à écrire']
      },
      {
        nom: 'Offre C',
        formule: 'Formule à définir',
        points: ['Premier avantage à écrire', 'Second avantage à écrire']
      }
    ]
  }
} as const;

export type Role = keyof typeof site.roles;

export const ROLES = Object.keys(site.roles) as Role[];

export function estUnRole(valeur: unknown): valeur is Role {
  return typeof valeur === 'string' && valeur in site.roles;
}

/** Date et heure lisibles, dans le fuseau du site. */
export function dateLisible(valeur: string | null | undefined, avecHeure = false) {
  if (!valeur) {
    return 'Inconnue';
  }
  return new Intl.DateTimeFormat('fr-FR', {
    dateStyle: 'long',
    ...(avecHeure ? { timeStyle: 'short' } : {}),
    timeZone: site.fuseau
  }).format(new Date(valeur));
}
