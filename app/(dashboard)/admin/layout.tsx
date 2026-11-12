import { EspaceShell } from '../espace-shell';

export default function AdminLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return <EspaceShell>{children}</EspaceShell>;
}
