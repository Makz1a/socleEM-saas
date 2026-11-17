'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useLecture } from '@/lib/api/client';
import { dateLisible, estUnRole, site } from '@/lib/site';
import { RoleForm } from './role-form';

type Compte = {
  id: string;
  email: string;
  nom: string;
  role: string;
  cree_le: string;
  derniere_connexion: string | null;
};

/** La liste des comptes et de leurs rôles, lue par l'API (même balisage que la page du serveur d'avant). */
export function ComptesParApi() {
  // Troisième contrôle : la fonction de la base refuse elle-même de répondre à qui n'est pas admin.
  const d = useLecture<{ moi: string; comptes: Compte[]; erreur: boolean }>('/api/socle/equipe/comptes');
  if (!d) return null;
  const member = { id: d.moi };
  const comptes = d.comptes;
  const error = d.erreur;

  return (
    <section className="flex-1 p-4 lg:p-8">
      <h1 className="text-lg lg:text-2xl font-medium text-gray-900 mb-6">
        Administration
      </h1>

      <Card>
        <CardHeader>
          <CardTitle>
            {error
              ? 'Comptes'
              : comptes.length === 1
                ? '1 compte'
                : `${comptes.length} comptes`}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {error ? (
            <p className="text-sm text-red-600" role="alert">
              La liste des comptes n’a pas pu être lue. Réessaie dans un instant.
            </p>
          ) : (
            <ul className="divide-y divide-gray-200">
              {comptes.map((compte) => {
                const role = estUnRole(compte.role) ? compte.role : 'membre';
                const moi = compte.id === member.id;
                return (
                  <li
                    key={compte.id}
                    className="flex flex-col gap-3 py-4 lg:flex-row lg:items-start lg:justify-between"
                  >
                    <div className="min-w-0 text-sm">
                      <p className="font-medium text-gray-900 break-all">
                        {compte.email}
                      </p>
                      <p className="mt-1 text-gray-600">
                        {compte.nom || 'Sans nom'}, {site.roles[role]}
                        {moi ? ' (toi)' : ''}
                      </p>
                      <p className="mt-1 text-gray-600">
                        Créé le {dateLisible(compte.cree_le)}. Dernière
                        connexion :{' '}
                        {compte.derniere_connexion
                          ? dateLisible(compte.derniere_connexion, true)
                          : 'jamais'}
                        .
                      </p>
                    </div>
                    {moi ? (
                      <p className="text-sm text-gray-600 lg:max-w-56 lg:text-right">
                        Personne ne change son propre rôle.
                      </p>
                    ) : (
                      <RoleForm
                        compte={compte.id}
                        email={compte.email}
                        role={role}
                      />
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
