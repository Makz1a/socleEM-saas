'use client';

import { useActionState } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { ActionState } from '@/lib/auth/middleware';
import { setNewPassword } from '@/lib/api/client';
import { fieldClassName, primaryButtonClassName } from '../auth-shell';

export function UpdatePasswordForm() {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    setNewPassword,
    {}
  );

  return (
    <form className="space-y-6" action={formAction}>
      <div>
        <Label
          htmlFor="password"
          className="block text-sm font-medium text-gray-700"
        >
          Nouveau mot de passe
        </Label>
        <div className="mt-1">
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={72}
            className={fieldClassName}
            placeholder="8 caractères au minimum"
          />
        </div>
      </div>

      <div>
        <Label
          htmlFor="confirmPassword"
          className="block text-sm font-medium text-gray-700"
        >
          Confirme le mot de passe
        </Label>
        <div className="mt-1">
          <Input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={72}
            className={fieldClassName}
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
            Enregistrement…
          </>
        ) : (
          'Enregistrer le mot de passe'
        )}
      </Button>
    </form>
  );
}
