import Link from 'next/link';
import { CircleIcon } from 'lucide-react';
import { site } from '@/lib/site';

/** Cadre commun aux pages de connexion : logo, titre, contenu centré. */
export function AuthShell({
  title,
  subtitle,
  children
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-[100dvh] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gray-50">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <Link href="/" className="flex justify-center" aria-label={`Accueil ${site.nom}`}>
          <CircleIcon className="h-12 w-12 text-marque" />
        </Link>
        <h1 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-3 text-center text-sm text-gray-600">{subtitle}</p>
        )}
      </div>
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">{children}</div>
    </div>
  );
}

export const fieldClassName =
  'appearance-none rounded-full relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-marque focus:border-marque focus:z-10 sm:text-sm';

export const primaryButtonClassName =
  'w-full flex justify-center items-center py-2 px-4 border border-transparent rounded-full shadow-sm text-sm font-medium text-sur-marque bg-marque hover:bg-marque-survol focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-marque';

export const secondaryLinkClassName =
  'w-full flex justify-center py-2 px-4 border border-gray-300 rounded-full shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-marque';
