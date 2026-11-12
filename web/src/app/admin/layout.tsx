'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { ShieldAlert, LogIn, ArrowLeft } from 'lucide-react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const { user } = useApp();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-4">
        <div className="w-8 h-8 rounded-full border-2 border-[#10b981] border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-[#0f2420] border border-[#1f3f38] rounded-3xl p-8 text-center space-y-5 shadow-xl">
          <div className="w-14 h-14 rounded-2xl bg-[#1a3832] border border-[#234b42] flex items-center justify-center mx-auto text-[#f87171]">
            <ShieldAlert className="w-7 h-7" />
          </div>

          <div>
            <h2 className="text-xl font-bold text-white">Administrator Access Required</h2>
            <p className="text-xs text-[#94a3b8] mt-2 leading-relaxed">
              This console contains privileged system operations, model approvals, and audit logs. You must sign in using verified administrator credentials.
            </p>
          </div>

          <div className="p-3 rounded-xl bg-[#142925] border border-[#1f3f38] text-[11px] text-[#cbd5e1] space-y-1">
            <p className="font-semibold text-[#a7f3d0]">Admin Credentials:</p>
            <p>Email: <span className="text-white font-mono">admin@smartshoe.et</span></p>
            <p>Password: <span className="text-white font-mono">admin123</span></p>
          </div>

          <div className="flex flex-col gap-2 pt-2">
            <Link
              href="/login?admin=true"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#bc3e16] text-white font-semibold text-xs hover:bg-[#a33512] transition-colors shadow-sm"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In as Administrator</span>
            </Link>

            <Link
              href="/"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-transparent border border-[#1f3f38] text-[#94a3b8] font-medium text-xs hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to User App</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

