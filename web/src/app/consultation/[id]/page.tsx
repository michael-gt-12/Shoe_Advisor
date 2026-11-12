'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { ShoeSilhouette } from '@/components/ui/ShoeLogo';
import { Message, ShoeRecommendation, Consultation, MessageContextState } from '@/lib/types';
import { Heart, Plus, Send, ThumbsUp, ThumbsDown, Check, ArrowLeft, Loader2, Sparkles } from 'lucide-react';

function ConsultationDiscoveryContent() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;
  const { user, profile, refreshFavorites, favorites } = useApp();

  const [consultation, setConsultation] = useState<Consultation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [contextState, setContextState] = useState<MessageContextState>({});
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [savingFavId, setSavingFavId] = useState<string | null>(null);
  const [feedbackGiven, setFeedbackGiven] = useState<Record<string, boolean>>({});

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchConsultation = async () => {
    try {
      const res = await fetch(`/api/consultations/${id}`);
      if (res.ok) {
        const data = await res.json();
        setConsultation(data.consultation);
        setMessages(data.messages || []);

        const lastWithContext = [...(data.messages || [])].reverse().find((m: Message) => m.contextState);
        if (lastWithContext?.contextState) {
          setContextState(lastWithContext.contextState);
        } else {
          setContextState({
            purpose: data.consultation.title !== 'New shoe discovery' ? data.consultation.title : 'Daily walking to work',
            budget: profile?.budgetTo ? `Up to ${profile.budgetTo.toLocaleString()} ETB` : 'Up to 3,000 ETB',
            size: profile?.shoeSize ? `${profile.shoeSize} (from profile)` : '42 (from profile)',
            footWidth: profile?.footWidth ? profile.footWidth : 'Not set'
          });
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    if (id) {
      fetchConsultation();
    }
  }, [id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || loading) return;

    const messageContent = inputText.trim();
    setInputText('');

    const tempUserMsg: Message = {
      id: `temp-${Date.now()}`,
      consultationId: id,
      sender: 'user',
      content: messageContent,
      createdAt: new Date().toISOString()
    };
    setMessages(prev => [...prev, tempUserMsg]);
    setLoading(true);

    try {
      const res = await fetch(`/api/consultations/${id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: messageContent,
          userId: user?.id || 'u-1'
        })
      });

      if (res.ok) {
        const data = await res.json();
        setMessages(prev => [
          ...prev.filter(m => m.id !== tempUserMsg.id),
          data.userMessage,
          data.assistantMessage
        ]);
        if (data.contextState) {
          setContextState(data.contextState);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveRecommendation = async (rec: ShoeRecommendation) => {
    setSavingFavId(rec.id);
    try {
      await fetch('/api/favorites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id || 'u-1',
          consultationId: id,
          recommendationId: rec.id,
          title: rec.title,
          priceRange: `${rec.priceMin.toLocaleString()}–${rec.priceMax.toLocaleString()} ETB`,
          brand: rec.brand
        })
      });
      await refreshFavorites();
    } catch (e) {
      console.error(e);
    } finally {
      setSavingFavId(null);
    }
  };

  const handleFeedback = async (msgId: string, isHelpful: boolean) => {
    setFeedbackGiven(prev => ({ ...prev, [msgId]: isHelpful }));
    try {
      await fetch(`/api/consultations/${id}/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          isHelpful,
          messageId: msgId,
          userId: user?.id || 'u-1'
        })
      });
    } catch (e) {
      console.error(e);
    }
  };

  const isShoeSaved = (title: string) => {
    return favorites.some(f => f.title === title);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header (Web design Page 4) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#e8e4dc]">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight">
              {consultation?.title || 'Everyday walking shoes'}
            </h1>
            <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-[#e6f4f1] text-[#0d473f]">
              Discovery
            </span>
          </div>
          <p className="text-sm text-[#6b7280] mt-1">Discovery consultation</p>
        </div>

        <button
          onClick={() => router.push('/history')}
          className="self-start sm:self-auto text-xs font-semibold text-[#0d473f] hover:underline flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Consultations history</span>
        </button>
      </div>

      {/* 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Messages, Recommendations, Input (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="space-y-6">
            {messages.map((msg) => {
              const isUser = msg.sender === 'user';

              return (
                <div key={msg.id} className="space-y-4">
                  <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-xl rounded-2xl p-4 sm:p-5 text-sm leading-relaxed shadow-2xs ${
                        isUser
                          ? 'bg-[#0d473f] text-white font-medium'
                          : 'bg-white border border-[#e8e4dc] text-[#111827]'
                      }`}
                    >
                      {msg.content}
                    </div>
                  </div>

                  {msg.recommendations && msg.recommendations.length > 0 && (
                    <div className="space-y-4 pt-2">
                      {msg.recommendations.map((rec) => {
                        const saved = isShoeSaved(rec.title);

                        return (
                          <div
                            key={rec.id}
                            className="bg-white rounded-2xl p-5 border border-[#e8e4dc] shadow-2xs hover:shadow-xs transition-shadow"
                          >
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex items-start gap-4">
                                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-[#e6f4f1] border border-[#e8e4dc] overflow-hidden flex items-center justify-center shrink-0 shadow-2xs">
                                  {rec.imageUrl ? (
                                    <img
                                      src={rec.imageUrl}
                                      alt={rec.title}
                                      className="w-full h-full object-cover"
                                      onError={(e) => {
                                        // Fallback if external image fails
                                        (e.target as HTMLElement).style.display = 'none';
                                      }}
                                    />
                                  ) : (
                                    <ShoeSilhouette color="#0d473f" className="w-10 h-5" />
                                  )}
                                </div>
                                <div>
                                  <h3 className="font-bold text-base text-[#111827]">
                                    {rec.title}
                                  </h3>
                                  <p className="text-xs text-[#4b5563] mt-1 leading-relaxed">
                                    {rec.description}
                                  </p>
                                  <p className="text-xs text-[#6b7280] italic mt-1.5">
                                    {rec.tradeOff}
                                  </p>

                                  <div className="mt-3 flex items-center gap-2">
                                    <span className="font-bold text-xs text-[#111827]">
                                      {rec.priceMin.toLocaleString()}–{rec.priceMax.toLocaleString()} ETB
                                    </span>
                                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#f3f4f6] text-[#4b5563]">
                                      {rec.priceSource === 'sourced' ? (
                                        `Sourced · ${rec.sourcedSite || 'Mercato'}`
                                      ) : (
                                        'AI estimate'
                                      )}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={() => handleSaveRecommendation(rec)}
                                disabled={savingFavId === rec.id}
                                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                                  saved
                                    ? 'bg-[#bc3e16] text-white border-[#bc3e16]'
                                    : 'bg-white border-[#d1d5db] text-[#374151] hover:bg-[#f9fafb]'
                                }`}
                              >
                                <Heart className={`w-3.5 h-3.5 ${saved ? 'fill-current' : ''}`} />
                                <span>{saved ? 'Saved' : 'Save'}</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}

                      <div className="pt-2 flex items-center gap-3">
                        <span className="text-xs text-[#6b7280]">Was this helpful?</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleFeedback(msg.id, true)}
                            className={`px-3 py-1 rounded-lg border text-xs font-medium flex items-center gap-1 transition-colors ${
                              feedbackGiven[msg.id] === true
                                ? 'bg-[#e6f4f1] text-[#0d473f] border-[#0d473f]'
                                : 'border-[#d1d5db] text-[#374151] hover:bg-white'
                            }`}
                          >
                            <ThumbsUp className="w-3 h-3" />
                            <span>Helpful</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleFeedback(msg.id, false)}
                            className={`px-3 py-1 rounded-lg border text-xs font-medium flex items-center gap-1 transition-colors ${
                              feedbackGiven[msg.id] === false
                                ? 'bg-[#fef2f2] text-[#b91c1c] border-[#b91c1c]'
                                : 'border-[#d1d5db] text-[#374151] hover:bg-white'
                            }`}
                          >
                            <ThumbsDown className="w-3 h-3" />
                            <span>Not helpful</span>
                          </button>
                        </div>
                      </div>

                      <div className="text-[11px] text-[#9ca3af]">
                        Prices and availability are not guaranteed.
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {loading && (
              <div className="flex items-center gap-2 text-xs text-[#0d473f] py-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Smart Shoe Advisor is thinking...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form
            onSubmit={handleSendMessage}
            className="flex items-center gap-2 p-2 bg-white rounded-2xl border border-[#e8e4dc] shadow-2xs focus-within:border-[#0d473f] transition-all"
          >
            <button
              type="button"
              onClick={() => router.push('/evaluate')}
              title="Add shoe photograph"
              className="p-2.5 rounded-xl text-[#6b7280] hover:text-[#0d473f] hover:bg-[#f3efe6] transition-colors cursor-pointer"
            >
              <Plus className="w-5 h-5 stroke-[2.5]" />
            </button>
            <input
              type="text"
              placeholder="Reply or refine, e.g. my feet are wide"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              disabled={loading}
              className="flex-1 px-2 py-1 text-sm text-[#111827] outline-hidden placeholder:text-[#9ca3af] bg-transparent"
            />
            <button
              type="submit"
              disabled={loading || !inputText.trim()}
              className="px-5 py-2.5 rounded-xl text-white font-semibold text-sm transition-all hover:opacity-95 disabled:opacity-40 cursor-pointer shadow-2xs"
              style={{ backgroundColor: '#0d473f' }}
            >
              Send
            </button>
          </form>
        </div>

        {/* Right Column: "What I know" */}
        <div>
          <div className="bg-white rounded-3xl p-6 border border-[#e8e4dc] shadow-2xs sticky top-8">
            <h3 className="text-base font-bold text-[#111827] pb-4 mb-4 border-b border-[#f3efe6]">
              What I know
            </h3>

            <div className="space-y-4 text-sm">
              <div>
                <p className="text-xs font-semibold text-[#6b7280]">Purpose</p>
                <p className="font-semibold text-[#111827] mt-0.5">
                  {contextState.purpose || 'Daily walking to work'}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#6b7280]">Budget</p>
                <p className="font-semibold text-[#111827] mt-0.5">
                  {contextState.budget || 'Up to 3,000 ETB'}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#6b7280]">Size</p>
                <p className="font-semibold text-[#111827] mt-0.5">
                  {contextState.size || '42 (from profile)'}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#6b7280]">Foot width</p>
                <p className="font-semibold text-[#111827] mt-0.5 capitalize">
                  {contextState.footWidth || 'Not set'}
                </p>
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-[#f3efe6]">
              <p className="text-xs text-[#9ca3af] leading-relaxed">
                Something wrong? Tell me in chat and I will update it.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ConsultationDiscoveryPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-[#6b7280]">Loading consultation...</div>}>
      <ConsultationDiscoveryContent />
    </Suspense>
  );
}
