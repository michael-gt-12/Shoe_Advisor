'use client';

import React, { useState, useEffect } from 'react';
import { User } from '@/lib/types';
import { Users, CheckCircle2, XCircle, Shield, UserCheck } from 'lucide-react';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/users');
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const toggleVerify = async (userId: string, current: boolean) => {
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, isVerified: !current })
      });
      if (res.ok) {
        setUsers(users.map(u => u.id === userId ? { ...u, isVerified: !current } : u));
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-8 pb-16 text-[#e2e8f0]">
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">
          User Management
        </h1>
        <p className="text-sm text-[#94a3b8] mt-1">
          Review registered accounts, authentication status, and authorization roles.
        </p>
      </div>

      <div className="bg-[#12221f] rounded-3xl p-6 sm:p-8 border border-[#1c3631] shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#1c3631] text-xs uppercase tracking-wider text-[#94a3b8]">
              <tr>
                <th className="pb-3 font-semibold">User</th>
                <th className="pb-3 font-semibold">Email</th>
                <th className="pb-3 font-semibold">Role</th>
                <th className="pb-3 font-semibold">Status</th>
                <th className="pb-3 font-semibold">Registered</th>
                <th className="pb-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1c3631]/60">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-[#152a25] transition-colors">
                  <td className="py-4 font-semibold text-white flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#1e423b] text-[#6ee7b7] flex items-center justify-center font-bold text-xs">
                      {u.fullName[0].toUpperCase()}
                    </div>
                    <span>{u.fullName}</span>
                  </td>
                  <td className="py-4 text-[#cbd5e1]">{u.email}</td>
                  <td className="py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${
                      u.role === 'admin'
                        ? 'bg-[#451a03] text-[#fde047] border border-[#78350f]'
                        : 'bg-[#14362f] text-[#a7f3d0]'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="py-4">
                    <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                      u.isVerified ? 'text-[#34d399]' : 'text-[#f87171]'
                    }`}>
                      {u.isVerified ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                      <span>{u.isVerified ? 'Verified' : 'Unverified'}</span>
                    </span>
                  </td>
                  <td className="py-4 text-xs text-[#94a3b8]">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                  <td className="py-4 text-right">
                    <button
                      onClick={() => toggleVerify(u.id, u.isVerified)}
                      className="px-3 py-1 rounded-lg border border-[#1f3b34] text-xs font-semibold text-[#a7f3d0] hover:bg-[#1a3832] transition-colors cursor-pointer"
                    >
                      {u.isVerified ? 'Mark Unverified' : 'Verify Account'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

