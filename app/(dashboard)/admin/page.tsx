import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { estAdmin, getMember } from '@/lib/auth/user';
import { createClient } from '@/lib/supabase/server';
import { dateLisible, estUnRole, site } from '@/lib/site';
import { RoleForm } from './role-form';

export const metadata: Metadata = { title: 'Administration' };

type Compte = {
  id: string;
  email: string;
  nom: string;
  role: string;
  cree_le: string;
  derniere_connexion: string | null;
};

export default async function AdminPage() {
  // Deuxième contrôle, après le portier : le rôle est relu dans la base à
  // chaque visite. Un membre est renvoyé à son espace.
  const member = await getMember();
  if (!member) {
    redirect('/sign-in');
  }
  if (!estAdmin(member)) {
    redirect('/dashboard');
  }

  // Troisième contrôle : la fonction de la base refuse elle-même de répondre
  // à qui n'est pas admin.
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('liste_comptes');
  const comptes = (data ?? []) as Compte[];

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
