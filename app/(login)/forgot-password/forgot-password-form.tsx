'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { ActionState } from '@/lib/auth/middleware';
import { requestPasswordReset } from '@/lib/api/client';
import {
  fieldClassName,
  primaryButtonClassName,
  secondaryLinkClassName
} from '../auth-shell';

export function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    requestPasswordReset,
    {}
  );

  return (
    <>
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

        {state.error && (
          <div className="text-red-600 text-sm" role="alert">
            {state.error}
          </div>
        )}
        {state.success && (
          <div className="text-green-700 text-sm" role="status">
            {state.success}
          </div>
        )}

        <Button
          type="submit"
          className={primaryButtonClassName}
          disabled={pending}
        >
          {pending ? (
            <>
              <Loader2 className="animate-spin mr-2 h-4 w-4" />
              Envoi…
            </>
          ) : (
            'Recevoir le lien'
          )}
        </Button>
      </form>

      <div className="mt-6">
        <Link href="/sign-in" className={secondaryLinkClassName}>
          Retour à la connexion
        </Link>
      </div>
    </>
  );
}
