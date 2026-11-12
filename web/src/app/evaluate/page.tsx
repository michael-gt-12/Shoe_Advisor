'use client';

import React, { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { ShoeAngle, UploadedPhoto } from '@/lib/types';
import { Upload, Plus, X, AlertCircle, CheckCircle2, Loader2, Image as ImageIcon, Sparkles } from 'lucide-react';
import { ShoeSilhouette } from '@/components/ui/ShoeLogo';

export default function EvaluateInputPage() {
  const router = useRouter();
  const { user, refreshConsultations } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeAngleForUpload, setActiveAngleForUpload] = useState<ShoeAngle | null>(null);

  const [brand, setBrand] = useState('Gucci / Loafer Style');
  const [model, setModel] = useState('Leather Loafer Classic');
  const [priceEtb, setPriceEtb] = useState('4200');
  const [whereBought, setWhereBought] = useState('Bole Boutique shop');
  const [notes, setNotes] = useState('Seller claims authentic Italian imported deadstock');

  // Pre-seed sample photos matching Page 5 design, but allow replacing with real uploads
  const [photos, setPhotos] = useState<UploadedPhoto[]>([
    {
      id: 'p-1',
      angle: 'side',
      url: 'https://images.unsplash.com/photo-1533867617858-e7b97e060509?w=600&auto=format&fit=crop&q=80',
      name: 'loafer_side.jpg',
      sizeBytes: 1840000,
      status: 'uploaded',
      progressPercent: 100
    },
    {
      id: 'p-2',
      angle: 'sole',
      url: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=600&auto=format&fit=crop&q=80',
      name: 'loafer_sole.jpg',
      sizeBytes: 2100000,
      status: 'uploaded',
      progressPercent: 100
    },
    {
      id: 'p-3',
      angle: 'label',
      url: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600&auto=format&fit=crop&q=80',
      name: 'loafer_label.jpg',
      sizeBytes: 1540000,
      status: 'uploaded',
      progressPercent: 100
    }
  ]);

  const [loading, setLoading] = useState(false);
  const [uploadingAngle, setUploadingAngle] = useState<ShoeAngle | null>(null);
  const [error, setError] = useState('');
  const [uploadNotice, setUploadNotice] = useState('');

  const angles: { key: ShoeAngle; label: string }[] = [
    { key: 'side', label: 'Side view' },
    { key: 'sole', label: 'Sole' },
    { key: 'label', label: 'Label / tag' },
    { key: 'heel', label: 'Heel' },
    { key: 'top', label: 'Top' },
    { key: 'box', label: 'Box' },
  ];

  const triggerFileUpload = (angle: ShoeAngle) => {
    setActiveAngleForUpload(angle);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeAngleForUpload) return;

    const angle = activeAngleForUpload;
    const tempUrl = URL.createObjectURL(file);

    // Add temporary loading card
    const tempPhoto: UploadedPhoto = {
      id: `p-${Date.now()}`,
      angle,
      url: tempUrl,
      name: file.name,
      sizeBytes: file.size,
      status: 'uploading',
      progressPercent: 50,
    };

    setPhotos(prev => {
      const idx = prev.findIndex(p => p.angle === angle);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = tempPhoto;
        return copy;
      }
      return [...prev, tempPhoto];
    });

    setUploadingAngle(angle);
    setError('');

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('angle', angle);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Upload failed');
      }

      if (data.notice) {
        setUploadNotice(data.notice);
      }

      setPhotos(prev => {
        return prev.map(p => {
          if (p.angle === angle) {
            return {
              ...p,
              url: data.url,
              status: 'uploaded',
              progressPercent: 100,
              sizeBytes: data.sizeBytes || file.size,
            };
          }
          return p;
        });
      });
    } catch (err: any) {
      console.error('Photo upload error:', err);
      setError(`Failed to upload ${angle} photo: ${err.message}`);
      setPhotos(prev => prev.filter(p => p.angle !== angle));
    } finally {
      setUploadingAngle(null);
      setActiveAngleForUpload(null);
    }
  };

  const handleRemovePhoto = (angle: ShoeAngle) => {
    setPhotos(photos.filter(p => p.angle !== angle));
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!brand.trim() || !model.trim()) {
      setError('Please provide shoe brand and model.');
      return;
    }

    if (!priceEtb || Number(priceEtb) <= 0) {
      setError('Please provide a valid price in ETB.');
      return;
    }

    if (photos.length === 0) {
      setError('Please upload at least one photo of the shoe.');
      return;
    }

    setLoading(true);
    try {
      // 1. Create evaluation consultation
      const consRes = await fetch('/api/consultations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id || 'u-1',
          mode: 'evaluation',
          title: `${brand} ${model}, ${Number(priceEtb).toLocaleString()} ETB`
        })
      });

      const consData = await consRes.json();
      const consultationId = consData.consultation.id;

      // 2. Run evaluation
      const evalRes = await fetch(`/api/consultations/${consultationId}/evaluate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brand,
          model,
          priceEtb: Number(priceEtb),
          whereBought,
          notes,
          photos
        })
      });

      if (!evalRes.ok) {
        throw new Error('Analysis failed');
      }

      await refreshConsultations();
      router.push(`/evaluation/${consultationId}`);
    } catch (err: any) {
      setError(err.message || 'Analysis failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const uploadedCount = photos.filter(p => p.status === 'uploaded').length;

  return (
    <div className="space-y-6 pb-12">
      {/* Hidden file input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/jpeg,image/png,image/webp,image/jpg"
        className="hidden"
      />

      {/* Header (Web design Page 5) */}
      <div>
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-extrabold text-[#111827] tracking-tight">
            Evaluate a shoe
          </h1>
          <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-[#fef0ea] text-[#bc3e16]">
            Evaluation
          </span>
        </div>
        <p className="text-sm text-[#6b7280] mt-1">
          Add photos and details. I only judge what I can see.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-[#fef2f2] border border-[#fecaca] text-[#b91c1c] text-sm flex items-center gap-2">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {uploadNotice && (
        <div className="p-3.5 rounded-xl bg-[#f0fdf4] border border-[#bbf7d0] text-[#166534] text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-[#16a34a]" />
          <span>{uploadNotice}</span>
        </div>
      )}

      {/* 2-Column Layout: Photos & Details Form */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Card: Photos */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e8e4dc] shadow-2xs space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-[#111827]">Photos</h2>
            <span className="text-xs text-[#6b7280]">
              Cloudinary Storage Ready
            </span>
          </div>

          {/* Upload banner */}
          <div
            onClick={() => {
              // Pick the next unuploaded angle
              const nextUnuploaded = angles.find(a => !photos.some(p => p.angle === a.key));
              triggerFileUpload(nextUnuploaded ? nextUnuploaded.key : 'side');
            }}
            className="border-2 border-dashed border-[#b8d4cf] hover:border-[#0d473f] bg-[#f7fbf9] rounded-2xl p-6 text-center cursor-pointer transition-colors group"
          >
            <Upload className="w-6 h-6 text-[#0d473f] mx-auto mb-2 group-hover:scale-110 transition-transform" />
            <p className="text-sm font-bold text-[#111827]">
              Click to choose shoe photos from your device
            </p>
            <p className="text-xs text-[#6b7280] mt-1">
              JPG or PNG. Up to 6 angles. Securely stored via Cloudinary.
            </p>
          </div>

          {/* 6 Angles Grid (Page 5 design) */}
          <div className="grid grid-cols-3 gap-3">
            {angles.map((ang) => {
              const photo = photos.find(p => p.angle === ang.key);
              const isUploadingThis = uploadingAngle === ang.key;

              if (photo) {
                return (
                  <div
                    key={ang.key}
                    className="relative group rounded-2xl border border-[#e8e4dc] overflow-hidden aspect-square bg-[#f9fafb] flex flex-col items-center justify-center p-2 text-center shadow-2xs"
                  >
                    <img
                      src={photo.url}
                      alt={ang.label}
                      className="absolute inset-0 w-full h-full object-cover"
                    />

                    {isUploadingThis && (
                      <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center text-white text-xs gap-1 z-10">
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>Uploading...</span>
                      </div>
                    )}

                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 z-20">
                      <button
                        type="button"
                        onClick={() => triggerFileUpload(ang.key)}
                        className="p-1.5 rounded-full bg-white text-[#111827] hover:bg-gray-100 text-[10px] font-semibold"
                        title="Replace photo"
                      >
                        Change
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemovePhoto(ang.key)}
                        className="p-1.5 rounded-full bg-red-600 text-white hover:bg-red-700"
                        title="Remove"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="absolute bottom-1.5 inset-x-1.5 py-1 px-1.5 bg-black/60 rounded-md backdrop-blur-2xs text-white text-[10px] font-medium truncate z-10">
                      {ang.label} · {photo.status === 'uploading' ? 'Uploading' : 'Uploaded'}
                    </div>
                  </div>
                );
              }

              return (
                <button
                  key={ang.key}
                  type="button"
                  onClick={() => triggerFileUpload(ang.key)}
                  className="rounded-2xl border-2 border-dashed border-[#d1d5db] hover:border-[#0d473f] aspect-square flex flex-col items-center justify-center p-2 text-center cursor-pointer transition-colors bg-white hover:bg-[#fafaf8] group"
                >
                  <Plus className="w-5 h-5 text-[#9ca3af] group-hover:text-[#0d473f] mb-1 transition-colors" />
                  <span className="text-xs font-semibold text-[#4b5563] group-hover:text-[#0d473f]">{ang.label}</span>
                  <span className="text-[10px] text-[#9ca3af] mt-0.5">Upload photo</span>
                </button>
              );
            })}
          </div>

          {/* Status Note Banner */}
          <div className="p-4 rounded-xl bg-[#fef9c3] border border-[#fef08a] text-[#854d0e] text-xs font-medium leading-relaxed">
            {uploadedCount} of 6 angles added. More angles make the authenticity and build quality analysis more reliable.
          </div>
        </div>

        {/* Right Card: Shoe details */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e8e4dc] shadow-2xs">
          <h2 className="text-xl font-bold text-[#111827] mb-6">Shoe details</h2>

          <form onSubmit={handleAnalyze} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                Brand *
              </label>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="e.g. Nike, Adidas, Anbessa, Gucci"
                className="w-full px-4 py-3 rounded-xl border border-[#d1d5db] text-sm text-[#111827] focus:outline-hidden focus:border-[#0d473f]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                Model name or style *
              </label>
              <input
                type="text"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder="e.g. Air Zoom Pegasus 40, Classic Oxford"
                className="w-full px-4 py-3 rounded-xl border border-[#d1d5db] text-sm text-[#111827] focus:outline-hidden focus:border-[#0d473f]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                Price you paid or saw (ETB) *
              </label>
              <input
                type="number"
                value={priceEtb}
                onChange={(e) => setPriceEtb(e.target.value)}
                placeholder="e.g. 4200"
                className="w-full px-4 py-3 rounded-xl border border-[#d1d5db] text-sm text-[#111827] focus:outline-hidden focus:border-[#0d473f]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                Where bought or seen (optional)
              </label>
              <input
                type="text"
                value={whereBought}
                onChange={(e) => setWhereBought(e.target.value)}
                placeholder="e.g. Bole boutique, Mercato stall, online seller"
                className="w-full px-4 py-3 rounded-xl border border-[#d1d5db] text-sm text-[#111827] focus:outline-hidden focus:border-[#0d473f]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                Notes, context, or what you're worried about (optional)
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. seller claimed deadstock, stitching looks rough"
                className="w-full px-4 py-3 rounded-xl border border-[#d1d5db] text-sm text-[#111827] focus:outline-hidden focus:border-[#0d473f]"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-6 rounded-xl text-white font-semibold text-sm shadow-sm transition-all hover:opacity-95 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                style={{ backgroundColor: '#bc3e16' }}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Analyzing shoe with AI...</span>
                  </>
                ) : (
                  <span>Analyze shoe</span>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
