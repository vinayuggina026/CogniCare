'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { Home, ClipboardList, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppLogo } from './icons';
import { ReactNode, useContext } from 'react';
import { AssessmentContext } from '@/contexts/assessment-context';
import { SidebarInset } from './ui/sidebar';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { userName } = useContext(AssessmentContext);

  const navItems = [
    { href: '/', label: 'Dashboard', icon: Home, disabled: false },
    { href: '/tasks', label: 'Tasks', icon: ClipboardList, disabled: !userName },
    { href: '/report', label: 'Report', icon: FileText, disabled: !userName },
  ];

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader className="p-4">
          <Link href="/" className="flex items-center gap-2">
            <AppLogo className="w-8 h-8 text-primary" />
            <span className="font-bold text-lg font-headline">CogniAssist</span>
          </Link>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {navItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                <Button
                  asChild
                  variant="ghost"
                  className={cn(
                    'w-full justify-start',
                    pathname === item.href && 'bg-accent text-accent-foreground',
                    item.disabled && 'opacity-50 cursor-not-allowed'
                  )}
                  disabled={item.disabled}
                >
                  <Link href={item.href} aria-disabled={item.disabled} tabIndex={item.disabled ? -1 : undefined}>
                    <item.icon className="mr-2 h-5 w-5" />
                    {item.label}
                  </Link>
                </Button>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <main className="min-h-screen">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
