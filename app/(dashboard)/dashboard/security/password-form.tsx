'use client';

import { useActionState } from 'react';
import { Lock, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { ActionState } from '@/lib/auth/middleware';
import { updatePassword } from '@/app/(login)/actions';

export function PasswordForm() {
  const [state, formAction, isPending] = useActionState<ActionState, FormData>(
    updatePassword,
    {}
  );

  return (
    <form className="space-y-4" action={formAction}>
      <div>
        <Label htmlFor="current-password" className="mb-2">
          Mot de passe actuel
        </Label>
        <Input
          id="current-password"
          name="currentPassword"
          type="password"
          autoComplete="current-password"
          required
          maxLength={72}
        />
      </div>
      <div>
        <Label htmlFor="new-password" className="mb-2">
          Nouveau mot de passe
        </Label>
        <Input
          id="new-password"
          name="newPassword"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={72}
        />
      </div>
      <div>
        <Label htmlFor="confirm-password" className="mb-2">
          Confirme le nouveau mot de passe
        </Label>
        <Input
          id="confirm-password"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={72}
        />
      </div>
      {state.error && (
        <p className="text-red-600 text-sm" role="alert">
          {state.error}
        </p>
      )}
      {state.success && (
        <p className="text-green-700 text-sm" role="status">
          {state.success}
        </p>
      )}
      <Button
        type="submit"
        className="min-h-11 bg-marque hover:bg-marque-survol text-sur-marque"
        disabled={isPending}
      >
        {isPending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Enregistrement…
          </>
        ) : (
          <>
            <Lock className="mr-2 h-4 w-4" />
            Changer le mot de passe
          </>
        )}
      </Button>
    </form>
  );
}
