import type { Metadata } from 'next';
import { hasSupabaseEnv } from '@/lib/supabase/env';
import { Login } from '../login';

export const metadata: Metadata = { title: 'Connexion' };

export default async function SignInPage({
  searchParams
}: {
  searchParams: Promise<{ erreur?: string }>;
}) {
  const { erreur } = await searchParams;

  return (
    <Login
      mode="signin"
      configured={hasSupabaseEnv}
      linkError={erreur === 'lien'}
    />
  );
}
