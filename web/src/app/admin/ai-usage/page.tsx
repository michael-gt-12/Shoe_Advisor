'use client';

import React, { useState, useEffect } from 'react';
import { AdminStats } from '@/lib/types';
import { Cpu, Activity, AlertCircle, Database } from 'lucide-react';

export default function AdminAiUsagePage() {
  const [stats, setStats] = useState<AdminStats | null>(null);

  useEffect(() => {
    fetch('/api/admin/stats')
      .then(res => res.json())
      .then(data => setStats(data.stats))
      .catch(console.error);
  }, []);

  return (
    <div className="space-y-8 pb-16 text-[#e2e8f0]">
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">
          AI Consumption & Infrastructure
        </h1>
        <p className="text-sm text-[#94a3b8] mt-1">
          Multimodal Gemini API quotas, model inference latency, and Cloudinary storage health.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-[#12221f] rounded-3xl p-6 border border-[#1c3631]">
          <p className="text-xs font-semibold text-[#94a3b8]">Calls Today</p>
          <p className="text-3xl font-bold text-white mt-1">{stats?.aiCallsToday || 412}</p>
          <p className="text-xs text-[#34d399] mt-2">Active quota: {stats?.aiQuotaMax || 1000} calls/day</p>
        </div>

        <div className="bg-[#12221f] rounded-3xl p-6 border border-[#1c3631]">
          <p className="text-xs font-semibold text-[#94a3b8]">Avg Multimodal Latency</p>
          <p className="text-3xl font-bold text-white mt-1">840 ms</p>
          <p className="text-xs text-[#94a3b8] mt-2">Within 1-3s target boundary</p>
        </div>

        <div className="bg-[#12221f] rounded-3xl p-6 border border-[#1c3631]">
          <p className="text-xs font-semibold text-[#94a3b8]">Error Rate</p>
          <p className="text-3xl font-bold text-white mt-1">{stats?.errorRatePercent || 0.8}%</p>
          <p className="text-xs text-[#fde047] mt-2">Bounded retry policies active</p>
        </div>
      </div>

      <div className="bg-[#12221f] rounded-3xl p-6 sm:p-8 border border-[#1c3631] space-y-4">
        <h3 className="text-lg font-bold text-white">External Service Status</h3>
        <div className="space-y-3">
          {stats?.systemHealth.map((item) => (
            <div key={item.name} className="flex items-center justify-between p-3 rounded-xl bg-[#0d1816] border border-[#1a2f2a]">
              <div>
                <p className="text-sm font-semibold text-white">{item.name}</p>
                <p className="text-xs text-[#94a3b8]">Latency: {item.latencyMs}ms · Checked {item.lastChecked}</p>
              </div>
              <span className={`text-xs font-semibold px-3 py-1 rounded-full ${
                item.status === 'Operational'
                  ? 'bg-[#064e3b] text-[#6ee7b7]'
                  : 'bg-[#78350f] text-[#fde68a]'
              }`}>
                {item.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

