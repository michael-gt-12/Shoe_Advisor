'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ShoeLogo } from '../ui/ShoeLogo';
import { useApp } from '@/context/AppContext';
import { Home, Clock, Heart, User, Plus, Shield, LogOut, Menu, X } from 'lucide-react';

export function Sidebar() {
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const navItems = [
    { label: 'Home', href: '/', icon: Home },
    { label: 'History', href: '/history', icon: Clock },
    { label: 'Favorites', href: '/history?tab=favorites', icon: Heart },
    { label: 'Account', href: '/account', icon: User },
  ];

  const handleNewConsultation = () => {
    router.push('/');
    setMobileOpen(false);
  };

  const navContent = (
    <div className="flex flex-col h-full justify-between p-6 bg-[#fbf9f5] border-r border-[#e8e4dc] w-64 select-none">
      {/* Top Section */}
      <div>
        {/* Brand */}
        <Link href="/" className="flex items-center gap-3 mb-8 group">
          <ShoeLogo className="w-8 h-8" />
          <span className="font-bold text-lg text-[#111827] tracking-tight group-hover:text-[#0d473f] transition-colors">
            Smart Shoe Advisor
          </span>
        </Link>

        {/* Primary Action Button */}
        <div className="mb-6">
          <Link
            href="/#new-consultation"
            onClick={handleNewConsultation}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-white font-medium shadow-sm transition-all"
            style={{ backgroundColor: '#bc3e16' }}
          >
            <Plus className="w-5 h-5 stroke-[2.5]" />
            <span>New consultation</span>
          </Link>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const isActive =
              item.href === '/'
                ? pathname === '/'
                : item.href.includes('tab=favorites')
                ? pathname === '/history' && typeof window !== 'undefined' && window.location.search.includes('favorites')
                : pathname.startsWith(item.href);

            const Icon = item.icon;

            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3.5 px-4 py-2.5 rounded-xl font-medium text-[15px] transition-all ${
                  isActive
                    ? 'bg-[#e6f4f1] text-[#0d473f] font-semibold shadow-xs'
                    : 'text-[#4b5563] hover:text-[#111827] hover:bg-[#f1ede3]'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-[#0d473f]' : 'text-[#6b7280]'}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Section */}
      <div className="pt-6 border-t border-[#e8e4dc] space-y-4">
        {/* Admin Navigation: Only visible when logged in with administrator credentials */}
        {mounted && user?.role === 'admin' && (
          <Link
            href="/admin"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-[#0d473f] bg-[#e6f4f1] hover:bg-[#d6eade] border border-[#b8dcd5] transition-colors"
          >
            <Shield className="w-4 h-4 text-[#0d473f]" />
            <span>Admin Dashboard</span>
          </Link>
        )}

        {/* User Card */}
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-full bg-[#0d473f] text-white flex items-center justify-center font-bold text-base shadow-xs shrink-0"
            suppressHydrationWarning
          >
            {mounted && user?.fullName ? user.fullName[0].toUpperCase() : 'M'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-sm text-[#111827] truncate" suppressHydrationWarning>
              {mounted && user?.fullName ? user.fullName : 'Michael Tekle'}
            </p>
            <p className="text-xs text-[#6b7280] truncate" suppressHydrationWarning>
              {mounted
                ? (user?.role === 'admin' ? 'Administrator' : user?.role === 'guest' ? 'Guest session' : 'Registered user')
                : 'Registered user'}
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
            className="text-xs font-medium text-[#bc3e16] hover:underline flex items-center gap-1.5 transition-colors cursor-pointer"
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
      {/* Desktop fixed sidebar */}
      <aside className="hidden md:block w-64 h-screen sticky top-0 shrink-0 z-30">
        {navContent}
      </aside>

      {/* Mobile top navigation bar */}
      <header className="md:hidden sticky top-0 z-40 bg-[#fbf9f5] border-b border-[#e8e4dc] px-4 py-3 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <ShoeLogo className="w-7 h-7" />
          <span className="font-bold text-base text-[#111827]">Smart Shoe Advisor</span>
        </Link>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 text-[#4b5563] hover:text-[#111827] focus:outline-hidden"
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* Mobile drawer backdrop and content */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-72 h-full bg-[#fbf9f5] shadow-2xl">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
}

