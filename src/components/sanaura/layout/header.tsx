
'use client';

import { SanauraLogo } from '@/components/sanaura/icons';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { Role } from '@/lib/data';
import { ChevronDown, User, Shield, Stethoscope, Hospital, LogOut } from 'lucide-react';
import EmergencySOSButton from '../emergency-sos-button';

const roles: { name: Role; icon: React.ReactNode }[] = [
  { name: 'Government Officer', icon: <Shield className="w-4 h-4" /> },
  { name: 'Hospital Admin', icon: <Hospital className="w-4 h-4" /> },
  { name: 'Doctor', icon: <Stethoscope className="w-4 h-4" /> },
  { name: 'Patient', icon: <User className="w-4 h-4" /> },
];

type HeaderProps = {
  currentRole: Role;
  setRole: (role: Role) => void;
  onLogout: () => void;
};

export default function Header({ currentRole, setRole, onLogout }: HeaderProps) {
  const currentRoleIcon = roles.find(r => r.name === currentRole)?.icon;
  
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-card/80 backdrop-blur-lg">
      <div className="container flex h-16 items-center px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <SanauraLogo className="h-8 w-8" />
          <h1 className="text-xl font-bold font-headline text-foreground tracking-tight">
            Sanaura
          </h1>
        </div>
        <div className="flex flex-1 items-center justify-end space-x-2">
          {currentRole === 'Patient' && <EmergencySOSButton />}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="flex items-center gap-2">
                {currentRoleIcon}
                <span className="hidden md:inline">{currentRole}</span>
                <ChevronDown className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56">
                <DropdownMenuLabel className="flex items-center gap-2">
                    {currentRoleIcon}
                    <span>{currentRole}</span>
                </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={onLogout} className="flex items-center gap-2 text-red-500 focus:text-red-500">
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
