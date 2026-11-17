import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getMember } from '@/lib/auth/user';
import { EspaceParApi } from './espace-par-api';

export const metadata: Metadata = { title: 'Mon espace' };

export default async function AccueilPage() {
  // proxy.ts filtre déjà l'accès : on revérifie ici, pour ne jamais dépendre
  // d'une seule barrière.
  const member = await getMember();
  if (!member) {
    redirect('/sign-in');
  }

  return <EspaceParApi />;
}
