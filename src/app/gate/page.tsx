'use client';

import React, { useState, useEffect, Suspense } from 'react';
import GatePassScanner from '@/components/gate/GatePassScanner';
import { GateRecord } from '@/lib/types';
import { KeyRound, ShieldCheck, Clock, RefreshCw, Loader2 } from 'lucide-react';

export default function GatePage() {
  const [recentRecords, setRecentRecords] = useState<GateRecord[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchRecentLogs = async () => {
    try {
      setLoading(true);
      // Fetch application details to get recent records
      const res = await fetch('/api/leave/LS-2026-00004');
      if (res.ok) {
        const data = await res.json();
        if (data.application?.gate_records) {
          setRecentRecords(data.application.gate_records);
        }
      }
    } catch (err) {
      console.error('Failed to load recent gate records:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecentLogs();
  }, []);

  return (
    <div className="space-y-8">
      {/* Gate Terminal Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-emerald-700 text-white flex items-center justify-center font-bold text-xl shadow-md border-2 border-emerald-400">
            <KeyRound className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-slate-900">Campus Gate Security Verification Terminal</h2>
              <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                GATE SECURITY
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Live QR Scanner • Instant Expiration Validation • Physical Exit & Return Checkpoint Logging
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Security Protocol Active: 24/7 Gate Surveillance</span>
        </div>
      </div>

      {/* Main Interactive Scanner Component */}
      <Suspense
        fallback={
          <div className="p-8 bg-white rounded-2xl border border-slate-200 text-center flex items-center justify-center gap-2">
            <Loader2 className="w-5 h-5 text-emerald-600 animate-spin" />
            <span className="text-xs text-slate-500 font-medium">Initializing Security Scanner...</span>
          </div>
        }
      >
        <GatePassScanner />
      </Suspense>

      {/* Recent Gate Records Register */}
      {recentRecords.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Clock className="w-4 h-4 text-emerald-700" />
              <span>Recent Campus Gate Movements</span>
            </div>
            <button
              onClick={fetchRecentLogs}
              disabled={loading}
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded transition"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold">
                <tr>
                  <th className="py-3 px-4">Pass ID</th>
                  <th className="py-3 px-4">Checkpoint Gate</th>
                  <th className="py-3 px-4">Exit Time</th>
                  <th className="py-3 px-4">Return Time</th>
                  <th className="py-3 px-4">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {recentRecords.map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-mono font-bold text-iim-navy">{rec.application_id}</td>
                    <td className="py-3 px-4 text-slate-800 font-semibold">{rec.gate_name}</td>
                    <td className="py-3 px-4 text-blue-700 font-medium">
                      {rec.exit_time ? new Date(rec.exit_time).toLocaleString('en-IN') : '-'}
                    </td>
                    <td className="py-3 px-4 text-emerald-700 font-medium">
                      {rec.return_time ? new Date(rec.return_time).toLocaleString('en-IN') : '-'}
                    </td>
                    <td className="py-3 px-4 text-slate-500">{rec.notes || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
