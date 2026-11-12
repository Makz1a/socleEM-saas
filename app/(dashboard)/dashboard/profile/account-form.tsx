'use client';

import { useActionState } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { ActionState } from '@/lib/auth/middleware';
import { updateAccount } from '@/app/(login)/actions';

export function AccountForm({ name, email }: { name: string; email: string }) {
  const [state, formAction, isPending] = useActionState<ActionState, FormData>(
    updateAccount,
    {}
  );

  return (
    <form className="space-y-4" action={formAction}>
      <div>
        <Label htmlFor="name" className="mb-2">
          Nom affiché
        </Label>
        <Input
          id="name"
          name="name"
          autoComplete="name"
          defaultValue={state.name ?? name}
          required
          maxLength={60}
          aria-describedby="name-aide"
        />
        <p id="name-aide" className="mt-2 text-xs text-gray-600">
          Tes initiales en sont tirées.
        </p>
      </div>
      <div>
        <Label htmlFor="email" className="mb-2">
          E-mail
        </Label>
        <Input id="email" type="email" value={email} readOnly disabled />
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
          'Enregistrer'
        )}
      </Button>
    </form>
  );
}
