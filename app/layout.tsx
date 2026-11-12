import './globals.css';
import type { CSSProperties } from 'react';
import type { Metadata, Viewport } from 'next';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  title: {
    default: site.nom,
    template: `%s | ${site.nom}`
  },
  description: site.description,
  robots: site.indexable ? undefined : { index: false, follow: false }
};

export const viewport: Viewport = {
  maximumScale: 1
};

// Les couleurs viennent de lib/site.ts. Elles sont posées ici une fois pour
// toutes, puis utilisées par les classes « marque » (voir app/globals.css).
const couleurs = {
  '--marque': site.couleurs.marque,
  '--marque-survol': site.couleurs.marqueSurvol,
  '--marque-clair': site.couleurs.marqueClair,
  '--marque-bord': site.couleurs.marqueBord,
  '--sur-marque': site.couleurs.surMarque
} as CSSProperties;

// Police : celle du système. Aucun appel à un service extérieur pendant la
// fabrication.
export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="fr"
      style={couleurs}
      className="bg-white dark:bg-gray-950 text-black dark:text-white font-sans"
    >
      <body className="min-h-[100dvh] bg-gray-50">{children}</body>
    </html>
  );
}
