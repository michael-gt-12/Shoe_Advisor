'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { ShoeAngle, UploadedPhoto } from '@/lib/types';
import { Upload, Plus, X, AlertCircle, CheckCircle2, Loader2, Image as ImageIcon } from 'lucide-react';
import { ShoeSilhouette } from '@/components/ui/ShoeLogo';

export default function EvaluateInputPage() {
  const router = useRouter();
  const { user, refreshConsultations } = useApp();

  const [brand, setBrand] = useState('Gucci / Loafer Style');
  const [model, setModel] = useState('Leather Loafer Classic');
  const [priceEtb, setPriceEtb] = useState('4200');
  const [whereBought, setWhereBought] = useState('Bole Boutique shop');
  const [notes, setNotes] = useState('Seller claims authentic Italian imported deadstock');

  // Pre-seed 3 angles matching Page 5 design: Side view, Sole, Label/tag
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
  const [error, setError] = useState('');

  const angles: { key: ShoeAngle; label: string }[] = [
    { key: 'side', label: 'Side view' },
    { key: 'sole', label: 'Sole' },
    { key: 'label', label: 'Label / tag' },
    { key: 'heel', label: 'Heel' },
    { key: 'top', label: 'Top' },
    { key: 'box', label: 'Box' },
  ];

  const handleSimulateAddPhoto = (angle: ShoeAngle) => {
    const existingIndex = photos.findIndex(p => p.angle === angle);
    const sampleUrls: Record<ShoeAngle, string> = {
      side: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600&auto=format&fit=crop&q=80',
      sole: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=600&auto=format&fit=crop&q=80',
      label: 'https://images.unsplash.com/photo-1533867617858-e7b97e060509?w=600&auto=format&fit=crop&q=80',
      heel: 'https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=600&auto=format&fit=crop&q=80',
      top: 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=600&auto=format&fit=crop&q=80',
      box: 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=600&auto=format&fit=crop&q=80',
    };

    const newPhoto: UploadedPhoto = {
      id: `p-${Date.now()}`,
      angle,
      url: sampleUrls[angle],
      name: `${angle}_photo.jpg`,
      sizeBytes: 1600000,
      status: 'uploaded',
      progressPercent: 100
    };

    if (existingIndex >= 0) {
      const updated = [...photos];
      updated[existingIndex] = newPhoto;
      setPhotos(updated);
    } else {
      setPhotos([...photos, newPhoto]);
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

      {/* 2-Column Layout: Photos & Details Form */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Card: Photos */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e8e4dc] shadow-2xs space-y-6">
          <h2 className="text-xl font-bold text-[#111827]">Photos</h2>

          {/* Drag & drop banner */}
          <div
            onClick={() => handleSimulateAddPhoto('heel')}
            className="border-2 border-dashed border-[#b8d4cf] hover:border-[#0d473f] bg-[#f7fbf9] rounded-2xl p-6 text-center cursor-pointer transition-colors"
          >
            <Upload className="w-6 h-6 text-[#0d473f] mx-auto mb-2" />
            <p className="text-sm font-bold text-[#111827]">
              Drag photos here or browse
            </p>
            <p className="text-xs text-[#6b7280] mt-1">
              JPG or PNG. Up to 6 photos. Max 10 MB each.
            </p>
          </div>

          {/* 6 Angles Grid (Page 5 design) */}
          <div className="grid grid-cols-3 gap-3">
            {angles.map((ang) => {
              const photo = photos.find(p => p.angle === ang.key);

              if (photo) {
                return (
                  <div
                    key={ang.key}
                    className="relative group rounded-2xl border border-[#e8e4dc] overflow-hidden aspect-square bg-[#f9fafb] flex flex-col items-center justify-center p-2 text-center"
                  >
                    <img
                      src={photo.url}
                      alt={ang.label}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleRemovePhoto(ang.key)}
                        className="p-1 rounded-full bg-red-600 text-white hover:bg-red-700"
                        title="Remove"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="absolute bottom-1.5 inset-x-1.5 py-1 px-1.5 bg-black/60 rounded-md backdrop-blur-2xs text-white text-[10px] font-medium truncate">
                      {ang.label} · Uploaded
                    </div>
                  </div>
                );
              }

              return (
                <button
                  key={ang.key}
                  type="button"
                  onClick={() => handleSimulateAddPhoto(ang.key)}
                  className="rounded-2xl border-2 border-dashed border-[#d1d5db] hover:border-[#0d473f] aspect-square flex flex-col items-center justify-center p-2 text-center cursor-pointer transition-colors bg-white hover:bg-[#fafaf8]"
                >
                  <Plus className="w-5 h-5 text-[#9ca3af] mb-1" />
                  <span className="text-xs font-semibold text-[#4b5563]">{ang.label}</span>
                </button>
              );
            })}
          </div>

          {/* Status Note Banner */}
          <div className="p-4 rounded-xl bg-[#fef9c3] border border-[#fef08a] text-[#854d0e] text-xs font-medium leading-relaxed">
            {uploadedCount} of 6 angles added. More angles make the result more reliable.
          </div>
        </div>

        {/* Right Card: Shoe details */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e8e4dc] shadow-2xs">
          <h2 className="text-xl font-bold text-[#111827] mb-6">Shoe details</h2>

          <form onSubmit={handleAnalyze} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                Brand
              </label>
              <input
                type="text"
                placeholder="e.g. [brand]"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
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
                placeholder="e.g. [model]"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                required
                className="w-full px-4 py-2.5 rounded-xl border border-[#d1d5db] focus:border-[#0d473f] focus:ring-2 focus:ring-[#0d473f]/20 outline-hidden text-sm font-medium"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                  Price (ETB)
                </label>
                <input
                  type="number"
                  placeholder="4,200"
                  value={priceEtb}
                  onChange={(e) => setPriceEtb(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-[#d1d5db] focus:border-[#0d473f] focus:ring-2 focus:ring-[#0d473f]/20 outline-hidden text-sm font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                  Where bought or listed
                </label>
                <input
                  type="text"
                  placeholder="Shop or link"
                  value={whereBought}
                  onChange={(e) => setWhereBought(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#d1d5db] focus:border-[#0d473f] focus:ring-2 focus:ring-[#0d473f]/20 outline-hidden text-sm font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                Anything else?
              </label>
              <textarea
                rows={3}
                placeholder="Condition, seller claims, what worries you"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#d1d5db] focus:border-[#0d473f] focus:ring-2 focus:ring-[#0d473f]/20 outline-hidden text-sm font-medium resize-none"
              />
            </div>

            <div className="pt-2 text-xs text-[#6b7280] leading-relaxed">
              Photos are analysed by AI and stay private. You can delete them any time.
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-6 rounded-xl text-white font-semibold text-sm transition-all hover:opacity-95 cursor-pointer shadow-sm flex items-center justify-center gap-2 mt-4"
              style={{ backgroundColor: '#bc3e16' }}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Analyzing evidence & stitching...</span>
                </>
              ) : (
                <span>Analyze shoe</span>
              )}
            </button>

            <p className="text-center text-xs text-[#9ca3af] mt-2">
              A typical analysis takes 30 to 60 seconds.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

