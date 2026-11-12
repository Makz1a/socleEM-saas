import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getMember } from '@/lib/auth/user';
import { AuthShell } from '../auth-shell';
import { UpdatePasswordForm } from './update-password-form';

export const metadata: Metadata = { title: 'Nouveau mot de passe' };

// Dépend de la session : rendue à la demande.
export const dynamic = 'force-dynamic';

export default async function UpdatePasswordPage() {
  // On n'arrive ici qu'après avoir ouvert le lien reçu par e-mail, qui ouvre
  // une session. Sans session, retour à la connexion.
  const member = await getMember();
  if (!member) {
    redirect('/sign-in?erreur=lien');
  }

  return (
    <AuthShell
      title="Nouveau mot de passe"
      subtitle={`Compte : ${member.email}`}
    >
      <UpdatePasswordForm />
    </AuthShell>
  );
}
