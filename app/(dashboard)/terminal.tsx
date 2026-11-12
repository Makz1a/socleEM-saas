'use client';

import { useState, useEffect } from 'react';
import { site } from '@/lib/site';

// Les lignes de lib/site.ts (accueil.etapes), affichées une à une.
const STEPS = site.accueil.etapes;

export function Terminal() {
  const [terminalStep, setTerminalStep] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setTerminalStep((prev) => (prev < STEPS.length - 1 ? prev + 1 : prev));
    }, 500);

    return () => clearTimeout(timer);
  }, [terminalStep]);

  return (
    <div className="w-full rounded-lg shadow-lg overflow-hidden bg-gray-900 text-white font-mono text-sm relative">
      <div className="p-4">
        <div className="flex space-x-2 mb-4" aria-hidden="true">
          <div className="w-3 h-3 rounded-full bg-red-500"></div>
          <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
          <div className="w-3 h-3 rounded-full bg-green-500"></div>
        </div>
        <ol className="space-y-2">
          {STEPS.map((step, index) => (
            <li
              key={step}
              className={`${index > terminalStep ? 'opacity-0' : 'opacity-100'} transition-opacity duration-300`}
            >
              <span className="text-green-400">{index + 1}.</span> {step}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
