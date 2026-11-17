# Démarrer un nouveau SaaS à partir du socle

Les gestes dans l'ordre. Compter une heure la première fois. Aucun secret
n'est nécessaire : les deux valeurs réglées dans Vercel sont publiques.

## 1. Le dépôt

1. Sur GitHub, ouvrir le dépôt du socle et cliquer sur « Use this template »,
   puis « Create a new repository ».
2. Donner un nom au nouveau dépôt et le garder « Private ».

## 2. La base, chez Supabase

1. Créer un projet. Choisir la région la plus proche des futurs membres.
2. Dans la rubrique « Security » du formulaire : laisser « Enable Data API »
   coché, **décocher** « Automatically expose new tables », **cocher**
   « Enable automatic RLS ».
3. Générer le mot de passe de la base et le garder dans un gestionnaire de
   mots de passe. Le site n'en a pas besoin.
4. Ouvrir « SQL Editor ». Coller le contenu de chaque fichier du dossier
   `supabase/migrations`, dans l'ordre de leur numéro, et cliquer sur « Run »
   après chacun.
5. Dans « Authentication », « URL Configuration » : ne rien régler encore,
   l'adresse du site n'existe pas.

## 3. Le site, chez Vercel

1. Lancer l'import d'un dépôt Git et choisir le nouveau dépôt.
2. Sur l'écran d'import, vérifier que « Framework Preset » indique
   « Next.js ».
3. Ajouter les deux variables d'environnement, type « Config », pour
   Production et Preview :
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

   Les deux valeurs se lisent dans Supabase, réglages du projet, partie
   « API ».
4. Lancer la fabrication et lire le journal jusqu'au bilan.
5. Dans « Settings », « Functions » : choisir la région la plus proche de la
   base, puis « Redeploy ».
6. Tant que le site est en chantier : « Settings », « Deployment
   Protection », « Vercel Authentication » sur « All Deployments ».

## 4. Relier Supabase au site

Dans Supabase, « Authentication », « URL Configuration » :

- **Site URL** : l'adresse du site, par exemple `https://mon-saas.vercel.app`
- **Redirect URLs** : la même adresse suivie de `/**`

## 5. Le nom, les textes, les couleurs

Tout se règle dans `lib/site.ts` : le nom, la description, les textes de
l'accueil, les offres, les couleurs. Un commit sur `main` met le site à jour.

Pour les couleurs, vérifier le contraste du texte posé sur la couleur de
marque : 4,5 au minimum.

## 6. Le premier admin

1. Créer son compte sur le site, par la page d'inscription.
2. Dans Supabase, « SQL Editor », lancer une seule fois, avec sa propre
   adresse :

   ```sql
   update public.profils
   set role = 'admin'
   where id = (select id from auth.users where email = 'moi@exemple.fr');
   ```

3. Les admins suivants se nomment depuis le site, à l'adresse `/admin`.

## 7. Vérifier

| Essai | Ce qu'on doit voir |
|---|---|
| La fabrication | Le déploiement est marqué « Ready ». |
| Les variables | La page de connexion n'affiche aucun message de configuration. |
| Le compte | Après le lien de l'e-mail, on arrive dans l'espace membre. |
| Le journal | La page « Activité » montre « Compte créé » et « Connexion ». |
| L'admin | `/admin` s'ouvre avec le compte admin, et renvoie un compte membre à son espace. |
| La base | `supabase/tests/attaques_socle.sql`, lancé dans « SQL Editor » avec deux comptes existants : 23 lignes, toutes « OK ». |
| Le contrôle de Supabase | « Advisors », « Security Advisor » : aucune erreur, aucune table sans règles. Quatre avertissements sont attendus (voir le README). |
| La fermeture | En navigation privée, l'adresse du site mène à la page de connexion de Vercel. |

## Aller plus loin

**Ajouter un rôle.** Deux endroits, à modifier ensemble :

1. Une nouvelle migration qui élargit la liste autorisée :

   ```sql
   alter table public.profils drop constraint profils_role_check;
   alter table public.profils add constraint profils_role_check
     check (role in ('membre', 'moderateur', 'admin'));
   ```

2. La liste `roles` de `lib/site.ts`, avec le libellé du nouveau rôle.

Ce que le nouveau rôle a le droit de faire s'écrit ensuite page par page, et
dans les règles d'accès de la base.

**Des e-mails avec un code.** Installer des modèles d'e-mail qui contiennent
un code à 6 chiffres dans Supabase, puis passer `codeParEmail` à `true` dans
`lib/site.ts`. La page de vérification affiche alors le champ du code.

**Tout passe par l'API, comme chez Scorix.** Le site n'a aucune action du
serveur : ses composants appellent des adresses sous `app/api/` à travers un
client (`lib/api/client.ts` pour la connexion et le compte, puis un client par
projet, par exemple `lib/<projet>/api.ts`, avec SWR pour lire). La logique vit
dans `lib/server/` (`connexion.ts`, `equipe.ts`) ; les adresses l'appellent.
Une future appli appelle les mêmes adresses. Le socle fournit
`lib/api/socle.ts` (`appelant`, `corps`, `repondre`, `formulaire`), la
connexion sous `/api/socle/` (`connexion`, `inscription`, `verification`,
`deconnexion`, `mot-de-passe`, `compte`…) et `GET /api/socle/compte`. Les pages de
l'espace membre lisent leurs données par l'API (`useLecture` de
`lib/api/client.ts`, avec SWR) : `/api/socle/espace`, `/api/socle/activite`,
`/api/socle/equipe/comptes` ; la page du serveur ne garde que ses renvois de
contrôle. Après chaque geste réussi, tout ce que la page a lu est relu. Une
appli se connecte par `POST /api/socle/jeton { email, password }`, qui rend
un jeton (et `PUT` le renouvelle) au lieu de poser un cookie. Le
membre est reconnu par son cookie (le site) ou par l'en-tête
`Authorization: Bearer <jeton>` (une appli), écouté seulement sous `/api/`.
Une écriture par cookie venue d'une autre origine est refusée. Un formulaire
de connexion passe par `formulaire()` : seule l'origine est contrôlée, et un
renvoi du serveur devient `{ redirect }` (ou un renvoi 303 sans JavaScript).

Pour ajouter une adresse, créer `app/api/<projet>/<nom>/route.ts` :

```ts
import { appelant, corps, repondre } from '@/lib/api/socle';

/** POST /api/monsaas/notes { texte } : ajoute une note du membre. */
export async function POST(req: Request) {
  const membre = await appelant(req);
  if (membre instanceof Response) return membre;
  const { texte } = await corps(req);
  return repondre(await ajouterNote(texte as string));
}
```

L'adresse ne décide rien : elle appelle la fonction de `lib/server/`, qui
contrôle sa saisie, et la base refuse ce qui n'est pas permis. Aucune clé
secrète n'est nécessaire.

**Changer la base.** Toujours par un nouveau fichier numéroté dans
`supabase/migrations`, jamais à la main. Relancer ensuite les essais
d'attaque.
