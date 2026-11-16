'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { ActionState } from '@/lib/auth/middleware';
import { signIn, signUp } from '@/lib/api/client';
import {
  AuthShell,
  fieldClassName,
  primaryButtonClassName,
  secondaryLinkClassName
} from './auth-shell';

export function Login({
  mode = 'signin',
  configured,
  linkError = false
}: {
  mode?: 'signin' | 'signup';
  configured: boolean;
  linkError?: boolean;
}) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    mode === 'signin' ? signIn : signUp,
    {}
  );

  return (
    <AuthShell
      title={mode === 'signin' ? 'Connexion' : 'Créer un compte'}
    >
      {!configured && (
        <p className="mb-6 rounded-lg border border-marque-bord bg-marque-clair p-3 text-sm text-marque-survol">
          Le site n’est pas encore relié à Supabase. Ajoute les variables
          NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY dans
          Vercel, puis relance un déploiement.
        </p>
      )}

      {linkError && (
        <p className="mb-6 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          Ce lien n’est plus valable. Ouvre-le dans le navigateur où tu as fait
          la demande, ou recommence.
        </p>
      )}

      <form className="space-y-6" action={formAction}>
        <div>
          <Label
            htmlFor="email"
            className="block text-sm font-medium text-gray-700"
          >
            E-mail
          </Label>
          <div className="mt-1">
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              defaultValue={state.email}
              required
              maxLength={254}
              className={fieldClassName}
              placeholder="ton@adresse.fr"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <Label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700"
            >
              Mot de passe
            </Label>
            {mode === 'signin' && (
              <Link
                href="/forgot-password"
                className="text-sm text-marque hover:underline"
              >
                Mot de passe oublié ?
              </Link>
            )}
          </div>
          <div className="mt-1">
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete={
                mode === 'signin' ? 'current-password' : 'new-password'
              }
              required
              minLength={mode === 'signin' ? 1 : 8}
              maxLength={72}
              className={fieldClassName}
              placeholder={
                mode === 'signin' ? 'Ton mot de passe' : '8 caractères au minimum'
              }
            />
          </div>
        </div>

        {state.error && (
          <div className="text-red-600 text-sm" role="alert">
            {state.error}
          </div>
        )}

        <div>
          <Button
            type="submit"
            className={primaryButtonClassName}
            disabled={pending}
          >
            {pending ? (
              <>
                <Loader2 className="animate-spin mr-2 h-4 w-4" />
                Un instant…
              </>
            ) : mode === 'signin' ? (
              'Se connecter'
            ) : (
              'Créer mon compte'
            )}
          </Button>
        </div>
      </form>

      <div className="mt-6">
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-gray-50 text-gray-500">
              {mode === 'signin' ? 'Pas encore de compte ?' : 'Déjà un compte ?'}
            </span>
          </div>
        </div>

        <div className="mt-6">
          <Link
            href={mode === 'signin' ? '/sign-up' : '/sign-in'}
            className={secondaryLinkClassName}
          >
            {mode === 'signin' ? 'Créer un compte' : 'Se connecter'}
          </Link>
        </div>
      </div>
    </AuthShell>
  );
}
