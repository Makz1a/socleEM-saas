import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getMember } from '@/lib/auth/user';
import { createClient } from '@/lib/supabase/server';
import { libelleJournal, type LigneJournal } from '@/lib/journal';
import { dateLisible } from '@/lib/site';

export const metadata: Metadata = { title: 'Activité' };

const LIMITE = 50;

export default async function ActivityPage() {
  const member = await getMember();
  if (!member) {
    redirect('/sign-in');
  }

  // Le journal est écrit par la base elle-même. Ses règles d'accès ne
  // laissent lire à chacun que ses propres lignes.
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('journal')
    .select('id, action, detail, cree_le')
    .eq('compte', member.id)
    .order('cree_le', { ascending: false })
    .limit(LIMITE);
  const journal = (data ?? []) as LigneJournal[];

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
