import type { Metadata } from 'next';
import { site } from '@/lib/site';
import { AuthShell } from '../auth-shell';
import { VerifyForm } from './verify-form';

export const metadata: Metadata = { title: 'Vérification' };

// Le texte suit le réglage « codeParEmail » de lib/site.ts : on ne parle d'un
// code que si les e-mails en contiennent un.
export default function VerifyPage() {
  return (
    <AuthShell
      title="Vérifie ton adresse"
      subtitle={
        site.codeParEmail
          ? 'Un e-mail vient de partir. Saisis le code qu’il contient, ou ouvre son lien dans ce même navigateur.'
          : 'Un e-mail vient de partir. Ouvre le lien qu’il contient, dans ce même navigateur.'
      }
    >
      <VerifyForm avecCode={site.codeParEmail} />
    </AuthShell>
  );
}
