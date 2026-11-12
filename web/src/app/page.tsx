'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { ShoeSilhouette } from '@/components/ui/ShoeLogo';
import { ArrowRight, Clock, Plus, Sparkles, CheckCircle2 } from 'lucide-react';

export default function HomePage() {
  const router = useRouter();
  const { user, profile, consultations, refreshConsultations } = useApp();
  const [startingMode, setStartingMode] = useState<string | null>(null);

  const startDiscovery = async () => {
    setStartingMode('discovery');
    try {
      const res = await fetch('/api/consultations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id || 'u-1',
          mode: 'discovery',
          title: 'Everyday walking shoes'
        })
      });
      const data = await res.json();
      await refreshConsultations();
      router.push(`/consultation/${data.consultation.id}`);
    } catch (e) {
      console.error(e);
    } finally {
      setStartingMode(null);
    }
  };

  const startEvaluation = () => {
    router.push('/evaluate');
  };

  // Calculate profile completion percentage
  let completedFields = 1; // name
  if (profile?.shoeSize) completedFields++;
  if (profile?.budgetTo) completedFields++;
  if (profile?.footWidth) completedFields++;
  if (profile?.archType) completedFields++;
  if (profile?.activities && profile.activities.length > 0) completedFields++;
  const completionPercent = Math.min(100, Math.round((completedFields / 6) * 100));

  return (
    <div className="space-y-8 pb-12">
      {/* Top Greeting */}
      <div>
        <h1 className="text-3xl font-extrabold text-[#111827] tracking-tight">
          Good morning, {user?.fullName ? user.fullName.split(' ')[0] : '[Name]'}
        </h1>
        <p className="text-base text-[#6b7280] mt-1">
          What would you like help with today?
        </p>
      </div>

      {/* Hero Action Cards (Web design Page 3) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Card 1: Find shoes for me */}
        <div className="bg-white rounded-3xl p-8 border border-[#e8e4dc] shadow-2xs hover:shadow-sm transition-all flex flex-col justify-between">
          <div>
            <div className="w-full h-32 rounded-2xl bg-[#e6f4f1] flex items-center justify-center mb-6">
              <ShoeSilhouette color="#0d473f" className="w-16 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-[#111827] mb-2.5">
              Find shoes for me
            </h2>
            <p className="text-[#4b5563] text-sm leading-relaxed mb-6">
              Tell me your needs and budget. I suggest shoe types or models and explain why they fit.
            </p>
          </div>
          <button
            type="button"
            onClick={startDiscovery}
            disabled={startingMode !== null}
            className="w-full sm:w-auto self-start px-6 py-3 rounded-xl text-white font-semibold text-sm transition-all hover:opacity-95 cursor-pointer shadow-xs"
            style={{ backgroundColor: '#0d473f' }}
          >
            {startingMode === 'discovery' ? 'Starting...' : 'Start discovery'}
          </button>
        </div>

        {/* Card 2: Check a specific shoe */}
        <div className="bg-white rounded-3xl p-8 border border-[#e8e4dc] shadow-2xs hover:shadow-sm transition-all flex flex-col justify-between">
          <div>
            <div className="w-full h-32 rounded-2xl bg-[#fef0ea] flex items-center justify-center mb-6">
              <ShoeSilhouette color="#bc3e16" className="w-16 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-[#111827] mb-2.5">
              Check a specific shoe
            </h2>
            <p className="text-[#4b5563] text-sm leading-relaxed mb-6">
              Upload photos, labels and the price. Get a quality, value and authenticity check with evidence.
            </p>
          </div>
          <button
            type="button"
            onClick={startEvaluation}
            className="w-full sm:w-auto self-start px-6 py-3 rounded-xl text-white font-semibold text-sm transition-all hover:opacity-95 cursor-pointer shadow-xs"
            style={{ backgroundColor: '#bc3e16' }}
          >
            Start evaluation
          </button>
        </div>
      </div>

      {/* Bottom Grid: Recent Consultations & Complete Your Fit */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Consultations (2 cols) */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 sm:p-8 border border-[#e8e4dc] shadow-2xs">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-[#111827]">Recent consultations</h3>
            <Link href="/history" className="text-xs font-semibold text-[#0d473f] hover:underline">
              View all
            </Link>
          </div>

          <div className="divide-y divide-[#f3efe6]">
            {consultations.length === 0 ? (
              <p className="text-sm text-[#9ca3af] py-4">No consultations yet. Start one above!</p>
            ) : (
              consultations.slice(0, 4).map((c) => (
                <Link
                  key={c.id}
                  href={c.mode === 'evaluation' ? `/evaluation/${c.id}` : `/consultation/${c.id}`}
                  className="flex items-center justify-between py-4 group hover:bg-[#faf8f4] -mx-2 px-2 rounded-xl transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-md shrink-0 ${
                        c.mode === 'discovery'
                          ? 'bg-[#e6f4f1] text-[#0d473f]'
                          : 'bg-[#fef0ea] text-[#bc3e16]'
                      }`}
                    >
                      {c.mode === 'discovery' ? 'Discovery' : 'Evaluation'}
                    </span>
                    <span className="text-sm font-semibold text-[#111827] group-hover:text-[#0d473f] truncate transition-colors">
                      {c.title}
                    </span>
                  </div>
                  <span className="text-xs text-[#9ca3af] shrink-0 ml-4">
                    {c.previewNote || new Date(c.createdAt).toLocaleDateString()}
                  </span>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Complete Your Fit (1 col) */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e8e4dc] shadow-2xs flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-[#111827] mb-4">Complete your fit</h3>
            
            {/* Progress Bar */}
            <div className="w-full bg-[#f0ece3] rounded-full h-2 mb-4 overflow-hidden">
              <div
                className="bg-[#0d473f] h-2 rounded-full transition-all duration-500"
                style={{ width: `${completionPercent}%` }}
              />
            </div>

            <p className="text-xs text-[#4b5563] leading-relaxed mb-6">
              {profile?.archType
                ? 'Your fit profile is complete! Recommendations are tailored.'
                : 'Add your arch type for better recommendations.'}
            </p>
          </div>

          <Link
            href="/account"
            className="text-sm font-bold text-[#0d473f] hover:underline flex items-center gap-1 group"
          >
            <span>Update profile</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>

      {/* Advisory Disclaimer */}
      <div className="pt-4 text-xs text-[#9ca3af] text-center sm:text-left">
        Advisory only. Results are not a guarantee of authenticity or suitability.
      </div>
    </div>
  );
}
