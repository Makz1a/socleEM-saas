'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useLecture } from '@/lib/api/client';
import { libelleJournal, type LigneJournal } from '@/lib/journal';
import { dateLisible } from '@/lib/site';

/** L'activité du compte, lue par l'API (même balisage que la page du serveur d'avant). */
export function ActiviteParApi() {
  const d = useLecture<{ limite: number; journal: LigneJournal[]; erreur: boolean }>('/api/socle/activite');
  if (!d) return null;
  const LIMITE = d.limite;
  const journal = d.journal;
  const error = d.erreur;

  return (
    <section className="flex-1 p-4 lg:p-8">
      <h1 className="text-lg lg:text-2xl font-medium text-gray-900 mb-6">
        Activité
      </h1>
      <Card>
        <CardHeader>
          <CardTitle>Les {LIMITE} derniers événements de ton compte</CardTitle>
        </CardHeader>
        <CardContent>
          {error ? (
            <p className="text-sm text-red-600" role="alert">
              Le journal n’a pas pu être lu. Réessaie dans un instant.
            </p>
          ) : journal.length === 0 ? (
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
        </CardContent>
      </Card>
    </section>
  );
}
