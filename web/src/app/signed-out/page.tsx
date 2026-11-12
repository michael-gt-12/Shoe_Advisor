'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShoeLogo } from '@/components/ui/ShoeLogo';
import { Check } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export default function SignedOutPage() {
  const router = useRouter();
  const { setUser } = useApp();

  const handleContinueAsGuest = async () => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isGuest: true })
      });
      const data = await res.json();
      setUser(data.user);
      router.push('/');
    } catch (e) {
      console.error(e);
      router.push('/');
    }
  };

  return (
    <div className="min-h-screen bg-[#fbf9f5] flex flex-col items-center justify-center p-4 sm:p-6">
      {/* Top Logo */}
      <div className="flex items-center gap-3 mb-10">
        <ShoeLogo className="w-10 h-10" />
        <span className="font-bold text-xl text-[#111827] tracking-tight">
          Smart Shoe Advisor
        </span>
      </div>

      {/* Main Card (Web design Page 9) */}
      <div className="w-full max-w-md bg-white rounded-3xl p-8 sm:p-10 border border-[#e8e4dc] shadow-sm text-center">
        {/* Checkmark Circle */}
        <div className="w-12 h-12 rounded-full bg-[#e6f4f1] text-[#0d473f] flex items-center justify-center mx-auto mb-6">
          <Check className="w-6 h-6 stroke-[3]" />
        </div>

        {/* Heading */}
        <h1 className="text-2xl font-bold text-[#111827] mb-2 tracking-tight">
          You are signed out
        </h1>
        <p className="text-sm text-[#4b5563] leading-relaxed mb-8">
          Your consultations and favorites are saved. They will be here when you log in.
        </p>

        {/* Buttons */}
        <div className="space-y-3">
          <Link
            href="/auth"
            className="w-full py-3 px-4 rounded-xl text-white font-semibold text-sm transition-all hover:opacity-95 block shadow-xs"
            style={{ backgroundColor: '#0d473f' }}
          >
            Log in
          </Link>

          <button
            type="button"
            onClick={handleContinueAsGuest}
            className="w-full py-3 px-4 rounded-xl border border-[#d1d5db] font-semibold text-sm text-[#374151] hover:bg-[#f9fafb] transition-colors cursor-pointer"
          >
            Continue as guest
          </button>
        </div>

        {/* Footer Note */}
        <p className="text-xs text-[#9ca3af] mt-8">
          On a shared device? Close this tab to clear the session.
        </p>
      </div>
    </div>
  );
}

