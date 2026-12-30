'use client';

import React, { useState, useEffect } from 'react';
import { AuditLog } from '@/lib/types';
import { Shield, RefreshCw } from 'lucide-react';

export default function AuditLogsViewer() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/audit');
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setLogs(data.logs || []);
        }
      }
    } catch (err) {
      console.error('Failed to load audit logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'STUDENT':
        return 'bg-blue-100 text-blue-800';
      case 'OFFICE':
        return 'bg-amber-100 text-amber-800';
      case 'AO':
        return 'bg-purple-100 text-purple-800';
      case 'HOSTEL_INCHARGE':
        return 'bg-indigo-100 text-indigo-800';
      case 'GATE':
        return 'bg-emerald-100 text-emerald-800';
      case 'AI_AGENT':
        return 'bg-cyan-100 text-cyan-800';
      case 'ADMIN':
        return 'bg-rose-100 text-rose-800';
      default:
        return 'bg-slate-100 text-slate-800';
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="p-5 border-b border-slate-200 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Shield className="w-4 h-4 text-rose-600" />
            <span>Immutable Institutional Audit Trail</span>
          </h3>
          <p className="text-xs text-slate-500">
            Chronological system log capturing every state transition, approval, rejection, and gate record.
          </p>
        </div>
        <button
          onClick={fetchLogs}
          disabled={loading}
          className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
              <th className="py-3 px-4">Timestamp</th>
              <th className="py-3 px-4">Authority / Role</th>
              <th className="py-3 px-4">Action</th>
              <th className="py-3 px-4">Application</th>
              <th className="py-3 px-4">Audit Details / Reason</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {logs.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-400">
                  No audit logs recorded yet.
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/75 transition-colors">
                  <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                    {new Date(log.created_at).toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`font-bold px-2 py-0.5 rounded-full text-[11px] ${getRoleBadge(
                        log.user_role
                      )}`}
                    >
                      {log.user_role}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono font-bold text-slate-800">{log.action}</td>
                  <td className="py-3 px-4 font-mono text-blue-700 font-bold">
                    {log.application_id || '-'}
                  </td>
                  <td className="py-3 px-4 text-slate-700">{log.comment || '-'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
