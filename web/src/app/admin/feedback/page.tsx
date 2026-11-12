'use client';

import React, { useState, useEffect } from 'react';
import { FeedbackSubmission } from '@/lib/types';
import { ThumbsUp, ThumbsDown, MessageSquare } from 'lucide-react';

export default function AdminFeedbackPage() {
  const [feedback, setFeedback] = useState<FeedbackSubmission[]>([]);

  useEffect(() => {
    fetch('/api/admin/feedback')
      .then(res => res.json())
      .then(data => setFeedback(data.feedback || []))
      .catch(console.error);
  }, []);

  return (
    <div className="space-y-8 pb-16 text-[#e2e8f0]">
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">
          User Feedback
        </h1>
        <p className="text-sm text-[#94a3b8] mt-1">
          Review helpful and unhelpful signals from user consultations (FR-095).
        </p>
      </div>

      <div className="bg-[#12221f] rounded-3xl p-6 sm:p-8 border border-[#1c3631] shadow-sm divide-y divide-[#1c3631]">
        {feedback.length === 0 ? (
          <p className="text-sm text-[#94a3af] py-8 text-center">No feedback entries recorded yet.</p>
        ) : (
          feedback.map((fb) => (
            <div key={fb.id} className="py-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                  fb.isHelpful ? 'bg-[#064e3b] text-[#34d399]' : 'bg-[#450a0a] text-[#f87171]'
                }`}>
                  {fb.isHelpful ? <ThumbsUp className="w-4 h-4" /> : <ThumbsDown className="w-4 h-4" />}
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">
                    Consultation: <span className="font-mono text-xs text-[#a7f3d0]">{fb.consultationId}</span>
                  </p>
                  <p className="text-xs text-[#94a3b8] mt-0.5">
                    User: {fb.userId} · {new Date(fb.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <span className={`text-xs font-semibold px-3 py-1 rounded-full ${
                fb.isHelpful
                  ? 'bg-[#064e3b] text-[#6ee7b7] border border-[#047857]'
                  : 'bg-[#450a0a] text-[#fca5a5] border border-[#7f1d1d]'
              }`}>
                {fb.isHelpful ? 'Helpful' : 'Not helpful'}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

