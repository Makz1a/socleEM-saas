import type { Metadata } from 'next';
import { hasSupabaseEnv } from '@/lib/supabase/env';
import { Login } from '../login';

export const metadata: Metadata = { title: 'Créer un compte' };

export default function SignUpPage() {
  return <Login mode="signup" configured={hasSupabaseEnv} />;
}
