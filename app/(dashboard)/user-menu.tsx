'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Home, LogOut, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { signOut } from '@/app/(login)/actions';

type MenuMember = { initiales: string; admin: boolean } | null;

export function UserMenu({ member }: { member: MenuMember }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  if (!member) {
    return (
      <>
        <Link
          href="/pricing"
          className="hidden sm:inline text-sm font-medium text-gray-700 hover:text-gray-900"
        >
          Offres
        </Link>
        <Link
          href="/sign-in"
          className="text-sm font-medium text-gray-700 hover:text-gray-900"
        >
          Connexion
        </Link>
        <Button asChild className="rounded-full">
          <Link href="/sign-up">Créer un compte</Link>
        </Button>
      </>
    );
  }

  return (
    <DropdownMenu open={isMenuOpen} onOpenChange={setIsMenuOpen}>
      <DropdownMenuTrigger aria-label="Menu du compte">
        <Avatar className="cursor-pointer size-11">
          <AvatarFallback>{member.initiales}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="flex flex-col gap-1">
        <DropdownMenuItem className="cursor-pointer">
          <Link href="/dashboard" className="flex w-full items-center">
            <Home className="mr-2 h-4 w-4" />
            <span>Mon espace</span>
          </Link>
        </DropdownMenuItem>
        {member.admin && (
          <DropdownMenuItem className="cursor-pointer">
            <Link href="/admin" className="flex w-full items-center">
              <Users className="mr-2 h-4 w-4" />
              <span>Administration</span>
            </Link>
          </DropdownMenuItem>
        )}
        <form action={signOut} className="w-full">
          <button type="submit" className="flex w-full">
            <DropdownMenuItem className="w-full flex-1 cursor-pointer">
              <LogOut className="mr-2 h-4 w-4" />
              <span>Se déconnecter</span>
            </DropdownMenuItem>
          </button>
        </form>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
