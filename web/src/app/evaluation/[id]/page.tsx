'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { ShoeEvaluationResult, Consultation } from '@/lib/types';
import { Heart, Plus, Trash2, AlertTriangle, CheckCircle2, AlertCircle, ThumbsUp, ThumbsDown, ArrowLeft, Loader2 } from 'lucide-react';

function EvaluationResultContent() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;
  const { user, refreshFavorites, refreshConsultations } = useApp();

  const [consultation, setConsultation] = useState<Consultation | null>(null);
  const [evaluation, setEvaluation] = useState<ShoeEvaluationResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [feedback, setFeedback] = useState<boolean | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchEvaluation = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/consultations/${id}`);
      if (res.ok) {
        const data = await res.json();
        setConsultation(data.consultation);
        setEvaluation(data.evaluation);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchEvaluation();
    }
  }, [id]);

  const handleSave = async () => {
    if (!evaluation) return;
    try {
      await fetch('/api/favorites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id || 'u-1',
          consultationId: id,
          evaluationId: evaluation.id,
          title: `${evaluation.brand} ${evaluation.model}`,
          priceRange: `${evaluation.userPriceEtb.toLocaleString()} ETB`,
          brand: evaluation.brand,
          model: evaluation.model
        })
      });
      setIsSaved(true);
      await refreshFavorites();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const res = await fetch(`/api/consultations/${id}?userId=${user?.id || 'u-1'}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        await refreshConsultations();
        router.push('/history');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setDeleting(false);
      setShowDeleteModal(false);
    }
  };

  const handleFeedback = async (helpful: boolean) => {
    setFeedback(helpful);
    try {
      await fetch(`/api/consultations/${id}/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          isHelpful: helpful,
          userId: user?.id || 'u-1'
        })
      });
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex items-center gap-3 text-[#0d473f] text-sm font-semibold">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Loading evaluation assessment...</span>
        </div>
      </div>
    );
  }

  if (!evaluation) {
    return (
      <div className="text-center py-16 space-y-4">
        <p className="text-sm text-[#6b7280]">Evaluation not found or deleted.</p>
        <button
          onClick={() => router.push('/evaluate')}
          className="px-5 py-2.5 rounded-xl bg-[#0d473f] text-white text-xs font-semibold"
        >
          Evaluate another shoe
        </button>
      </div>
    );
  }

  const scorePercent = Math.min(100, Math.round((evaluation.fitQualityScore / 10) * 100));
  const strokeDashoffset = 251.2 - (251.2 * scorePercent) / 100;

  return (
    <div className="space-y-8 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#e8e4dc]">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight">
              {evaluation.brand} · evaluation
            </h1>
            <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-[#fef0ea] text-[#bc3e16]">
              Evaluation
            </span>
          </div>
          <p className="text-sm text-[#6b7280] mt-1">
            Based on {evaluation.photos.length} photos and your details
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleSave}
            className={`px-4 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              isSaved
                ? 'bg-[#bc3e16] text-white border-[#bc3e16]'
                : 'bg-white border-[#d1d5db] text-[#374151] hover:bg-[#f9fafb]'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
            <span>{isSaved ? 'Saved' : 'Save'}</span>
          </button>

          <button
            type="button"
            onClick={() => router.push('/evaluate')}
            className="px-4 py-2 rounded-xl text-white text-xs font-semibold transition-all hover:opacity-95 cursor-pointer flex items-center gap-1.5"
            style={{ backgroundColor: '#0d473f' }}
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Add photos</span>
          </button>

          <button
            type="button"
            onClick={() => setShowDeleteModal(true)}
            className="px-4 py-2 rounded-xl border border-[#fecaca] text-[#dc2626] text-xs font-semibold hover:bg-[#fef2f2] transition-colors cursor-pointer"
          >
            Delete
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e8e4dc] shadow-2xs">
          <h2 className="text-lg font-bold text-[#111827] mb-6">Fit and quality score</h2>

          <div className="flex items-center gap-8">
            <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="transparent"
                  stroke="#e6f4f1"
                  strokeWidth="10"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="transparent"
                  stroke="#0d473f"
                  strokeWidth="10"
                  strokeDasharray="251.2"
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  className="transition-all duration-1000 ease-out"
                />
              </svg>
              <div className="absolute text-center">
                <span className="text-3xl font-extrabold text-[#111827] tracking-tight">
                  {evaluation.fitQualityScore.toFixed(1)}
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              <p className="text-sm text-[#4b5563] leading-snug">
                Weighted from 4 scored dimensions.
              </p>
              <div>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#f1f5f9] text-[#475569] inline-block">
                  {evaluation.confidence} confidence
                </span>
              </div>
              <p className="text-xs text-[#9ca3af]">
                Weights are versioned and configurable.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e8e4dc] shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#111827]">Authenticity</h2>
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 ${
                evaluation.authenticityOutcome === 'Suspicious'
                  ? 'bg-[#fef3c7] text-[#92400e] border border-[#fde68a]'
                  : evaluation.authenticityOutcome === 'Likely authentic'
                  ? 'bg-[#dcfce7] text-[#166534] border border-[#bbf7d0]'
                  : 'bg-[#f3f4f6] text-[#4b5563]'
              }`}
            >
              {evaluation.authenticityOutcome === 'Suspicious' && <AlertTriangle className="w-3.5 h-3.5" />}
              <span>{evaluation.authenticityOutcome}</span>
            </span>
          </div>

          <p className="text-xs text-[#6b7280]">
            Assessed separately. It does not change the score.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-1">
            <div>
              <p className="font-bold text-[#0d473f] mb-1.5">Supports</p>
              <ul className="space-y-1 text-[#4b5563] list-disc pl-4">
                {evaluation.authenticitySupports.map((sup, idx) => (
                  <li key={idx} className="leading-relaxed">{sup}</li>
                ))}
              </ul>
            </div>

            <div>
              <p className="font-bold text-[#b91c1c] mb-1.5">Raises concerns</p>
              <ul className="space-y-1 text-[#4b5563] list-disc pl-4">
                {evaluation.authenticityConcerns.length === 0 ? (
                  <li className="leading-relaxed text-[#9ca3af]">No major anomalies noted.</li>
                ) : (
                  evaluation.authenticityConcerns.map((con, idx) => (
                    <li key={idx} className="leading-relaxed">{con}</li>
                  ))
                )}
              </ul>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#f8fafc] border border-[#e2e8f0] text-xs text-[#475569] leading-relaxed">
            {evaluation.authenticityDisclaimer}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 sm:p-8 border border-[#e8e4dc] shadow-2xs space-y-6">
          <h2 className="text-lg font-bold text-[#111827]">Dimension scores</h2>

          <div className="space-y-5">
            {evaluation.dimensionScores.map((dim) => {
              const isScored = dim.score !== null;
              const percent = isScored ? (dim.score! / dim.maxScore) * 100 : 0;

              return (
                <div key={dim.key} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-bold text-[#111827]">{dim.name}</span>
                    <span className="font-bold text-[#111827]">
                      {isScored ? (
                        `${dim.score}/${dim.maxScore}`
                      ) : (
                        <span className="px-2 py-0.5 rounded-md bg-[#f3f4f6] text-[#6b7280] text-xs font-medium">
                          Not scored
                        </span>
                      )}
                    </span>
                  </div>

                  <div className="w-full bg-[#f0ece3] rounded-full h-2 overflow-hidden">
                    {isScored ? (
                      <div
                        className="bg-[#0d473f] h-2 rounded-full transition-all duration-700"
                        style={{ width: `${percent}%` }}
                      />
                    ) : (
                      <div className="w-full h-2 border-b border-dashed border-[#9ca3af]" />
                    )}
                  </div>

                  <p className="text-xs text-[#6b7280] leading-relaxed">
                    {dim.explanation}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e8e4dc] shadow-2xs space-y-5 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#111827] mb-5">Price and sources</h2>

            <div className="space-y-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-[#6b7280]">Your price</span>
                <span className="font-bold text-[#111827]">
                  {evaluation.userPriceEtb.toLocaleString()} ETB
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[#6b7280]">Reference range</span>
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-[#111827]">
                    {evaluation.referenceRangeMin.toLocaleString()}–{evaluation.referenceRangeMax.toLocaleString()} ETB
                  </span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#e6f4f1] text-[#0d473f]">
                    Sourced
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[#6b7280]">Market estimate</span>
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-[#111827]">
                    {evaluation.marketEstimateMin.toLocaleString()}–{evaluation.marketEstimateMax.toLocaleString()} ETB
                  </span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#f3f4f6] text-[#4b5563]">
                    AI estimate
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-[#f3efe6]">
              <p className="text-xs font-semibold text-[#6b7280] mb-2">Sources:</p>
              <ul className="space-y-1.5 text-xs text-[#4b5563]">
                {evaluation.sources.map((src, i) => (
                  <li key={i} className="leading-snug">
                    <span className="font-medium text-[#111827]">{src.title}</span> · retrieved {src.retrievedDate}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="pt-4 border-t border-[#f3efe6] flex items-center justify-between">
            <span className="text-xs text-[#6b7280]">Was this helpful?</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleFeedback(true)}
                className={`px-3 py-1 rounded-lg border text-xs font-medium flex items-center gap-1 transition-colors ${
                  feedback === true
                    ? 'bg-[#e6f4f1] text-[#0d473f] border-[#0d473f]'
                    : 'border-[#d1d5db] text-[#374151] hover:bg-[#f9fafb]'
                }`}
              >
                <ThumbsUp className="w-3 h-3" />
                <span>Helpful</span>
              </button>
              <button
                type="button"
                onClick={() => handleFeedback(false)}
                className={`px-3 py-1 rounded-lg border text-xs font-medium flex items-center gap-1 transition-colors ${
                  feedback === false
                    ? 'bg-[#fef2f2] text-[#b91c1c] border-[#b91c1c]'
                    : 'border-[#d1d5db] text-[#374151] hover:bg-[#f9fafb]'
                }`}
              >
                <ThumbsDown className="w-3 h-3" />
                <span>Not helpful</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {showDeleteModal && (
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
                onClick={() => setShowDeleteModal(false)}
                disabled={deleting}
                className="px-5 py-2.5 rounded-xl border border-[#d1d5db] text-sm font-semibold text-[#374151] hover:bg-[#f9fafb] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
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

export default function EvaluationResultPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-[#6b7280]">Loading evaluation...</div>}>
      <EvaluationResultContent />
    </Suspense>
  );
}
