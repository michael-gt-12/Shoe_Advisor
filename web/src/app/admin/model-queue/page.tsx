'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { ShoeModelSubmission } from '@/lib/types';
import { Check, X, AlertCircle, Clock, CheckCircle2, FileText, Loader2, Image as ImageIcon, Trash2, Filter } from 'lucide-react';
import { ShoeSilhouette } from '@/components/ui/ShoeLogo';

export default function AdminModelQueuePage() {
  const { pendingModelCount, setPendingModelCount, refreshPendingCount } = useApp();
  const [submissions, setSubmissions] = useState<ShoeModelSubmission[]>([]);
  const [filterMode, setFilterMode] = useState<'pending' | 'all'>('pending');
  const [selectedSub, setSelectedSub] = useState<ShoeModelSubmission | null>(null);
  const [adminNote, setAdminNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState('');

  const fetchSubmissions = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/submissions');
      if (res.ok) {
        const data = await res.json();
        const all: ShoeModelSubmission[] = data.submissions || [];
        setSubmissions(all);

        const pending = all.filter(s => s.status === 'pending');
        setPendingModelCount(pending.length);

        // Default selection to first pending submission if available
        if (pending.length > 0) {
          setSelectedSub(pending[0]);
        } else if (all.length > 0 && !selectedSub) {
          setSelectedSub(all[0]);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const pendingList = submissions.filter(s => s.status === 'pending');
  const displayedSubmissions = filterMode === 'pending' ? pendingList : submissions;

  const handleDecision = async (status: 'approved' | 'rejected') => {
    if (!selectedSub) return;
    setActionLoading(true);
    setActionMessage('');

    try {
      const res = await fetch('/api/admin/submissions', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedSub.id,
          status,
          adminNote: adminNote.trim()
        })
      });

      const data = await res.json();
      if (res.ok) {
        setAdminNote('');
        let updatedList: ShoeModelSubmission[] = [];

        if (status === 'approved') {
          setActionMessage(`Approved ${selectedSub.brand} ${selectedSub.model}. Added to AI knowledge base & audit log.`);
          updatedList = submissions.map(s =>
            s.id === selectedSub.id
              ? { ...s, status: 'approved', adminNote, reviewedAt: new Date().toISOString() }
              : s
          );
        } else {
          // If rejected: user requested it be removed from database & Cloudinary
          setActionMessage(`Rejected ${selectedSub.brand} ${selectedSub.model}. Purged from database & Cloudinary storage.`);
          updatedList = submissions.filter(s => s.id !== selectedSub.id);
        }

        setSubmissions(updatedList);

        // Update pending count immediately in shared state
        const remainingPending = updatedList.filter(s => s.status === 'pending');
        setPendingModelCount(remainingPending.length);

        // Select the next pending submission if available
        if (remainingPending.length > 0) {
          setSelectedSub(remainingPending[0]);
        } else {
          const nextInView = updatedList.find(s => s.id !== selectedSub.id);
          setSelectedSub(nextInView || null);
        }

        // Background sync
        refreshPendingCount();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-8 pb-16 text-[#e2e8f0]">
      {/* Header (Web design Page 11) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Model queue
          </h1>
          <p className="text-sm text-[#94a3b8] mt-1">
            Review user-submitted shoe models with verified photos. Approved shoes become knowledge for the AI.
          </p>
        </div>

        {/* Filter Toggle: Pending vs All */}
        <div className="flex items-center gap-1.5 p-1 bg-[#12221f] rounded-2xl border border-[#1c3631] self-start sm:self-auto">
          <button
            type="button"
            onClick={() => {
              setFilterMode('pending');
              if (pendingList.length > 0 && selectedSub?.status !== 'pending') {
                setSelectedSub(pendingList[0]);
              }
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              filterMode === 'pending'
                ? 'bg-[#0d473f] text-white shadow-xs'
                : 'text-[#94a3b8] hover:text-white'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Pending review ({pendingList.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setFilterMode('all')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              filterMode === 'all'
                ? 'bg-[#0d473f] text-white shadow-xs'
                : 'text-[#94a3b8] hover:text-white'
            }`}
          >
            <span>All submissions ({submissions.length})</span>
          </button>
        </div>
      </div>

      {actionMessage && (
        <div className="p-4 rounded-xl bg-[#064e3b] border border-[#047857] text-[#a7f3d0] text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{actionMessage}</span>
        </div>
      )}

      {/* 2-Column Grid (Web design Page 11) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Left Column: Submissions List */}
        <div className="bg-[#12221f] rounded-3xl p-6 sm:p-8 border border-[#1c3631] shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white">
              {filterMode === 'pending'
                ? `Pending review (${pendingList.length})`
                : `All submissions (${submissions.length})`}
            </h2>
            <span className="text-xs text-[#94a3b8]">
              {pendingList.length === 1 ? '1 shoe pending' : `${pendingList.length} shoes pending`}
            </span>
          </div>

          {loading ? (
            <div className="py-12 flex justify-center text-xs text-[#94a3b8] items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Loading model queue...</span>
            </div>
          ) : displayedSubmissions.length === 0 ? (
            <div className="py-12 text-center text-xs text-[#94a3b8] space-y-2">
              <CheckCircle2 className="w-8 h-8 text-[#34d399] mx-auto opacity-80" />
              <p className="font-semibold text-white">All caught up!</p>
              <p>No shoe models are currently waiting for review.</p>
              {filterMode === 'pending' && submissions.length > 0 && (
                <button
                  type="button"
                  onClick={() => setFilterMode('all')}
                  className="mt-2 text-[#34d399] hover:underline font-medium inline-block"
                >
                  View all past submissions ({submissions.length})
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
              {displayedSubmissions.map((sub) => {
                const isSelected = selectedSub?.id === sub.id;

                return (
                  <div
                    key={sub.id}
                    onClick={() => {
                      setSelectedSub(sub);
                      setActionMessage('');
                    }}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-[#18342e] border-[#34d399]/40 text-white shadow-xs'
                        : 'bg-[#0f1c19] border-[#182b27] text-[#cbd5e1] hover:bg-[#152a25]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {/* Thumbnail */}
                      <div className="w-12 h-12 rounded-xl bg-[#091513] border border-[#1c3631] overflow-hidden flex items-center justify-center shrink-0">
                        {sub.imageUrl ? (
                          <img src={sub.imageUrl} alt={sub.model} className="w-full h-full object-cover" />
                        ) : (
                          <ShoeSilhouette color="#34d399" className="w-7 h-4" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="font-bold text-sm text-white truncate">
                          {sub.brand} {sub.model}
                        </h3>
                        <p className="text-xs text-[#94a3b8] mt-0.5 truncate">
                          by {sub.userName} · {new Date(sub.submittedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full shrink-0 ${
                        sub.status === 'pending'
                          ? 'bg-[#451a03] text-[#fde68a] border border-[#78350f]'
                          : sub.status === 'approved'
                          ? 'bg-[#064e3b] text-[#6ee7b7] border border-[#047857]'
                          : 'bg-[#450a0a] text-[#fca5a5] border border-[#7f1d1d]'
                      }`}
                    >
                      {sub.status.charAt(0).toUpperCase() + sub.status.slice(1)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Detail Pane (Web design Page 11) */}
        <div>
          {selectedSub ? (
            <div className="bg-[#12221f] rounded-3xl p-6 sm:p-8 border border-[#1c3631] shadow-sm space-y-6">
              {/* Header */}
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-white mb-1">
                    {selectedSub.brand} {selectedSub.model}
                  </h2>
                  <div className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border mt-1 ${
                    selectedSub.status === 'pending'
                      ? 'bg-[#2e230d] text-[#fde047] border-[#533f14]'
                      : selectedSub.status === 'approved'
                      ? 'bg-[#064e3b] text-[#6ee7b7] border-[#047857]'
                      : 'bg-[#450a0a] text-[#fca5a5] border-[#7f1d1d]'
                  }`}>
                    {selectedSub.status === 'pending' ? 'Unverified user submission' : `Status: ${selectedSub.status}`}
                  </div>
                </div>

                <span className="text-xs text-[#94a3b8] font-mono">
                  {selectedSub.id}
                </span>
              </div>

              {/* Photo Display Card */}
              <div>
                <label className="block text-xs font-semibold text-[#94a3b8] mb-2">
                  Submitted Photo
                </label>
                <div className="relative rounded-2xl overflow-hidden bg-[#091513] border border-[#1c3631] aspect-video flex items-center justify-center">
                  {selectedSub.imageUrl ? (
                    <img
                      src={selectedSub.imageUrl}
                      alt={`${selectedSub.brand} ${selectedSub.model}`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-center text-xs text-[#94a3b8] space-y-1">
                      <ImageIcon className="w-8 h-8 mx-auto opacity-50" />
                      <span>No image provided</span>
                    </div>
                  )}
                  {selectedSub.cloudinaryPublicId && (
                    <div className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-black/70 text-[10px] text-white backdrop-blur-xs font-mono">
                      Cloudinary ID: {selectedSub.cloudinaryPublicId}
                    </div>
                  )}
                </div>
              </div>

              {/* Submission Metadata */}
              <div className="space-y-3 text-sm pt-1">
                <div className="flex items-center justify-between pb-2 border-b border-[#1c3631]">
                  <span className="text-[#94a3b8]">Category</span>
                  <span className="font-semibold text-white">{selectedSub.category}</span>
                </div>

                <div className="flex items-center justify-between pb-2 border-b border-[#1c3631]">
                  <span className="text-[#94a3b8]">Reference price</span>
                  <span className="font-semibold text-white">
                    {selectedSub.referencePriceEtb.toLocaleString()} ETB
                  </span>
                </div>

                <div className="flex items-center justify-between pb-2 border-b border-[#1c3631]">
                  <span className="text-[#94a3b8]">Submitted by</span>
                  <span className="font-semibold text-white">{selectedSub.userName} ({selectedSub.userEmail})</span>
                </div>

                {selectedSub.description && (
                  <div className="pb-2 border-b border-[#1c3631]">
                    <span className="text-xs text-[#94a3b8]">Description & Materials</span>
                    <p className="text-xs text-white mt-1 leading-relaxed bg-[#0d1715] p-3 rounded-xl border border-[#1c3631]">
                      {selectedSub.description}
                    </p>
                  </div>
                )}

                {selectedSub.typicalActivities && selectedSub.typicalActivities.length > 0 && (
                  <div className="pb-2 border-b border-[#1c3631]">
                    <span className="text-xs text-[#94a3b8] block mb-1.5">Typical Activities</span>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedSub.typicalActivities.map(act => (
                        <span key={act} className="px-2 py-0.5 rounded-md bg-[#18342e] text-[#a7f3d0] text-[11px] font-medium border border-[#234b42]">
                          {act}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {selectedSub.adminNote && (
                  <div className="pt-1">
                    <span className="text-xs text-[#94a3b8]">Review note:</span>
                    <p className="text-xs text-[#cbd5e1] italic mt-1 bg-[#0d1715] p-2.5 rounded-xl border border-[#1c3631]">
                      {selectedSub.adminNote}
                    </p>
                  </div>
                )}
              </div>

              {/* Note input & Action buttons (only if still pending) */}
              {selectedSub.status === 'pending' ? (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-[#94a3b8] mb-2">
                      Decision note (logged to audit trail)
                    </label>
                    <input
                      type="text"
                      placeholder="Reason for approval or rejection note"
                      value={adminNote}
                      onChange={(e) => setAdminNote(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-[#0d1916] border border-[#1f3b34] text-white text-sm outline-hidden focus:border-[#34d399] placeholder:text-[#64748b]"
                    />
                  </div>

                  {/* Approve & Reject Buttons */}
                  <div className="grid grid-cols-2 gap-4 pt-2">
                    <button
                      type="button"
                      onClick={() => handleDecision('approved')}
                      disabled={actionLoading}
                      className="py-3 px-4 rounded-xl text-white font-semibold text-xs transition-all hover:opacity-95 cursor-pointer shadow-xs text-center flex items-center justify-center gap-1.5"
                      style={{ backgroundColor: '#0d473f' }}
                    >
                      <Check className="w-4 h-4 stroke-[3]" />
                      <span>Approve & Add to AI</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDecision('rejected')}
                      disabled={actionLoading}
                      className="py-3 px-4 rounded-xl border border-[#ef4444]/60 text-[#fca5a5] font-semibold text-xs hover:bg-[#ef4444]/10 transition-colors cursor-pointer text-center flex items-center justify-center gap-1.5"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Reject & Purge</span>
                    </button>
                  </div>
                </>
              ) : (
                <div className="p-4 rounded-2xl bg-[#0d1916] border border-[#1c3631] text-xs text-[#94a3b8] flex items-center justify-between">
                  <span>This submission has already been reviewed ({selectedSub.status}).</span>
                  <span className="font-semibold text-white">
                    {selectedSub.reviewedAt ? new Date(selectedSub.reviewedAt).toLocaleDateString() : 'Reviewed'}
                  </span>
                </div>
              )}

              {/* Audit Log disclaimer */}
              <p className="text-xs text-[#94a3b8] leading-relaxed pt-1">
                Approved records immediately expand the AI catalog knowledge base. Rejections permanently purge the photo from Cloudinary and database to save storage.
              </p>
            </div>
          ) : (
            <div className="p-12 text-center text-sm text-[#94a3b8] bg-[#12221f] rounded-3xl border border-[#1c3631]">
              Select a submission from the queue to review details and photo.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
