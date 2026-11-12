import Link from 'next/link';
import { Suspense } from 'react';
import { CircleIcon } from 'lucide-react';
import { estAdmin, getMember, initiales } from '@/lib/auth/user';
import { site } from '@/lib/site';
import { UserMenu } from './user-menu';

// L'en-tête dépend du membre connecté : ces pages sont toujours rendues à la
// demande, jamais figées au moment de la fabrication.
export const dynamic = 'force-dynamic';

async function HeaderMenu() {
  const member = await getMember();
  return (
    <UserMenu
      member={
        member
          ? { initiales: initiales(member), admin: estAdmin(member) }
          : null
      }
    />
  );
}

function Header() {
  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
        <Link href="/" className="flex items-center min-h-11">
          <CircleIcon className="h-6 w-6 text-marque" />
          <span className="ml-2 text-xl font-semibold text-gray-900">
            {site.nom}
          </span>
        </Link>
        <div className="flex items-center space-x-4">
          <Suspense fallback={<div className="h-11" />}>
            <HeaderMenu />
          </Suspense>
        </div>
      </div>
    </header>
  );
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <section className="flex flex-col min-h-screen">
      <Header />
      {children}
    </section>
  );
}
