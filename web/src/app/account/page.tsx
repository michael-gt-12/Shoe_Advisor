'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { FootWidth } from '@/lib/types';
import { AlertCircle, CheckCircle2, ShieldAlert, Loader2, LogOut, Upload, X, Image as ImageIcon, Sparkles } from 'lucide-react';

export default function AccountPage() {
  const { user, profile, refreshUserData, refreshConsultations, refreshFavorites, logout } = useApp();
  const shoeImageInputRef = useRef<HTMLInputElement>(null);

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

  // Sync state once user/profile hydrates or updates
  useEffect(() => {
    if (user?.fullName) {
      setFullName(user.fullName);
    }
  }, [user]);

  useEffect(() => {
    if (profile?.shoeSize) {
      setShoeSize(profile.shoeSize);
    }
    if (profile?.budgetFrom && profile?.budgetTo) {
      setBudgetString(`${profile.budgetFrom.toLocaleString()} to ${profile.budgetTo.toLocaleString()}`);
    }
    if (profile?.footWidth) {
      setFootWidth(profile.footWidth);
    }
  }, [profile]);

  // Model Submission State
  const [subBrand, setSubBrand] = useState('');
  const [subModel, setSubModel] = useState('');
  const [subCategory, setSubCategory] = useState('Casual Sneakers');
  const [subPrice, setSubPrice] = useState('3500');
  const [subDescription, setSubDescription] = useState('');
  const [subActivities, setSubActivities] = useState<string[]>(['Daily wear']);
  const [subImageUrl, setSubImageUrl] = useState<string>('');
  const [subCloudinaryPublicId, setSubCloudinaryPublicId] = useState<string>('');
  const [imageUploading, setImageUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState('');
  const [submissionSuccess, setSubmissionSuccess] = useState('');
  const [subStatus, setSubStatus] = useState<string>('Last: Pending review');

  // Full Data Wipe State
  const [showWipeModal, setShowWipeModal] = useState(false);
  const [wiping, setWiping] = useState(false);
  const [wipeSuccess, setWipeSuccess] = useState(false);

  const availableActivities = ['Daily wear', 'Walking', 'Running', 'Work', 'Formal', 'Hiking', 'Football / Turf'];

  const toggleActivity = (act: string) => {
    if (subActivities.includes(act)) {
      if (subActivities.length > 1) {
        setSubActivities(subActivities.filter(a => a !== act));
      }
    } else {
      setSubActivities([...subActivities, act]);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileSuccess(false);

    try {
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

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImageUploading(true);
    setSubmissionError('');

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('angle', 'submission');

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to upload shoe image');
      }

      setSubImageUrl(data.url);
      if (data.publicId) {
        setSubCloudinaryPublicId(data.publicId);
      }
    } catch (err: any) {
      console.error('Image upload error:', err);
      setSubmissionError(err.message || 'Image upload failed. Please try again.');
    } finally {
      setImageUploading(false);
    }
  };

  const handleSubmitModel = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmissionError('');
    setSubmissionSuccess('');

    // Strict validation: Image is required ("no image, no submission")
    if (!subImageUrl || !subImageUrl.trim()) {
      setSubmissionError('A photograph of the shoe is strictly required so admins can verify and index it.');
      return;
    }

    if (!subBrand.trim() || !subModel.trim()) {
      setSubmissionError('Please specify the shoe brand and model name.');
      return;
    }

    if (!subDescription.trim()) {
      setSubmissionError('Please provide a short description of the shoe materials or build quality.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id || 'u-1',
          brand: subBrand.trim(),
          model: subModel.trim(),
          category: subCategory,
          referencePriceEtb: Number(subPrice) || 3000,
          description: subDescription.trim(),
          typicalActivities: subActivities,
          imageUrl: subImageUrl.trim(),
          cloudinaryPublicId: subCloudinaryPublicId || undefined
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit model');
      }

      setSubBrand('');
      setSubModel('');
      setSubDescription('');
      setSubImageUrl('');
      setSubCloudinaryPublicId('');
      setSubStatus('Last: Pending review');
      setSubmissionSuccess('Shoe model submitted successfully! An admin will review the photo and details. Once approved, it will be added to the AI knowledge base.');
    } catch (e: any) {
      console.error(e);
      setSubmissionError(e.message || 'Submission failed. Please try again.');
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
      {/* Hidden image input for shoe model submission */}
      <input
        type="file"
        ref={shoeImageInputRef}
        onChange={handleImageFileChange}
        accept="image/jpeg,image/png,image/webp,image/jpg"
        className="hidden"
      />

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
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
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
                  value={budgetString}
                  onChange={(e) => setBudgetString(e.target.value)}
                  placeholder="e.g. 1,500 to 4,000"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#d1d5db] focus:border-[#0d473f] focus:ring-2 focus:ring-[#0d473f]/20 outline-hidden text-sm font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                Foot width
              </label>
              <div className="flex gap-2">
                {(['narrow', 'regular', 'wide'] as FootWidth[]).map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setFootWidth(w)}
                    className={`flex-1 py-2 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                      footWidth === w
                        ? 'bg-[#0d473f] text-white border-[#0d473f] shadow-2xs'
                        : 'bg-white border-[#d1d5db] text-[#374151] hover:bg-[#f9fafb]'
                    }`}
                  >
                    {w.charAt(0).toUpperCase() + w.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2 flex items-center gap-3">
              <button
                type="submit"
                disabled={profileSaving}
                className="px-6 py-2.5 rounded-xl text-white font-semibold text-xs transition-all hover:opacity-95 cursor-pointer shadow-xs flex items-center gap-1.5"
                style={{ backgroundColor: '#0d473f' }}
              >
                {profileSaving ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <span>Save changes</span>
                )}
              </button>

              {profileSuccess && (
                <span className="text-xs font-medium text-[#0d473f] flex items-center gap-1 animate-fade-in">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Profile updated</span>
                </span>
              )}
            </div>
          </form>
        </div>

        {/* Right Column: Model Submission & Data Wipe */}
        <div className="space-y-6">
          {/* Submit a shoe model Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e8e4dc] shadow-2xs space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-[#111827]">Submit a shoe model</h2>
                <p className="text-xs text-[#6b7280] mt-1 leading-relaxed">
                  Missing from my knowledge? Submit the shoe with a photo. An admin reviews it before it is added to the AI knowledge base.
                </p>
              </div>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-[#fef0ea] text-[#bc3e16] shrink-0">
                Photo Required
              </span>
            </div>

            {submissionError && (
              <div className="p-3 rounded-xl bg-[#fef2f2] border border-[#fecaca] text-[#b91c1c] text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{submissionError}</span>
              </div>
            )}

            {submissionSuccess && (
              <div className="p-3.5 rounded-xl bg-[#f0fdf4] border border-[#bbf7d0] text-[#166534] text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-[#16a34a]" />
                <span>{submissionSuccess}</span>
              </div>
            )}

            <form onSubmit={handleSubmitModel} className="space-y-4">
              {/* Photo Upload Area (Required!) */}
              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                  Shoe photograph * <span className="text-[#bc3e16] font-normal">(Required: no image, no submission)</span>
                </label>

                {subImageUrl ? (
                  <div className="relative rounded-2xl border border-[#e8e4dc] overflow-hidden bg-[#f9fafb] p-2 flex items-center gap-4">
                    <div className="w-20 h-20 rounded-xl overflow-hidden bg-gray-100 shrink-0 border border-[#e5e7eb]">
                      <img src={subImageUrl} alt="Shoe preview" className="w-full h-full object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-[#111827] flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#16a34a]" />
                        <span>Photo attached & verified</span>
                      </p>
                      <p className="text-[11px] text-[#6b7280] mt-0.5 truncate">
                        Ready for admin review queue
                      </p>
                      <div className="mt-2 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => shoeImageInputRef.current?.click()}
                          className="text-[11px] font-semibold text-[#0d473f] hover:underline"
                        >
                          Change photo
                        </button>
                        <span className="text-[#d1d5db]">·</span>
                        <button
                          type="button"
                          onClick={() => {
                            setSubImageUrl('');
                            setSubCloudinaryPublicId('');
                          }}
                          className="text-[11px] font-semibold text-[#dc2626] hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={() => shoeImageInputRef.current?.click()}
                    className="border-2 border-dashed border-[#b8d4cf] hover:border-[#0d473f] bg-[#f7fbf9] rounded-2xl p-5 text-center cursor-pointer transition-colors group"
                  >
                    {imageUploading ? (
                      <div className="py-2 flex flex-col items-center gap-1 text-xs text-[#0d473f]">
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>Uploading image to Cloudinary...</span>
                      </div>
                    ) : (
                      <>
                        <Upload className="w-5 h-5 text-[#0d473f] mx-auto mb-1.5 group-hover:scale-110 transition-transform" />
                        <p className="text-xs font-bold text-[#111827]">
                          Click to upload shoe photo
                        </p>
                        <p className="text-[11px] text-[#6b7280] mt-0.5">
                          JPG, PNG or WEBP. Clear view of the shoe.
                        </p>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Brand & Model */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1">
                    Brand *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Nike, Anbessa, Adidas"
                    value={subBrand}
                    onChange={(e) => setSubBrand(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#d1d5db] focus:border-[#0d473f] outline-hidden text-xs font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1">
                    Model name *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Air Force 1, Classic Derby"
                    value={subModel}
                    onChange={(e) => setSubModel(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#d1d5db] focus:border-[#0d473f] outline-hidden text-xs font-medium"
                  />
                </div>
              </div>

              {/* Category & Reference Price */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1">
                    Category *
                  </label>
                  <select
                    value={subCategory}
                    onChange={(e) => setSubCategory(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#d1d5db] focus:border-[#0d473f] outline-hidden text-xs font-medium bg-white"
                  >
                    <option value="Casual Sneakers">Casual Sneakers</option>
                    <option value="Running Shoes">Running Shoes</option>
                    <option value="Walking Shoes">Walking Shoes</option>
                    <option value="Formal / Leather">Formal / Leather</option>
                    <option value="Boots">Boots / Heavy Duty</option>
                    <option value="Sports / Turf">Sports / Turf</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1">
                    Estimated price (ETB) *
                  </label>
                  <input
                    type="number"
                    placeholder="e.g. 4200"
                    value={subPrice}
                    onChange={(e) => setSubPrice(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#d1d5db] focus:border-[#0d473f] outline-hidden text-xs font-medium"
                  />
                </div>
              </div>

              {/* Description & Materials */}
              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1">
                  Description & materials *
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Full-grain calfskin leather upper, stitched rubber cupsole, fits wide feet."
                  value={subDescription}
                  onChange={(e) => setSubDescription(e.target.value)}
                  required
                  className="w-full px-3.5 py-2 rounded-xl border border-[#d1d5db] focus:border-[#0d473f] outline-hidden text-xs font-medium"
                />
              </div>

              {/* Recommended Activities */}
              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                  Best suited activities
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {availableActivities.map((act) => {
                    const active = subActivities.includes(act);
                    return (
                      <button
                        key={act}
                        type="button"
                        onClick={() => toggleActivity(act)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#e6f4f1] text-[#0d473f] border-[#0d473f]'
                            : 'bg-white text-[#4b5563] border-[#d1d5db] hover:bg-[#f9fafb]'
                        }`}
                      >
                        {act}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={submitting || imageUploading || !subImageUrl}
                  className="px-5 py-2.5 rounded-xl text-white font-semibold text-xs transition-all hover:opacity-95 cursor-pointer shadow-xs disabled:opacity-50 flex items-center gap-1.5"
                  style={{ backgroundColor: '#bc3e16' }}
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Submitting to queue...</span>
                    </>
                  ) : (
                    <span>Submit for review</span>
                  )}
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

      {/* Wipe Data Modal */}
      {showWipeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 sm:p-8 shadow-xl border border-[#e8e4dc] space-y-4">
            <div className="w-12 h-12 rounded-xl bg-[#fee2e2] text-[#dc2626] flex items-center justify-center">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#111827]">Delete all consultation data?</h3>
              <p className="text-xs text-[#6b7280] mt-1 leading-relaxed">
                This will permanently delete all your discovery chats, evaluation photo evidence, and saved favorites. This action cannot be undone.
              </p>
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowWipeModal(false)}
                className="px-4 py-2 rounded-xl border border-[#d1d5db] text-xs font-semibold text-[#374151] hover:bg-[#f9fafb] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleWipeAllData}
                disabled={wiping}
                className="px-4 py-2 rounded-xl bg-[#dc2626] text-white text-xs font-semibold hover:bg-[#b91c1c] transition-colors cursor-pointer flex items-center gap-1.5"
              >
                {wiping ? 'Deleting...' : 'Yes, delete everything'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
