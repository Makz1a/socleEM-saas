import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getMember } from '@/lib/auth/user';
import { ActiviteParApi } from './activite-par-api';

export const metadata: Metadata = { title: 'Activité' };

export default async function ActivityPage() {
  const member = await getMember();
  if (!member) {
    redirect('/sign-in');
  }

  // Le journal est écrit par la base elle-même. Ses règles d'accès ne laissent lire à chacun que ses propres lignes.
  return <ActiviteParApi />;
}
