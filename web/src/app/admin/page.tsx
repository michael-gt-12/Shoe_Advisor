'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { AdminStats } from '@/lib/types';
import { Users, MessageSquare, Cpu, AlertTriangle, ArrowRight, CheckCircle2, RefreshCw } from 'lucide-react';

export default function AdminDashboardPage() {
  const router = useRouter();
  const { pendingModelCount, refreshPendingCount } = useApp();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/stats');
      if (res.ok) {
        const data = await res.json();
        setStats(data.stats);
      }
      await refreshPendingCount();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const displayPending = stats?.pendingModelCount !== undefined ? stats.pendingModelCount : pendingModelCount;

  return (
    <div className="space-y-8 pb-16 text-[#e2e8f0]">
      {/* Header (Web design Page 10) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Dashboard
          </h1>
          <p className="text-sm text-[#94a3b8] mt-1">
            System overview · live metrics & monitoring
          </p>
        </div>

        <button
          onClick={fetchStats}
          className="self-start sm:self-auto px-3.5 py-1.5 rounded-xl bg-[#142925] border border-[#1f3f38] text-xs font-semibold text-[#a7f3d0] hover:bg-[#1a3832] flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Stats 4-Card Grid (Web design Page 10) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Card 1: Registered users */}
        <div className="bg-[#12221f] rounded-3xl p-6 border border-[#1c3631] shadow-sm">
          <p className="text-xs font-semibold text-[#94a3b8]">Registered users</p>
          <p className="text-3xl font-extrabold text-white mt-2 tracking-tight">
            [{stats?.registeredUsers.toLocaleString() || '1,240'}]
          </p>
          <p className="text-xs text-[#34d399] mt-2 font-medium">
            +{stats?.newUsersThisWeek || '18'} this week
          </p>
        </div>

        {/* Card 2: Consultations today */}
        <div className="bg-[#12221f] rounded-3xl p-6 border border-[#1c3631] shadow-sm">
          <p className="text-xs font-semibold text-[#94a3b8]">Consultations today</p>
          <p className="text-3xl font-extrabold text-white mt-2 tracking-tight">
            [{stats?.consultationsToday || '86'}]
          </p>
          <p className="text-xs text-[#94a3b8] mt-2">
            {stats?.evaluationsToday || '34'} evaluations
          </p>
        </div>

        {/* Card 3: AI calls today */}
        <div className="bg-[#12221f] rounded-3xl p-6 border border-[#1c3631] shadow-sm">
          <p className="text-xs font-semibold text-[#94a3b8]">AI calls today</p>
          <p className="text-3xl font-extrabold text-white mt-2 tracking-tight">
            [{stats?.aiCallsToday || '412'}]
          </p>
          <p className="text-xs text-[#34d399] mt-2 font-medium">
            Within quota ({stats?.aiQuotaMax || '1,000'}/day)
          </p>
        </div>

        {/* Card 4: Error rate */}
        <div className="bg-[#12221f] rounded-3xl p-6 border border-[#1c3631] shadow-sm">
          <p className="text-xs font-semibold text-[#94a3b8]">Error rate</p>
          <p className="text-3xl font-extrabold text-white mt-2 tracking-tight">
            [{stats?.errorRatePercent || '0.8'}%]
          </p>
          <p className="text-xs text-[#fbbf24] mt-2 font-medium">
            Needs a look
          </p>
        </div>
      </div>

      {/* Middle Row: AI Usage Chart & System Health */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* AI Usage Chart Card (2 cols) */}
        <div className="lg:col-span-2 bg-[#12221f] rounded-3xl p-6 sm:p-8 border border-[#1c3631] shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white">AI usage, last 30 days</h2>
            <span className="text-xs text-[#94a3b8]">Tokens & multimodal requests</span>
          </div>

          {/* SVG Line Chart */}
          <div className="h-48 w-full pt-4">
            <svg className="w-full h-full overflow-visible" viewBox="0 0 700 160">
              {/* Grid lines */}
              <line x1="0" y1="40" x2="700" y2="40" stroke="#1c3631" strokeDasharray="3 3" />
              <line x1="0" y1="90" x2="700" y2="90" stroke="#1c3631" strokeDasharray="3 3" />
              <line x1="0" y1="140" x2="700" y2="140" stroke="#1c3631" />

              {/* Path line matching design page 10 */}
              <polyline
                fill="none"
                stroke="#10b981"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points="10,130 95,115 180,125 265,95 350,105 435,70 520,85 605,50 690,55"
              />

              {/* Data points */}
              {[
                { x: 10, y: 130 },
                { x: 95, y: 115 },
                { x: 180, y: 125 },
                { x: 265, y: 95 },
                { x: 350, y: 105 },
                { x: 435, y: 70 },
                { x: 520, y: 85 },
                { x: 605, y: 50 },
                { x: 690, y: 55 },
              ].map((pt, i) => (
                <circle key={i} cx={pt.x} cy={pt.y} r="4" fill="#0b1816" stroke="#10b981" strokeWidth="2.5" />
              ))}
            </svg>

            {/* X Axis labels */}
            <div className="flex justify-between text-[11px] text-[#64748b] mt-3">
              <span>Oct 14</span>
              <span>Oct 21</span>
              <span>Oct 28</span>
              <span>Nov 04</span>
              <span>Nov 11</span>
            </div>
          </div>
        </div>

        {/* System Health Card (1 col) (Web design Page 10) */}
        <div className="bg-[#12221f] rounded-3xl p-6 sm:p-8 border border-[#1c3631] shadow-sm space-y-6">
          <h2 className="text-base font-bold text-white">System health</h2>

          <div className="space-y-4">
            {stats?.systemHealth.map((item) => {
              const isOp = item.status === 'Operational';

              return (
                <div key={item.name} className="flex items-center justify-between py-1">
                  <span className="text-sm font-semibold text-white">{item.name}</span>
                  <span
                    className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                      isOp
                        ? 'bg-[#064e3b] text-[#6ee7b7] border border-[#047857]'
                        : 'bg-[#78350f] text-[#fde68a] border border-[#b45309]'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Needs Attention Alert Banner (Web design Page 10) */}
      <div className="bg-[#12221f] rounded-3xl p-6 sm:p-8 border border-[#1c3631] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h3 className="text-base font-bold text-white mb-2">Needs attention</h3>
          <div className="p-3.5 rounded-xl bg-[#292211] border border-[#52411e] text-[#fef08a] text-xs font-medium">
            {displayPending === 0
              ? 'All shoe model submissions have been reviewed. Queue is clean!'
              : `${displayPending} shoe model${displayPending === 1 ? '' : 's'} waiting for review.`}
          </div>
        </div>

        <button
          type="button"
          onClick={() => router.push('/admin/model-queue')}
          className="px-6 py-3 rounded-xl text-white font-semibold text-sm transition-all hover:opacity-95 cursor-pointer shadow-xs whitespace-nowrap"
          style={{ backgroundColor: '#0d473f' }}
        >
          Open model queue
        </button>
      </div>
    </div>
  );
}

