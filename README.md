# Site construit sur le socle SaaS

Un site Next.js hébergé sur Vercel, relié à Supabase pour les comptes et la
base de données. Il fournit dès le départ : les comptes, un espace membre, des
rôles, un espace d'administration et un journal d'activité.

Le nom, les textes d'accueil, les couleurs et la liste des rôles se règlent
dans un seul fichier : [`lib/site.ts`](lib/site.ts).

Pour lancer un nouveau projet à partir de ce socle, suivre
[`docs/demarrer-un-saas.md`](docs/demarrer-un-saas.md).

Le code part du [Next.js SaaS Starter](https://github.com/nextjs/saas-starter)
de Vercel (licence MIT, fichier `LICENSE` conservé).

## Ce que le socle contient

| Partie | Contenu |
|---|---|
| Comptes | Inscription, connexion, lien reçu par e-mail, mot de passe oublié. Une personne par compte. |
| Espace membre | Accueil, profil (nom, initiales), sécurité, journal d'activité. |
| Sécurité du compte | Changer de mot de passe, se déconnecter partout, supprimer son compte. |
| Rôles | `membre` et `admin` au départ. Un rôle par compte. |
| Administration | `/admin` : la liste des comptes et le changement de rôle. |
| Base | Tables `profils` et `journal`, fermées par défaut, dans `supabase/migrations`. |
| Essais | `supabase/tests/attaques_socle.sql` : 23 tentatives que la base doit refuser ou borner. |

## Les règles de sécurité

- Le navigateur ne parle jamais à Supabase. Toute lecture et toute écriture
  passent par le serveur Next.js.
- Les cookies de session sont illisibles par les scripts de la page
  (`httpOnly`), voir `lib/supabase/server.ts` et `lib/supabase/proxy.ts`.
- Trois contrôles se suivent, et aucun ne fait confiance aux autres :
  le portier (`proxy.ts`), puis chaque page (`getMember()`), puis la base
  (règles d'accès et fonctions).
- Fermé par défaut : sans variables Supabase, l'espace membre renvoie à la
  connexion. Une table neuve n'est lisible par personne.
- Le rôle est lu dans la table `profils`, jamais dans le jeton de session.
- Personne ne change son propre rôle. Le changement passe par la fonction
  `changer_role` de la base, réservée aux admins.
- Le journal est écrit par la base elle-même. Personne ne peut y ajouter ni
  y effacer une ligne.
- Chaque formulaire est revérifié côté serveur (`lib/auth/middleware.ts`).
- Les messages de connexion ne disent pas si un compte existe pour une adresse.
- Les liens reçus par e-mail ne redirigent que vers une liste fermée de pages
  (`app/auth/confirm/route.ts`).
- En-têtes de sécurité envoyés avec chaque page (`next.config.ts`).
- Aucune clé secrète dans le dépôt, et aucune n'est nécessaire au socle.

Le contrôle de sécurité automatique de Supabase (« Security Advisor ») laisse
quatre avertissements, tous attendus :

- trois pour les fonctions `changer_role`, `liste_comptes` et
  `supprimer_mon_compte`. Elles s'exécutent avec des droits élevés et sont
  appelables par un membre connecté : c'est voulu, chacune revérifie
  elle-même qui l'appelle ;
- un pour la protection contre les mots de passe compromis, un réglage de
  Supabase à activer dès que l'offre du projet le permet.

Pas encore dans le socle : la politique de contenu (CSP) à jeton, les e-mails
en français avec code à 6 chiffres, le paiement, la photo de profil.

## Variables d'environnement

À régler dans Vercel, « Environment Variables », type « Config ». Les deux
valeurs sont publiques et se trouvent dans Supabase, réglages du projet,
partie « API ».

| Nom | Valeur |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | l'adresse du projet, `https://….supabase.co` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | la clé « publishable », `sb_publishable_…` |

Ne jamais mettre ici une clé `sb_secret_…` ni la clé `service_role`.

## Pages

| Adresse | Rôle |
|---|---|
| `/` | accueil |
| `/pricing` | offres (page d'attente, sans prix) |
| `/sign-in`, `/sign-up` | connexion, création de compte |
| `/verify` | attente du lien reçu par e-mail |
| `/forgot-password`, `/update-password` | mot de passe oublié |
| `/dashboard` | accueil de l'espace membre |
| `/dashboard/profile` | nom affiché |
| `/dashboard/security` | mot de passe, déconnexion partout, suppression du compte |
| `/dashboard/activity` | journal d'activité |
| `/admin` | administration, réservée au rôle admin |

## En local

```bash
npm install
cp .env.example .env.local   # puis renseigner les deux valeurs
npm run dev
```

`npm run typecheck` vérifie les types, `npm run build` fabrique le site.
