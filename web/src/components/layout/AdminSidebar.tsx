'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ShoeLogo } from '../ui/ShoeLogo';
import { useApp } from '@/context/AppContext';
import { LayoutDashboard, Users, BookOpen, Clock, MessageSquare, Cpu, FileText, ArrowLeft, LogOut, Menu, X } from 'lucide-react';

export function AdminSidebar({ pendingCount }: { pendingCount?: number }) {
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, pendingModelCount } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Use live count from AppContext once mounted
  const activePending = mounted
    ? (pendingCount !== undefined ? pendingCount : pendingModelCount)
    : 0;

  const navItems = [
    { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { label: 'Users', href: '/admin/users', icon: Users },
    { label: 'Catalog', href: '/admin/catalog', icon: BookOpen },
    {
      label: activePending > 0 ? `Model queue (${activePending})` : 'Model queue',
      href: '/admin/model-queue',
      icon: Clock,
      count: activePending
    },
    { label: 'Feedback', href: '/admin/feedback', icon: MessageSquare },
    { label: 'AI usage', href: '/admin/ai-usage', icon: Cpu },
    { label: 'Audit log', href: '/admin/audit-log', icon: FileText },
  ];

  const navContent = (
    <div className="flex flex-col h-full justify-between p-6 bg-[#0b1816] text-[#e2e8f0] w-64 select-none">
      {/* Top Brand & Title */}
      <div>
        <Link href="/admin" className="flex items-center gap-3 mb-2">
          <ShoeLogo className="w-8 h-8" dark={true} />
          <span className="font-bold text-lg text-white tracking-tight">
            Smart Shoe Advisor
          </span>
        </Link>
        <div className="mb-6 pl-11">
          <span className="text-[11px] font-bold tracking-wider text-[#d97706] uppercase">
            Admin Console
          </span>
        </div>

        {/* Navigation Items */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const isActive = item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href);
            const Icon = item.icon;

            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center justify-between px-4 py-2.5 rounded-xl font-medium text-[14px] transition-all ${
                  isActive
                    ? 'bg-[#14362f] text-white font-semibold'
                    : 'text-[#94a3b8] hover:text-white hover:bg-[#112320]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-[#34d399]' : 'text-[#64748b]'}`} />
                  <span suppressHydrationWarning>{item.label}</span>
                </div>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Section */}
      <div className="pt-6 border-t border-[#1a2e2a] space-y-4">
        {/* Switch back to User App */}
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-[#a7f3d0] bg-[#122b25] hover:bg-[#163830] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Exit to User App</span>
        </Link>

        {/* Admin User Card */}
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-full bg-[#bc3e16] text-white flex items-center justify-center font-bold text-sm shrink-0"
            suppressHydrationWarning
          >
            {mounted && user?.fullName ? user.fullName[0].toUpperCase() : 'A'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-sm text-white truncate" suppressHydrationWarning>
              {mounted && user?.fullName ? user.fullName : 'Admin User'}
            </p>
            <p className="text-xs text-[#94a3b8] truncate">
              Administrator
            </p>
          </div>
        </div>

        {/* Log out */}
        <div>
          <button
            onClick={() => {
              setMobileOpen(false);
              logout();
            }}
            className="text-xs font-medium text-[#f87171] hover:underline flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Log out</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden md:block w-64 h-screen sticky top-0 shrink-0 z-30">
        {navContent}
      </aside>

      <header className="md:hidden sticky top-0 z-40 bg-[#0b1816] border-b border-[#1a2e2a] px-4 py-3 flex items-center justify-between text-white">
        <Link href="/admin" className="flex items-center gap-2">
          <ShoeLogo className="w-7 h-7" dark={true} />
          <span className="font-bold text-base text-white">Admin Console</span>
        </Link>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 text-[#94a3b8] hover:text-white focus:outline-hidden"
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-72 h-full bg-[#0b1816] shadow-2xl">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
}

