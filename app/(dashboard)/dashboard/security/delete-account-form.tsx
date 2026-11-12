'use client';

import { useActionState } from 'react';
import { Loader2, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { ActionState } from '@/lib/auth/middleware';
import { deleteAccount } from '@/app/(login)/actions';

/** Le mot à recopier pour confirmer. L'action serveur le revérifie. */
const MOT = 'SUPPRIMER';

export function DeleteAccountForm() {
  const [state, formAction, isPending] = useActionState<ActionState, FormData>(
    deleteAccount,
    {}
  );

  return (
    <form className="space-y-4" action={formAction}>
      <p className="text-sm text-gray-600">
        Ton compte, ton profil et ton journal sont effacés tout de suite. Cette
        suppression ne peut pas être annulée.
      </p>
      <div>
        <Label htmlFor="delete-password" className="mb-2">
          Mot de passe
        </Label>
        <Input
          id="delete-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          maxLength={72}
        />
      </div>
      <div>
        <Label htmlFor="delete-confirmation" className="mb-2">
          Écris {MOT} pour confirmer
        </Label>
        <Input
          id="delete-confirmation"
          name="confirmation"
          autoComplete="off"
          autoCapitalize="characters"
          required
          maxLength={20}
        />
      </div>
      {state.error && (
        <p className="text-red-600 text-sm" role="alert">
          {state.error}
        </p>
      )}
      <Button
        type="submit"
        variant="destructive"
        className="min-h-11"
        disabled={isPending}
      >
        {isPending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Suppression…
          </>
        ) : (
          <>
            <Trash2 className="mr-2 h-4 w-4" />
            Supprimer mon compte
          </>
        )}
      </Button>
    </form>
  );
}
