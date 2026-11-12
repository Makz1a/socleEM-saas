import Link from 'next/link';
import { ArrowRight, CreditCard, Lock, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { site } from '@/lib/site';
import { Terminal } from './terminal';

// Les textes de cette page viennent de lib/site.ts.
const ICONES = {
  cadenas: Lock,
  bouclier: ShieldCheck,
  carte: CreditCard
};

export default function HomePage() {
  const { accueil } = site;

  return (
    <main>
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:grid lg:grid-cols-12 lg:gap-8">
            <div className="sm:text-center md:max-w-2xl md:mx-auto lg:col-span-6 lg:text-left">
              <h1 className="text-4xl font-bold text-gray-900 tracking-tight sm:text-5xl md:text-6xl">
                {accueil.titre}
                <span className="block text-marque">{accueil.accroche}</span>
              </h1>
              <p className="mt-3 text-base text-gray-600 sm:mt-5 sm:text-xl lg:text-lg xl:text-xl">
                {accueil.texte}
              </p>
              <div className="mt-8 sm:max-w-lg sm:mx-auto sm:text-center lg:text-left lg:mx-0">
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="text-lg rounded-full"
                >
                  <Link href="/sign-up">
                    {accueil.bouton}
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
              </div>
            </div>
            <div className="mt-12 relative sm:max-w-lg sm:mx-auto lg:mt-0 lg:max-w-none lg:mx-0 lg:col-span-6 lg:flex lg:items-center">
              <Terminal />
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-white w-full">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:grid lg:grid-cols-3 lg:gap-8">
            {accueil.points.map((point, index) => {
              const Icone = ICONES[point.icone];
              return (
                <div key={point.titre} className={index > 0 ? 'mt-10 lg:mt-0' : ''}>
                  <div className="flex items-center justify-center h-12 w-12 rounded-md bg-marque text-sur-marque">
                    <Icone className="h-6 w-6" />
                  </div>
                  <div className="mt-5">
                    <h2 className="text-lg font-medium text-gray-900">
                      {point.titre}
                    </h2>
                    <p className="mt-2 text-base text-gray-600">{point.texte}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:grid lg:grid-cols-2 lg:gap-8 lg:items-center">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 sm:text-4xl">
                {accueil.rappel.titre}
              </h2>
              <p className="mt-3 max-w-3xl text-lg text-gray-600">
                {accueil.rappel.texte}
              </p>
            </div>
            <div className="mt-8 lg:mt-0 flex justify-center lg:justify-end">
              <Button
                asChild
                size="lg"
                variant="outline"
                className="text-lg rounded-full"
              >
                <Link href="/sign-in">
                  Se connecter
                  <ArrowRight className="ml-3 h-6 w-6" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
