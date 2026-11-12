import { type EmailOtpType } from '@supabase/supabase-js';
import { redirect } from 'next/navigation';
import { type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { hasSupabaseEnv } from '@/lib/supabase/env';

// Seules destinations autorisées après un lien reçu par e-mail. Une liste
// fermée empêche d'utiliser cette adresse pour rediriger vers un autre site.
const ALLOWED_NEXT = ['/dashboard', '/update-password'];

const OTP_TYPES: EmailOtpType[] = [
  'signup',
  'invite',
  'magiclink',
  'recovery',
  'email_change',
  'email'
];

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const requestedNext = searchParams.get('next') ?? '';
  const next = ALLOWED_NEXT.includes(requestedNext) ? requestedNext : '/dashboard';

  if (!hasSupabaseEnv) {
    redirect('/sign-in?erreur=lien');
  }

  const supabase = await createClient();
  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const type = searchParams.get('type') as EmailOtpType | null;

  // Lien standard de Supabase : un code à échanger contre une session.
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      redirect(next);
    }
  }

  // Lien des modèles d'e-mail personnalisés (token_hash).
  if (tokenHash && type && OTP_TYPES.includes(type)) {
    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash: tokenHash
    });
    if (!error) {
      redirect(next);
    }
  }

  redirect('/sign-in?erreur=lien');
}
