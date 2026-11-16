'use client';

import { useActionState } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { ActionState } from '@/lib/auth/middleware';
import { resendCode, verifyCode } from '@/lib/api/client';
import { fieldClassName, primaryButtonClassName } from '../auth-shell';

export function VerifyForm({ avecCode }: { avecCode: boolean }) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    verifyCode,
    {}
  );
  const [resendState, resendAction, resendPending] = useActionState<
    ActionState,
    FormData
  >(resendCode, {});

  return (
    <>
      {avecCode && (
        <form className="space-y-6" action={formAction}>
          <div>
            <Label
              htmlFor="code"
              className="block text-sm font-medium text-gray-700"
            >
              Code reçu par e-mail
            </Label>
            <div className="mt-1">
              <Input
                id="code"
                name="code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6,10}"
                required
                maxLength={10}
                className={`${fieldClassName} text-center tracking-[0.4em]`}
                placeholder="000000"
              />
            </div>
          </div>

          {state.error && (
            <div className="text-red-600 text-sm" role="alert">
              {state.error}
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
                Vérification…
              </>
            ) : (
              'Valider le code'
            )}
          </Button>
        </form>
      )}

      <form
        action={resendAction}
        className={avecCode ? 'mt-6 text-center' : 'text-center'}
      >
        <p className="text-sm text-gray-600">
          Rien reçu au bout d’une minute ? Regarde dans tes indésirables.
        </p>
        <button
          type="submit"
          disabled={resendPending}
          className="mt-2 min-h-11 px-3 text-sm font-medium text-marque hover:underline disabled:opacity-60"
        >
          {resendPending ? 'Envoi…' : 'Renvoyer l’e-mail'}
        </button>
        {resendState.error && (
          <p className="mt-2 text-sm text-red-600" role="alert">
            {resendState.error}
          </p>
        )}
        {resendState.success && (
          <p className="mt-2 text-sm text-green-700" role="status">
            {resendState.success}
          </p>
        )}
      </form>
    </>
  );
}
