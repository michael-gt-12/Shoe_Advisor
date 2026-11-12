'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { Consultation, FavoriteItem } from '@/lib/types';
import { Search, X, Heart, Trash2, ExternalLink, ArrowRight } from 'lucide-react';
import { ShoeSilhouette } from '@/components/ui/ShoeLogo';

function HistoryContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTab = searchParams.get('tab') === 'favorites' ? 'favorites' : 'consultations';

  const { consultations, favorites, user, refreshConsultations, refreshFavorites } = useApp();

  const [activeTab, setActiveTab] = useState<'consultations' | 'favorites'>(initialTab);
  const [searchQuery, setSearchQuery] = useState('');
  const [consultationToDelete, setConsultationToDelete] = useState<Consultation | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (searchParams.get('tab') === 'favorites') {
      setActiveTab('favorites');
    }
  }, [searchParams]);

  const filteredConsultations = consultations.filter((c) =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredFavorites = favorites.filter((f) =>
    f.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const confirmDelete = async () => {
    if (!consultationToDelete) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/consultations/${consultationToDelete.id}?userId=${user?.id || 'u-1'}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        await refreshConsultations();
        await refreshFavorites();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setDeleting(false);
      setConsultationToDelete(null);
    }
  };

  const handleRemoveFavorite = async (favId: string) => {
    try {
      await fetch(`/api/favorites?id=${favId}&userId=${user?.id || 'u-1'}`, {
        method: 'DELETE'
      });
      await refreshFavorites();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Header (Web design Page 7) */}
      <div>
        <h1 className="text-3xl font-extrabold text-[#111827] tracking-tight">
          History
        </h1>
        <p className="text-sm text-[#6b7280] mt-1">
          Pick up where you left off.
        </p>
      </div>

      {/* Main 2-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Consultations / Search (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Tabs */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveTab('consultations')}
              className={`px-5 py-2 rounded-full text-sm font-semibold transition-all cursor-pointer ${
                activeTab === 'consultations'
                  ? 'bg-[#0d473f] text-white shadow-xs'
                  : 'bg-white border border-[#d1d5db] text-[#4b5563] hover:bg-[#fafaf8]'
              }`}
            >
              Consultations
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('favorites')}
              className={`px-5 py-2 rounded-full text-sm font-semibold transition-all cursor-pointer ${
                activeTab === 'favorites'
                  ? 'bg-[#0d473f] text-white shadow-xs'
                  : 'bg-white border border-[#d1d5db] text-[#4b5563] hover:bg-[#fafaf8]'
              }`}
            >
              Favorites ({favorites.length})
            </button>
          </div>

          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-[#9ca3af] absolute left-4 top-3.5" />
            <input
              type="text"
              placeholder="Search consultations"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-white rounded-2xl border border-[#e8e4dc] text-sm text-[#111827] focus:border-[#0d473f] focus:ring-2 focus:ring-[#0d473f]/20 outline-hidden placeholder:text-[#9ca3af] shadow-2xs"
            />
          </div>

          {/* Consultations List */}
          {activeTab === 'consultations' && (
            <div className="bg-white rounded-3xl p-4 sm:p-6 border border-[#e8e4dc] shadow-2xs divide-y divide-[#f3efe6]">
              {filteredConsultations.length === 0 ? (
                <div className="py-12 text-center text-sm text-[#9ca3af]">
                  No consultations found.
                </div>
              ) : (
                filteredConsultations.map((c) => (
                  <div
                    key={c.id}
                    className="py-4 px-3 flex items-center justify-between gap-4 group hover:bg-[#faf8f4] rounded-2xl transition-colors"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`text-xs font-semibold px-2.5 py-1 rounded-md shrink-0 ${
                          c.mode === 'discovery'
                            ? 'bg-[#e6f4f1] text-[#0d473f]'
                            : 'bg-[#fef0ea] text-[#bc3e16]'
                        }`}
                      >
                        {c.mode === 'discovery' ? 'Discovery' : 'Evaluation'}
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-[#111827] truncate">
                          {c.title}
                        </h3>
                        <p className="text-xs text-[#9ca3af] mt-0.5">
                          {c.previewNote || new Date(c.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    {/* Actions: Open & Delete */}
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          router.push(c.mode === 'evaluation' ? `/evaluation/${c.id}` : `/consultation/${c.id}`)
                        }
                        className="px-3.5 py-1.5 rounded-xl border border-[#d1d5db] text-xs font-semibold text-[#374151] hover:bg-white hover:border-[#0d473f] hover:text-[#0d473f] transition-all cursor-pointer"
                      >
                        Open
                      </button>
                      <button
                        type="button"
                        onClick={() => setConsultationToDelete(c)}
                        title="Delete consultation"
                        className="p-1.5 text-[#9ca3af] hover:text-[#dc2626] rounded-lg hover:bg-[#fee2e2]/40 transition-colors cursor-pointer"
                      >
                        <X className="w-4 h-4 stroke-[2.5]" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Favorites List on Tab */}
          {activeTab === 'favorites' && (
            <div className="bg-white rounded-3xl p-6 border border-[#e8e4dc] shadow-2xs divide-y divide-[#f3efe6]">
              {filteredFavorites.length === 0 ? (
                <div className="py-12 text-center text-sm text-[#9ca3af]">
                  No saved favorites yet.
                </div>
              ) : (
                filteredFavorites.map((fav) => (
                  <div key={fav.id} className="py-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-[#e6f4f1] flex items-center justify-center shrink-0">
                        <ShoeSilhouette color="#0d473f" className="w-10 h-5" />
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-[#111827]">{fav.title}</h4>
                        <p className="text-xs font-semibold text-[#4b5563] mt-1">{fav.priceRange}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveFavorite(fav.id)}
                      className="px-3.5 py-1.5 rounded-xl border border-[#d1d5db] text-xs font-semibold text-[#374151] hover:bg-[#f9fafb] cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Right Column: Persistent Favorites Card (Web design Page 7) */}
        <div>
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e8e4dc] shadow-2xs space-y-6">
            <h2 className="text-lg font-bold text-[#111827]">Favorites</h2>

            <div className="space-y-4">
              {favorites.length === 0 ? (
                <p className="text-xs text-[#9ca3af]">Save items from consultations to see them here.</p>
              ) : (
                favorites.map((fav) => (
                  <div
                    key={fav.id}
                    className="p-3.5 rounded-2xl bg-[#fbf9f5] border border-[#e8e4dc] flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-xl bg-[#e6f4f1] flex items-center justify-center shrink-0">
                        <ShoeSilhouette color="#0d473f" className="w-8 h-4" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-bold text-xs text-[#111827] truncate">{fav.title}</h4>
                        <p className="text-[11px] font-semibold text-[#6b7280] mt-0.5">{fav.priceRange}</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveFavorite(fav.id)}
                      className="px-2.5 py-1 rounded-lg border border-[#d1d5db] text-[11px] font-semibold text-[#374151] hover:bg-white shrink-0 cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal (Web design Page 7) */}
      {consultationToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-[#e8e4dc] space-y-4">
            <h3 className="text-xl font-bold text-[#111827]">
              Delete this consultation?
            </h3>
            <p className="text-sm text-[#4b5563] leading-relaxed">
              This permanently removes the messages, uploaded photos, evaluation and saved results. I will confirm only after everything is deleted.
            </p>
            <p className="text-xs text-[#9ca3af]">
              Backups may keep copies for up to [30 days].
            </p>
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#f3efe6]">
              <button
                type="button"
                onClick={() => setConsultationToDelete(null)}
                disabled={deleting}
                className="px-5 py-2.5 rounded-xl border border-[#d1d5db] text-sm font-semibold text-[#374151] hover:bg-[#f9fafb] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleting}
                className="px-5 py-2.5 rounded-xl text-white text-sm font-semibold transition-all hover:opacity-95 cursor-pointer shadow-xs"
                style={{ backgroundColor: '#bc3e16' }}
              >
                {deleting ? 'Deleting...' : 'Delete permanently'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function HistoryPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-[#6b7280]">Loading history...</div>}>
      <HistoryContent />
    </Suspense>
  );
}
