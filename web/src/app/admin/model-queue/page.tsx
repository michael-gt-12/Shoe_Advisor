'use client';

import React, { useState, useEffect } from 'react';
import { ShoeModelSubmission } from '@/lib/types';
import { Check, X, AlertCircle, Clock, CheckCircle2, FileText, Loader2 } from 'lucide-react';

export default function AdminModelQueuePage() {
  const [submissions, setSubmissions] = useState<ShoeModelSubmission[]>([]);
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
        setSubmissions(data.submissions || []);
        if (data.submissions?.length > 0 && !selectedSub) {
          setSelectedSub(data.submissions[0]);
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
        setActionMessage(`Successfully marked as ${status}. Added to audit log.`);
        setAdminNote('');
        // Update local state
        setSubmissions(prev =>
          prev.map(s => (s.id === selectedSub.id ? { ...s, status, adminNote, reviewedAt: new Date().toISOString() } : s))
        );
        setSelectedSub(prev => prev ? { ...prev, status, adminNote } : null);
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
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">
          Model queue
        </h1>
        <p className="text-sm text-[#94a3b8] mt-1">
          Review user-submitted shoe models.
        </p>
      </div>

      {actionMessage && (
        <div className="p-4 rounded-xl bg-[#064e3b] border border-[#047857] text-[#a7f3d0] text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{actionMessage}</span>
        </div>
      )}

      {/* 2-Column Grid (Web design Page 11) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column: Submissions List */}
        <div className="bg-[#12221f] rounded-3xl p-6 sm:p-8 border border-[#1c3631] shadow-sm space-y-4">
          <h2 className="text-base font-bold text-white mb-2">
            Pending submissions
          </h2>

          <div className="space-y-2.5">
            {submissions.map((sub) => {
              const isSelected = selectedSub?.id === sub.id;

              return (
                <div
                  key={sub.id}
                  onClick={() => {
                    setSelectedSub(sub);
                    setActionMessage('');
                  }}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-4 ${
                    isSelected
                      ? 'bg-[#18342e] border-[#34d399]/40 text-white shadow-xs'
                      : 'bg-[#0f1c19] border-[#182b27] text-[#cbd5e1] hover:bg-[#152a25]'
                  }`}
                >
                  <div>
                    <h3 className="font-bold text-sm text-white">
                      {sub.brand} {sub.model}
                    </h3>
                    <p className="text-xs text-[#94a3b8] mt-0.5">
                      by {sub.userName} · {new Date(sub.submittedAt).toLocaleDateString()}
                    </p>
                  </div>

                  <span
                    className={`text-xs font-semibold px-3 py-1 rounded-full ${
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
        </div>

        {/* Right Detail Pane (Web design Page 11) */}
        <div>
          {selectedSub ? (
            <div className="bg-[#12221f] rounded-3xl p-6 sm:p-8 border border-[#1c3631] shadow-sm space-y-6">
              {/* Header */}
              <div>
                <h2 className="text-2xl font-bold text-white mb-3">
                  {selectedSub.brand} {selectedSub.model}
                </h2>
                <div className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-[#2e230d] text-[#fde047] border border-[#533f14]">
                  Unverified user submission
                </div>
              </div>

              {/* Submission Metadata */}
              <div className="space-y-3.5 text-sm pt-2">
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
                  <span className="font-semibold text-white">{selectedSub.userName}</span>
                </div>

                {selectedSub.adminNote && (
                  <div className="pt-2">
                    <span className="text-xs text-[#94a3b8]">Previous review note:</span>
                    <p className="text-xs text-[#cbd5e1] italic mt-1 bg-[#0d1715] p-2.5 rounded-xl border border-[#1c3631]">
                      {selectedSub.adminNote}
                    </p>
                  </div>
                )}
              </div>

              {/* Note input */}
              <div>
                <label className="block text-xs font-semibold text-[#94a3b8] mb-2">
                  Note to submitter (optional)
                </label>
                <input
                  type="text"
                  placeholder="Reason for the decision"
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-[#0d1916] border border-[#1f3b34] text-white text-sm outline-hidden focus:border-[#34d399] placeholder:text-[#64748b]"
                />
              </div>

              {/* Approve & Reject Buttons (Web design Page 11) */}
              <div className="grid grid-cols-2 gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => handleDecision('approved')}
                  disabled={actionLoading}
                  className="py-3 px-4 rounded-xl text-white font-semibold text-sm transition-all hover:opacity-95 cursor-pointer shadow-xs text-center flex items-center justify-center gap-1.5"
                  style={{ backgroundColor: '#0d473f' }}
                >
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>Approve</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDecision('rejected')}
                  disabled={actionLoading}
                  className="py-3 px-4 rounded-xl border border-[#ef4444]/60 text-[#fca5a5] font-semibold text-sm hover:bg-[#ef4444]/10 transition-colors cursor-pointer text-center flex items-center justify-center gap-1.5"
                >
                  <X className="w-4 h-4 stroke-[3]" />
                  <span>Reject</span>
                </button>
              </div>

              {/* Audit Log disclaimer */}
              <p className="text-xs text-[#94a3b8] leading-relaxed pt-2">
                Approved records become trusted knowledge. This action is written to the audit log.
              </p>
            </div>
          ) : (
            <div className="p-8 text-center text-sm text-[#94a3b8]">
              Select a submission to review details.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

