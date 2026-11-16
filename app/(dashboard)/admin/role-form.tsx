'use client';

import { useActionState } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { ActionState } from '@/lib/auth/middleware';
import { ROLES, site, type Role } from '@/lib/site';
import { changeRole } from '@/lib/api/client';

export function RoleForm({
  compte,
  email,
  role
}: {
  compte: string;
  email: string;
  role: Role;
}) {
  const [state, formAction, isPending] = useActionState<ActionState, FormData>(
    changeRole,
    {}
  );
  const champ = `role-${compte}`;

  return (
    <form action={formAction} className="flex flex-col gap-2">
      <input type="hidden" name="compte" value={compte} />
      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor={champ} className="sr-only">
          Rôle de {email}
        </label>
        <select
          id={champ}
          name="role"
          defaultValue={role}
          className="min-h-11 rounded-md border border-gray-300 bg-white px-3 text-sm text-gray-900"
        >
          {ROLES.map((valeur) => (
            <option key={valeur} value={valeur}>
              {site.roles[valeur]}
            </option>
          ))}
        </select>
        <Button
          type="submit"
          variant="outline"
          className="min-h-11"
          disabled={isPending}
        >
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Enregistrement…
            </>
          ) : (
            'Changer le rôle'
          )}
        </Button>
      </div>
      {state.error && (
        <p className="text-sm text-red-600" role="alert">
          {state.error}
        </p>
      )}
      {state.success && (
        <p className="text-sm text-green-700" role="status">
          {state.success}
        </p>
      )}
    </form>
  );
}
