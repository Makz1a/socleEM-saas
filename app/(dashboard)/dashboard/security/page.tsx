import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getMember } from '@/lib/auth/user';
import { signOutEverywhere } from '@/app/(login)/actions';
import { PasswordForm } from './password-form';
import { DeleteAccountForm } from './delete-account-form';

export const metadata: Metadata = { title: 'Sécurité' };

export default async function SecurityPage() {
  const member = await getMember();
  if (!member) {
    redirect('/sign-in');
  }

  return (
    <section className="flex-1 p-4 lg:p-8">
      <h1 className="text-lg lg:text-2xl font-medium text-gray-900 mb-6">
        Sécurité
      </h1>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Mot de passe</CardTitle>
        </CardHeader>
        <CardContent>
          <PasswordForm />
        </CardContent>
      </Card>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Appareils connectés</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-600 mb-4">
            Ferme ta session sur tous les appareils, celui-ci compris. Utile si
            tu t’es connecté sur un appareil qui n’est pas le tien.
          </p>
          <form action={signOutEverywhere}>
            <Button type="submit" variant="outline" className="min-h-11">
              <LogOut className="mr-2 h-4 w-4" />
              Se déconnecter partout
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="border-red-200">
        <CardHeader>
          <CardTitle>Supprimer mon compte</CardTitle>
        </CardHeader>
        <CardContent>
          <DeleteAccountForm />
        </CardContent>
      </Card>
    </section>
  );
}
