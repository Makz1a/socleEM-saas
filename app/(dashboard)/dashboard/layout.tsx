import { EspaceShell } from '../espace-shell';

export default function DashboardLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return <EspaceShell>{children}</EspaceShell>;
}
