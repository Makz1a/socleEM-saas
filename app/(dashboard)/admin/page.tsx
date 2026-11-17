import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { estAdmin, getMember } from '@/lib/auth/user';
import { ComptesParApi } from './comptes-par-api';

export const metadata: Metadata = { title: 'Administration' };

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

  // Troisième contrôle : la fonction de la base refuse elle-même de répondre à qui n'est pas admin (GET /api/socle/equipe/comptes).
  return <ComptesParApi />;
}
