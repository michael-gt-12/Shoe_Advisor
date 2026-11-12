'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { FootWidth } from '@/lib/types';
import { AlertCircle, CheckCircle2, ShieldAlert, Loader2, LogOut } from 'lucide-react';

export default function AccountPage() {
  const { user, profile, refreshUserData, refreshConsultations, refreshFavorites, logout } = useApp();

  // Profile Form State
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [shoeSize, setShoeSize] = useState(profile?.shoeSize || '42');
  const [budgetString, setBudgetString] = useState(
    profile?.budgetFrom && profile?.budgetTo
      ? `${profile.budgetFrom.toLocaleString()} to ${profile.budgetTo.toLocaleString()}`
      : '1,500 to 4,000'
  );
  const [footWidth, setFootWidth] = useState<FootWidth>(profile?.footWidth || 'regular');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);

  // Model Submission State
  const [subBrand, setSubBrand] = useState('');
  const [subModel, setSubModel] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [subStatus, setSubStatus] = useState<string>('Last: Pending review');

  // Full Data Wipe State
  const [showWipeModal, setShowWipeModal] = useState(false);
  const [wiping, setWiping] = useState(false);
  const [wipeSuccess, setWipeSuccess] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileSuccess(false);

    try {
      // Parse budget range if entered e.g. "1500 to 4000"
      const numbers = budgetString.match(/\d[\d,]*/g);
      const bFrom = numbers && numbers[0] ? parseInt(numbers[0].replace(/,/g, ''), 10) : 1500;
      const bTo = numbers && numbers[1] ? parseInt(numbers[1].replace(/,/g, ''), 10) : 4000;

      await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id || 'u-1',
          fullName,
          shoeSize,
          budgetFrom: bFrom,
          budgetTo: bTo,
          footWidth
        })
      });

      await refreshUserData();
      setProfileSuccess(true);
      setTimeout(() => setProfileSuccess(false), 3000);
    } catch (e) {
      console.error(e);
    } finally {
      setProfileSaving(false);
    }
  };

  const handleSubmitModel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subBrand.trim() || !subModel.trim()) return;

    setSubmitting(true);
    try {
      const res = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id || 'u-1',
          brand: subBrand.trim(),
          model: subModel.trim()
        })
      });

      if (res.ok) {
        setSubBrand('');
        setSubModel('');
        setSubStatus('Last: Pending review');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSubmitting(false);
    }
  };

  const handleWipeAllData = async () => {
    setWiping(true);
    try {
      const res = await fetch('/api/user/delete-all-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user?.id || 'u-1' })
      });

      if (res.ok) {
        await refreshConsultations();
        await refreshFavorites();
        setWipeSuccess(true);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setWiping(false);
      setShowWipeModal(false);
    }
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Header (Web design Page 8) */}
      <div>
        <h1 className="text-3xl font-extrabold text-[#111827] tracking-tight">
          Account
        </h1>
        <p className="text-sm text-[#6b7280] mt-1">
          Manage your fit, submissions and data.
        </p>
      </div>

      {wipeSuccess && (
        <div className="p-4 rounded-xl bg-[#ecfdf5] border border-[#a7f3d0] text-[#065f46] text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>All your personal consultations, uploaded photos, and saved favorites have been permanently wiped.</span>
        </div>
      )}

      {/* 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column: Profile Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e8e4dc] shadow-2xs space-y-6">
          <h2 className="text-xl font-bold text-[#111827]">Profile</h2>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                Full name
              </label>
              <input
                type="text"
                placeholder="[Name]"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#d1d5db] focus:border-[#0d473f] focus:ring-2 focus:ring-[#0d473f]/20 outline-hidden text-sm font-medium"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                  Shoe size
                </label>
                <input
                  type="text"
                  placeholder="42"
                  value={shoeSize}
                  onChange={(e) => setShoeSize(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#d1d5db] focus:border-[#0d473f] focus:ring-2 focus:ring-[#0d473f]/20 outline-hidden text-sm font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                  Budget (ETB)
                </label>
                <input
                  type="text"
                  placeholder="1,500 to 4,000"
                  value={budgetString}
                  onChange={(e) => setBudgetString(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#d1d5db] focus:border-[#0d473f] focus:ring-2 focus:ring-[#0d473f]/20 outline-hidden text-sm font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#374151] mb-2.5">
                Foot width
              </label>
              <div className="flex gap-2.5">
                {(['narrow', 'regular', 'wide'] as FootWidth[]).map((w) => {
                  const isSelected = footWidth === w;
                  return (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setFootWidth(w)}
                      className={`px-5 py-2 rounded-full text-xs font-semibold capitalize transition-all cursor-pointer ${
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

            <div className="pt-2 flex items-center gap-4">
              <button
                type="submit"
                disabled={profileSaving}
                className="px-6 py-2.5 rounded-xl text-white font-semibold text-sm transition-all hover:opacity-95 cursor-pointer shadow-xs"
                style={{ backgroundColor: '#0d473f' }}
              >
                {profileSaving ? 'Saving...' : 'Save changes'}
              </button>
              {profileSuccess && (
                <span className="text-xs font-semibold text-[#0d473f] flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Changes saved</span>
                </span>
              )}
            </div>
          </form>
        </div>

        {/* Right Column: Model Submissions & Privacy */}
        <div className="space-y-6">
          {/* Submit a shoe model Card (Web design Page 8) */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e8e4dc] shadow-2xs space-y-4">
            <h2 className="text-xl font-bold text-[#111827]">Submit a shoe model</h2>
            <p className="text-xs text-[#6b7280] leading-relaxed">
              Missing from my knowledge? An admin reviews it before it is used.
            </p>

            <form onSubmit={handleSubmitModel} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                    Brand
                  </label>
                  <input
                    type="text"
                    placeholder="Brand"
                    value={subBrand}
                    onChange={(e) => setSubBrand(e.target.value)}
                    required
                    className="w-full px-4 py-2.5 rounded-xl border border-[#d1d5db] focus:border-[#0d473f] focus:ring-2 focus:ring-[#0d473f]/20 outline-hidden text-sm font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                    Model
                  </label>
                  <input
                    type="text"
                    placeholder="Model"
                    value={subModel}
                    onChange={(e) => setSubModel(e.target.value)}
                    required
                    className="w-full px-4 py-2.5 rounded-xl border border-[#d1d5db] focus:border-[#0d473f] focus:ring-2 focus:ring-[#0d473f]/20 outline-hidden text-sm font-medium"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 pt-1">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl text-white font-semibold text-xs transition-all hover:opacity-95 cursor-pointer shadow-xs"
                  style={{ backgroundColor: '#bc3e16' }}
                >
                  {submitting ? 'Submitting...' : 'Submit for review'}
                </button>
                <span className="px-3 py-1 rounded-full text-[11px] font-semibold bg-[#fef3c7] text-[#92400e] border border-[#fde68a]">
                  {subStatus}
                </span>
              </div>
            </form>
          </div>

          {/* Privacy and data Card (Web design Page 8) */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e8e4dc] shadow-2xs space-y-4">
            <h2 className="text-xl font-bold text-[#111827]">Privacy and data</h2>
            <p className="text-xs text-[#6b7280] leading-relaxed">
              Your photos are never used to train AI without your consent.
            </p>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => setShowWipeModal(true)}
                className="px-5 py-2.5 rounded-xl border border-[#fecaca] text-[#dc2626] text-xs font-semibold hover:bg-[#fef2f2] transition-colors cursor-pointer"
              >
                Delete all my consultation data
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Log out button */}
      <div className="pt-4">
        <button
          type="button"
          onClick={logout}
          className="px-6 py-2.5 rounded-xl border border-[#d1d5db] text-sm font-semibold text-[#374151] hover:bg-white hover:text-[#bc3e16] transition-colors cursor-pointer"
        >
          Log out
        </button>
      </div>

      {/* Delete All Data Confirmation Modal */}
      {showWipeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-[#e8e4dc] space-y-4">
            <h3 className="text-xl font-bold text-[#111827]">
              Delete all consultation data?
            </h3>
            <p className="text-sm text-[#4b5563] leading-relaxed">
              This action cannot be undone. It immediately deletes all your consultations, messages, uploaded photographs, and saved favorites.
            </p>
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#f3efe6]">
              <button
                type="button"
                onClick={() => setShowWipeModal(false)}
                disabled={wiping}
                className="px-5 py-2.5 rounded-xl border border-[#d1d5db] text-sm font-semibold text-[#374151] hover:bg-[#f9fafb] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleWipeAllData}
                disabled={wiping}
                className="px-5 py-2.5 rounded-xl text-white text-sm font-semibold transition-all hover:opacity-95 cursor-pointer shadow-xs"
                style={{ backgroundColor: '#bc3e16' }}
              >
                {wiping ? 'Deleting everything...' : 'Delete permanently'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

