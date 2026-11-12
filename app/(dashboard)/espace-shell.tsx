import { estAdmin, getMember } from '@/lib/auth/user';
import { EspaceNav } from './espace-nav';

/** Le cadre commun à l'espace membre et à l'administration : menu et contenu. */
export async function EspaceShell({ children }: { children: React.ReactNode }) {
  const member = await getMember();

  return (
    <div className="flex flex-col lg:flex-row min-h-[calc(100dvh-77px)] max-w-7xl mx-auto w-full">
      <EspaceNav admin={estAdmin(member)} />
      <main className="flex-1 min-w-0 lg:p-4">{children}</main>
    </div>
  );
}
