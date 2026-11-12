import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getMember, initiales } from '@/lib/auth/user';
import { site } from '@/lib/site';
import { AccountForm } from './account-form';

export const metadata: Metadata = { title: 'Profil' };

export default async function ProfilePage() {
  const member = await getMember();
  if (!member) {
    redirect('/sign-in');
  }

  return (
    <section className="flex-1 p-4 lg:p-8">
      <h1 className="text-lg lg:text-2xl font-medium text-gray-900 mb-6">
        Profil
      </h1>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div
              aria-hidden="true"
              className="flex size-14 shrink-0 items-center justify-center rounded-full bg-marque text-lg font-semibold text-sur-marque"
            >
              {initiales(member)}
            </div>
            <div className="min-w-0">
              <CardTitle className="truncate">
                {member.name || 'Nom pas encore renseigné'}
              </CardTitle>
              <p className="mt-1 text-sm text-gray-600">
                {site.roles[member.role]}
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <AccountForm name={member.name} email={member.email} />
        </CardContent>
      </Card>
    </section>
  );
}
