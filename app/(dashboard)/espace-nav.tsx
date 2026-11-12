'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Activity,
  Home,
  Shield,
  User,
  Users,
  type LucideIcon
} from 'lucide-react';

type Lien = { href: string; icon: LucideIcon; label: string; court?: string };

const LIENS: Lien[] = [
  { href: '/dashboard', icon: Home, label: 'Accueil' },
  { href: '/dashboard/profile', icon: User, label: 'Profil' },
  { href: '/dashboard/security', icon: Shield, label: 'Sécurité' },
  { href: '/dashboard/activity', icon: Activity, label: 'Activité' }
];

const LIEN_ADMIN: Lien = {
  href: '/admin',
  icon: Users,
  label: 'Administration',
  court: 'Admin'
};

/**
 * Le menu de l'espace membre. Au téléphone : une rangée d'onglets, sans
 * icônes et avec des libellés courts, pour que les cinq tiennent sur un écran
 * de 375 pixels. Sur un écran plus étroit, la rangée défile de gauche à
 * droite. Sur grand écran : une colonne à gauche, avec les icônes.
 */
export function EspaceNav({ admin }: { admin: boolean }) {
  const pathname = usePathname();
  const liens = admin ? [...LIENS, LIEN_ADMIN] : LIENS;

  return (
    <nav
      aria-label="Espace membre"
      className="bg-white border-b border-gray-200 lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r lg:bg-gray-50"
    >
      <ul className="flex gap-1 overflow-x-auto p-2 lg:flex-col lg:overflow-visible lg:p-4">
        {liens.map((lien) => {
          const actif = pathname === lien.href;
          return (
            <li key={lien.href} className="shrink-0">
              <Link
                href={lien.href}
                aria-current={actif ? 'page' : undefined}
                className={`flex min-h-11 items-center gap-2 whitespace-nowrap rounded-md px-2.5 text-sm font-medium lg:px-3 ${
                  actif
                    ? 'bg-gray-100 text-gray-900'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}
              >
                <lien.icon className="hidden h-4 w-4 lg:block" aria-hidden="true" />
                {lien.court ? (
                  <>
                    <span className="lg:hidden">{lien.court}</span>
                    <span className="hidden lg:inline">{lien.label}</span>
                  </>
                ) : (
                  lien.label
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
