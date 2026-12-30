'use client';

import React, { useState, useEffect } from 'react';
import { EmailLog } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';
import { Mail, CheckCircle2, AlertCircle, RefreshCw, Loader2 } from 'lucide-react';

export default function EmailLogsViewer() {
  const { showToast } = useAuth();
  const [logs, setLogs] = useState<EmailLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [retryingId, setRetryingId] = useState<string | null>(null);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/email/retry');
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setLogs(data.logs || []);
        }
      }
    } catch (err) {
      console.error('Failed to load email logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const handleRetry = async (log: EmailLog) => {
    try {
      setRetryingId(log.id);
      const res = await fetch('/api/email/retry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          log_id: log.id,
          recipient: log.recipient,
          subject: log.subject,
          email_type: log.email_type,
          application_id: log.application_id,
        }),
      });

      const data = await res.json();
      if (data.success) {
        showToast(`Email retried successfully to ${log.recipient}`, 'success');
      } else {
        showToast(`Retry attempt recorded: ${data.error || 'Failed'}`, 'warning');
      }
      fetchLogs();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Retry failed', 'error');
    } finally {
      setRetryingId(null);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="p-5 border-b border-slate-200 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Mail className="w-4 h-4 text-blue-600" />
            <span>Transactional Email Logs (Resend Integration)</span>
          </h3>
          <p className="text-xs text-slate-500">
            Real-time audit log of all system emails dispatched for parent consent, approvals, and passes.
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
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">Recipient</th>
              <th className="py-3 px-4">Type / Application</th>
              <th className="py-3 px-4">Subject</th>
              <th className="py-3 px-4">Dispatched At</th>
              <th className="py-3 px-4 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {logs.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-400">
                  No email logs found.
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/75 transition-colors">
                  <td className="py-3 px-4">
                    {log.status === 'SENT' ? (
                      <span className="inline-flex items-center gap-1 font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full text-[11px]">
                        <CheckCircle2 className="w-3 h-3" /> SENT
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-bold text-red-700 bg-red-100 px-2 py-0.5 rounded-full text-[11px]">
                        <AlertCircle className="w-3 h-3" /> FAILED
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 font-semibold text-slate-800">{log.recipient}</td>
                  <td className="py-3 px-4">
                    <span className="font-mono font-semibold text-slate-700">{log.application_id || 'N/A'}</span>
                    <span className="block text-[10px] text-slate-400 font-sans">{log.email_type}</span>
                  </td>
                  <td className="py-3 px-4 text-slate-700 max-w-xs truncate">
                    {log.subject}
                    {log.error_message && (
                      <span className="block text-[10px] text-red-600 truncate">{log.error_message}</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                    {new Date(log.sent_at).toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <button
                      onClick={() => handleRetry(log)}
                      disabled={retryingId === log.id}
                      className="px-2.5 py-1 text-[11px] font-bold text-blue-700 hover:text-blue-900 bg-blue-50 hover:bg-blue-100 rounded border border-blue-200 transition inline-flex items-center gap-1 disabled:opacity-50"
                    >
                      {retryingId === log.id ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <RefreshCw className="w-3 h-3" />
                      )}
                      Retry
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
