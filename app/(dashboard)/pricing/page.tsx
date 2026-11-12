import type { Metadata } from 'next';
import { Check } from 'lucide-react';
import { site } from '@/lib/site';

export const metadata: Metadata = { title: 'Offres' };

// Page d'attente : les offres viennent de lib/site.ts. Aucun prix n'est écrit
// ici, le paiement se branche plus tard.
export default function PricingPage() {
  const { offres } = site;

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold text-gray-900 text-center">Offres</h1>
      <p className="mt-3 text-center text-gray-600">{offres.intro}</p>
      <div className="mt-10 grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
        {offres.liste.map((offre) => (
          <div key={offre.nom} className="pt-6">
            <h2 className="text-2xl font-medium text-gray-900 mb-2">
              {offre.nom}
            </h2>
            <p className="text-sm text-gray-600 mb-6">{offre.formule}</p>
            <ul className="space-y-4 mb-8">
              {offre.points.map((point) => (
                <li key={point} className="flex items-start">
                  <Check className="h-5 w-5 text-marque mr-2 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">{point}</span>
                </li>
              ))}
            </ul>
            <span className="inline-flex w-full justify-center rounded-full border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-600">
              Bientôt
            </span>
          </div>
        ))}
      </div>
    </main>
  );
}
