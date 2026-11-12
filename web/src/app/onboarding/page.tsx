'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShoeLogo } from '@/components/ui/ShoeLogo';
import { useApp } from '@/context/AppContext';
import { Check } from 'lucide-react';
import { FootWidth, ArchType } from '@/lib/types';

export default function OnboardingPage() {
  const router = useRouter();
  const { user, profile, refreshUserData } = useApp();

  const [shoeSize, setShoeSize] = useState(profile?.shoeSize || '42');
  const [budgetFrom, setBudgetFrom] = useState<string>(profile?.budgetFrom ? String(profile.budgetFrom) : '1500');
  const [budgetTo, setBudgetTo] = useState<string>(profile?.budgetTo ? String(profile.budgetTo) : '4000');
  const [footWidth, setFootWidth] = useState<FootWidth>(profile?.footWidth || 'regular');
  const [archType, setArchType] = useState<ArchType | undefined>(profile?.archType || undefined);
  const [activities, setActivities] = useState<string[]>(profile?.activities || ['Walking', 'Casual']);
  const [loading, setLoading] = useState(false);

  const toggleActivity = (activity: string) => {
    if (activities.includes(activity)) {
      setActivities(activities.filter(a => a !== activity));
    } else {
      setActivities([...activities, activity]);
    }
  };

  const handleSaveAndStart = async () => {
    setLoading(true);
    try {
      await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id || 'u-1',
          shoeSize,
          budgetFrom: budgetFrom ? Number(budgetFrom) : undefined,
          budgetTo: budgetTo ? Number(budgetTo) : undefined,
          footWidth,
          archType,
          activities
        })
      });
      await refreshUserData();
      router.push('/');
    } catch (e) {
      console.error(e);
      router.push('/');
    } finally {
      setLoading(false);
    }
  };

  const handleSkip = () => {
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-[#fbf9f5] flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8">
      {/* Top Logo */}
      <div className="flex items-center gap-3 mb-8">
        <ShoeLogo className="w-9 h-9" />
        <span className="font-bold text-xl text-[#111827] tracking-tight">Smart Shoe Advisor</span>
      </div>

      {/* Stepper (Web design Page 2) */}
      <div className="flex items-center gap-6 sm:gap-10 mb-8 select-none">
        {/* Step 1 Account */}
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-[#0d473f] text-white flex items-center justify-center text-xs font-bold">
            <Check className="w-3.5 h-3.5 stroke-[3]" />
          </div>
          <span className="text-sm font-semibold text-[#111827]">Account</span>
        </div>

        {/* Step 2 Verify email */}
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-[#0d473f] text-white flex items-center justify-center text-xs font-bold">
            <Check className="w-3.5 h-3.5 stroke-[3]" />
          </div>
          <span className="text-sm font-semibold text-[#111827]">Verify email</span>
        </div>

        {/* Step 3 Your fit */}
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-[#0d473f] text-white flex items-center justify-center text-xs font-bold">
            3
          </div>
          <span className="text-sm font-semibold text-[#111827]">Your fit</span>
        </div>
      </div>

      {/* Main Container */}
      <div className="w-full max-w-2xl bg-white rounded-3xl p-6 sm:p-10 border border-[#e8e4dc] shadow-sm">
        {/* Verification Success Pill */}
        <div className="mb-6 px-4 py-3 rounded-xl bg-[#e6f4f1] text-[#0d473f] font-medium text-sm flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#0d473f]" />
          <span>Email verified. Welcome aboard!</span>
        </div>

        {/* Heading */}
        <h1 className="text-3xl font-extrabold text-[#111827] mb-2 tracking-tight">
          Help me fit you better
        </h1>
        <p className="text-sm text-[#6b7280] mb-8">
          Everything here is optional. Add it now or whenever it comes up in a consultation.
        </p>

        {/* Inputs Grid: Size, Budget From, Budget To */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div>
            <label className="block text-xs font-semibold text-[#374151] mb-2">
              Shoe size
            </label>
            <input
              type="text"
              placeholder="e.g. 42"
              value={shoeSize}
              onChange={(e) => setShoeSize(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-[#d1d5db] focus:border-[#0d473f] focus:ring-2 focus:ring-[#0d473f]/20 outline-hidden text-sm font-medium"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#374151] mb-2">
              Budget from (ETB)
            </label>
            <input
              type="number"
              placeholder="1,500"
              value={budgetFrom}
              onChange={(e) => setBudgetFrom(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-[#d1d5db] focus:border-[#0d473f] focus:ring-2 focus:ring-[#0d473f]/20 outline-hidden text-sm font-medium"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#374151] mb-2">
              Budget to (ETB)
            </label>
            <input
              type="number"
              placeholder="4,000"
              value={budgetTo}
              onChange={(e) => setBudgetTo(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-[#d1d5db] focus:border-[#0d473f] focus:ring-2 focus:ring-[#0d473f]/20 outline-hidden text-sm font-medium"
            />
          </div>
        </div>

        {/* Foot Width */}
        <div className="mb-8">
          <label className="block text-xs font-semibold text-[#374151] mb-2.5">
            Foot width
          </label>
          <div className="flex flex-wrap gap-2.5">
            {(['narrow', 'regular', 'wide'] as FootWidth[]).map((w) => {
              const isSelected = footWidth === w;
              return (
                <button
                  key={w}
                  type="button"
                  onClick={() => setFootWidth(w)}
                  className={`px-5 py-2 rounded-full text-sm font-medium capitalize transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#0d473f] text-white shadow-xs'
                      : 'bg-white border border-[#d1d5db] text-[#374151] hover:bg-[#f9fafb]'
                  }`}
                >
                  {w}
                </button>
              );
            })}
          </div>
        </div>

        {/* Arch Type */}
        <div className="mb-8">
          <label className="block text-xs font-semibold text-[#374151] mb-2.5">
            Arch type
          </label>
          <div className="flex flex-wrap gap-2.5">
            {(['low', 'medium', 'high'] as ArchType[]).map((a) => {
              const isSelected = archType === a;
              return (
                <button
                  key={a}
                  type="button"
                  onClick={() => setArchType(isSelected ? undefined : a)}
                  className={`px-5 py-2 rounded-full text-sm font-medium capitalize transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#0d473f] text-white shadow-xs'
                      : 'bg-white border border-[#d1d5db] text-[#374151] hover:bg-[#f9fafb]'
                  }`}
                >
                  {a}
                </button>
              );
            })}
          </div>
        </div>

        {/* Activities */}
        <div className="mb-10">
          <label className="block text-xs font-semibold text-[#374151] mb-2.5">
            What will you mostly do in them?
          </label>
          <div className="flex flex-wrap gap-2.5">
            {['Walking', 'Running', 'Work', 'Football', 'Casual'].map((act) => {
              const isSelected = activities.includes(act);
              return (
                <button
                  key={act}
                  type="button"
                  onClick={() => toggleActivity(act)}
                  className={`px-5 py-2 rounded-full text-sm font-medium transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#0d473f] text-white shadow-xs'
                      : 'bg-white border border-[#d1d5db] text-[#374151] hover:bg-[#f9fafb]'
                  }`}
                >
                  {act}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-[#f0ece3]">
          <button
            type="button"
            onClick={handleSkip}
            className="px-6 py-2.5 rounded-xl border border-[#d1d5db] text-sm font-medium text-[#374151] hover:bg-[#f9fafb] cursor-pointer transition-colors"
          >
            Skip for now
          </button>
          <button
            type="button"
            onClick={handleSaveAndStart}
            disabled={loading}
            className="px-6 py-2.5 rounded-xl text-white text-sm font-semibold transition-all hover:opacity-95 cursor-pointer shadow-sm"
            style={{ backgroundColor: '#0d473f' }}
          >
            {loading ? 'Saving...' : 'Save and start'}
          </button>
        </div>
      </div>
    </div>
  );
}

