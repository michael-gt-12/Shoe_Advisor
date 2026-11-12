'use client';

import React, { Suspense } from 'react';
import { usePathname } from 'next/navigation';
import { Sidebar } from './Sidebar';
import { AdminSidebar } from './AdminSidebar';

function AppShellContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // Full-screen flows without sidebars: Auth, Onboarding, Signed-out
  const isStandalonePage =
    pathname === '/auth' ||
    pathname === '/login' ||
    pathname === '/register' ||
    pathname === '/onboarding' ||
    pathname === '/signed-out';

  if (isStandalonePage) {
    return <main className="min-h-screen bg-[#fbf9f5]">{children}</main>;
  }

  // Admin section
  const isAdminSection = pathname.startsWith('/admin');

  return (
    <div className={`flex min-h-screen ${isAdminSection ? 'bg-[#0f1f1c]' : 'bg-[#fbf9f5]'}`}>
      {isAdminSection ? <AdminSidebar /> : <Sidebar />}
      <main className="flex-1 min-w-0 overflow-y-auto">
        <div className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-10">
          {children}
        </div>
      </main>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<main className="min-h-screen bg-[#fbf9f5]" />}>
      <AppShellContent>{children}</AppShellContent>
    </Suspense>
  );
}
