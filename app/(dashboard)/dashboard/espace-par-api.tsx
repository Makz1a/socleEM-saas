'use client';

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useLecture } from '@/lib/api/client';
import { libelleJournal, type LigneJournal } from '@/lib/journal';
import { dateLisible, site, type Role } from '@/lib/site';

/** L'accueil de l'espace membre, lu par l'API (même balisage que la page du serveur d'avant). */
export function EspaceParApi() {
  const d = useLecture<{ membre: { name: string; email: string; role: Role }; creeLe: string | null; journal: LigneJournal[] }>('/api/socle/espace');
  if (!d) return null;
  const member = d.membre;
  const profil = { cree_le: d.creeLe ?? undefined };
  const journal = d.journal;

  return (
    <section className="flex-1 p-4 lg:p-8">
      <h1 className="text-lg lg:text-2xl font-medium text-gray-900 mb-6">
        {member.name ? `Bonjour ${member.name}` : 'Mon espace'}
      </h1>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Mon compte</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-4 sm:grid-cols-2 text-sm">
            <div>
              <dt className="text-gray-600">Nom</dt>
              <dd className="mt-1 font-medium text-gray-900">
                {member.name || (
                  <Link
                    href="/dashboard/profile"
                    className="text-marque underline"
                  >
                    Ajouter mon nom
                  </Link>
                )}
              </dd>
            </div>
            <div>
              <dt className="text-gray-600">E-mail</dt>
              <dd className="mt-1 font-medium text-gray-900 break-all">
                {member.email}
              </dd>
            </div>
            <div>
              <dt className="text-gray-600">Rôle</dt>
              <dd className="mt-1 font-medium text-gray-900">
                {site.roles[member.role]}
              </dd>
            </div>
            <div>
              <dt className="text-gray-600">Compte créé le</dt>
              <dd className="mt-1 font-medium text-gray-900">
                {dateLisible(profil?.cree_le)}
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Dernière activité</CardTitle>
        </CardHeader>
        <CardContent>
          {journal.length === 0 ? (
            <p className="text-sm text-gray-600">
              Aucun événement enregistré pour l’instant.
            </p>
          ) : (
            <ul className="divide-y divide-gray-200 text-sm">
              {journal.map((ligne) => (
                <li
                  key={ligne.id}
                  className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between"
                >
                  <span className="font-medium text-gray-900">
                    {libelleJournal(ligne)}
                  </span>
                  <span className="text-gray-600">
                    {dateLisible(ligne.cree_le, true)}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <Link
            href="/dashboard/activity"
            className="mt-4 inline-flex min-h-11 items-center text-sm font-medium text-marque underline"
          >
            Voir toute l’activité
          </Link>
        </CardContent>
      </Card>
    </section>
  );
}
