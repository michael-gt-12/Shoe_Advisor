'use client';

import React, { useState, useEffect } from 'react';
import { AdminAuditLog } from '@/lib/types';
import { FileText, ShieldCheck } from 'lucide-react';

export default function AdminAuditLogPage() {
  const [logs, setLogs] = useState<AdminAuditLog[]>([]);

  useEffect(() => {
    fetch('/api/admin/audit-logs')
      .then(res => res.json())
      .then(data => setLogs(data.auditLogs || []))
      .catch(console.error);
  }, []);

  return (
    <div className="space-y-8 pb-16 text-[#e2e8f0]">
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">
          Admin Audit Log
        </h1>
        <p className="text-sm text-[#94a3b8] mt-1">
          Immutable records of privileged administrator approvals, model verifications, and user actions.
        </p>
      </div>

      <div className="bg-[#12221f] rounded-3xl p-6 sm:p-8 border border-[#1c3631] shadow-sm divide-y divide-[#1c3631]">
        {logs.map((log) => (
          <div key={log.id} className="py-4 space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono text-[#34d399] font-bold">{log.action}</span>
              <span className="text-[#94a3b8]">{new Date(log.createdAt).toLocaleString()}</span>
            </div>
            <p className="text-sm font-medium text-white">{log.details}</p>
            <p className="text-xs text-[#64748b]">By admin: {log.adminName} ({log.adminId})</p>
          </div>
        ))}
      </div>
    </div>
  );
}

