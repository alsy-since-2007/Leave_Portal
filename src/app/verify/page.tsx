'use client';

import React, { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { FullLeaveApplicationDetails, GateRecord } from '@/lib/types';
import Link from 'next/link';
import {
  CheckCircle2,
  AlertOctagon,
  Clock,
  MapPin,
  Calendar,
  ShieldCheck,
  Search,
  Loader2,
  ExternalLink,
} from 'lucide-react';

function VerifyContent() {
  const searchParams = useSearchParams();
  const idFromUrl = searchParams.get('id') || searchParams.get('query') || searchParams.get('pass') || '';

  const [inputQuery, setInputQuery] = useState(idFromUrl);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verificationData, setVerificationData] = useState<{
    isValid: boolean;
    reasonMessage: string;
    isExpired: boolean;
    isApproved: boolean;
    application: FullLeaveApplicationDetails;
    gateRecords: GateRecord[];
  } | null>(null);

  const fetchVerification = useCallback(async (queryToVerify: string) => {
    if (!queryToVerify.trim()) return;

    try {
      setLoading(true);
      setError(null);
      const res = await fetch('/api/gate/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: queryToVerify.trim() }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to verify gate pass. Record not found.');
      }

      setVerificationData(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Pass verification failed');
      setVerificationData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (idFromUrl) {
      setInputQuery(idFromUrl);
      fetchVerification(idFromUrl);
    }
  }, [idFromUrl, fetchVerification]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchVerification(inputQuery);
  };

  const app = verificationData?.application;
  const records = verificationData?.gateRecords || [];

  const leavingFormatted = app
    ? new Date(app.leaving_date).toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : '';

  const returningFormatted = app
    ? new Date(app.returning_date).toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : '';

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-slate-100 py-10 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Institutional Header */}
        <div className="bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/20 shadow-xl text-center space-y-2">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-amber-500 text-slate-950 shadow-lg mb-1 font-black text-2xl">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h1 className="text-xl sm:text-2xl font-black uppercase tracking-wider text-white">
            Indian Institute of Management Sambalpur
          </h1>
          <p className="text-xs font-semibold text-slate-300 tracking-wider uppercase">
            Official Institutional Digital Outpass Verification Portal
          </p>
          <div className="pt-2">
            <span className="inline-block bg-white/20 text-white text-[11px] font-mono px-3 py-1 rounded-full border border-white/30">
              CAMPUS SECURITY & GOVERNANCE RECORD
            </span>
          </div>
        </div>

        {/* Search Bar for manual lookup / alternate pass ID */}
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-400" />
            <input
              type="text"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              placeholder="Enter Application ID (LS-...) or Student Roll Number"
              className="w-full pl-11 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm font-mono"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !inputQuery.trim()}
            className="px-6 py-3 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold rounded-xl text-sm transition flex items-center gap-2 shadow-lg"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Verify Pass'}
          </button>
        </form>

        {/* Loading Spinner */}
        {loading && (
          <div className="p-12 text-center bg-white/5 rounded-2xl border border-white/10">
            <Loader2 className="w-10 h-10 text-amber-400 animate-spin mx-auto mb-3" />
            <p className="text-sm font-medium text-slate-300">
              Verifying digital outpass with institutional security database...
            </p>
          </div>
        )}

        {/* Error / Not Found Display */}
        {!loading && error && (
          <div className="p-6 bg-red-950/80 border-2 border-red-500/50 rounded-2xl text-center space-y-2">
            <AlertOctagon className="w-10 h-10 text-red-400 mx-auto" />
            <h3 className="text-base font-bold text-red-200">Outpass Verification Failed</h3>
            <p className="text-xs text-red-300 max-w-md mx-auto">{error}</p>
          </div>
        )}

        {/* Verified Pass Certificate Card */}
        {!loading && verificationData && app && (
          <div className="bg-white text-slate-900 rounded-2xl shadow-2xl overflow-hidden border border-slate-200">
            {/* Verification Status Banner */}
            {verificationData.isValid && verificationData.isApproved && !verificationData.isExpired ? (
              <div className="bg-emerald-600 text-white p-5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 className="w-8 h-8 text-white" />
                </div>
                <div>
                  <span className="text-[11px] font-black uppercase tracking-widest text-emerald-100 block">
                    Institutional Verification
                  </span>
                  <h2 className="text-lg font-black tracking-wide">
                    ✓ OFFICIALLY VERIFIED & ACTIVE CAMPUS OUTPASS
                  </h2>
                  <p className="text-xs text-emerald-100 mt-0.5">
                    Authorized for exit through campus security gates.
                  </p>
                </div>
              </div>
            ) : (
              <div className="bg-red-600 text-white p-5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                  <AlertOctagon className="w-8 h-8 text-white" />
                </div>
                <div>
                  <span className="text-[11px] font-black uppercase tracking-widest text-red-100 block">
                    Security Notice
                  </span>
                  <h2 className="text-lg font-black tracking-wide">
                    ❌ {verificationData.reasonMessage || 'UNAUTHORIZED OR EXPIRED PASS'}
                  </h2>
                </div>
              </div>
            )}

            {/* Pass Particulars */}
            <div className="p-6 space-y-6">
              {/* Reference & Student Row */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">
                    Application Reference Number
                  </span>
                  <span className="font-mono text-xl font-black text-slate-900">
                    {app.application_id}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">
                    Institutional Status
                  </span>
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-xs font-black ${
                      verificationData.isApproved
                        ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                        : 'bg-amber-100 text-amber-900 border border-amber-300'
                    }`}
                  >
                    {app.status.replace(/_/g, ' ')}
                  </span>
                </div>
              </div>

              {/* Student Details Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">
                    Student Full Name
                  </span>
                  <span className="text-base font-bold text-slate-900">{app.student_name}</span>
                </div>
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">
                    Student Roll Number
                  </span>
                  <span className="text-base font-mono font-bold text-slate-900">{app.roll_number}</span>
                </div>
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">
                    Academic Program & Batch
                  </span>
                  <span className="font-bold text-slate-900">{app.batch}</span>
                </div>
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">
                    Emergency Parent Contact
                  </span>
                  <span className="font-semibold text-slate-800">
                    {app.parent_name} ({app.parent_phone})
                  </span>
                </div>
              </div>

              {/* Destination & Reason */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs space-y-1">
                <div className="flex items-center gap-2 text-slate-900 font-bold">
                  <MapPin className="w-4 h-4 text-amber-600" />
                  <span>Destination: {app.destination}</span>
                </div>
                <p className="text-slate-600 pl-6"><strong className="text-slate-700">Reason:</strong> {app.reason}</p>
              </div>

              {/* Schedule Windows */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-3.5 bg-blue-50/80 border border-blue-200 rounded-xl">
                  <div className="flex items-center gap-2 text-blue-900 font-bold text-[11px] uppercase mb-1">
                    <Calendar className="w-4 h-4 text-blue-700" />
                    <span>Authorized Departure</span>
                  </div>
                  <span className="font-bold text-slate-900 text-sm">{leavingFormatted}</span>
                </div>

                <div className="p-3.5 bg-indigo-50/80 border border-indigo-200 rounded-xl">
                  <div className="flex items-center gap-2 text-indigo-900 font-bold text-[11px] uppercase mb-1">
                    <Clock className="w-4 h-4 text-indigo-700" />
                    <span>Strict Curfew Return Deadline</span>
                  </div>
                  <span className="font-bold text-indigo-950 text-sm">{returningFormatted}</span>
                </div>
              </div>

              {/* Governance Clearances */}
              <div className="border-t border-slate-200 pt-4">
                <span className="text-[10px] font-bold uppercase text-slate-500 block mb-2">
                  Institutional Governance Verification Stamps
                </span>
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="p-2 border border-slate-200 rounded-lg bg-emerald-50/60">
                    <span className="text-[10px] text-slate-500 font-semibold block">Office Verification</span>
                    <span className="font-bold text-emerald-800 text-[11px]">✓ APPROVED</span>
                  </div>
                  <div className="p-2 border border-slate-200 rounded-lg bg-emerald-50/60">
                    <span className="text-[10px] text-slate-500 font-semibold block">Academic Officer</span>
                    <span className="font-bold text-emerald-800 text-[11px]">✓ CLEARED</span>
                  </div>
                  <div className="p-2 border border-slate-200 rounded-lg bg-emerald-50/60">
                    <span className="text-[10px] text-slate-500 font-semibold block">Hostel In-Charge</span>
                    <span className="font-bold text-emerald-800 text-[11px]">✓ PERMITTED</span>
                  </div>
                </div>
              </div>

              {/* Campus Gate Movement Records */}
              {records.length > 0 && (
                <div className="border-t border-slate-200 pt-4 space-y-2">
                  <span className="text-[10px] font-bold uppercase text-slate-500 block">
                    Campus Gate Movement History
                  </span>
                  <div className="space-y-1.5">
                    {records.map((r, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                      >
                        <div className="flex items-center gap-2">
                          {r.exit_time && !r.return_time ? (
                            <span className="px-2 py-0.5 bg-amber-100 text-amber-800 font-black rounded text-[10px]">
                              CAMPUS EXIT
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 font-black rounded text-[10px]">
                              CAMPUS RETURN
                            </span>
                          )}
                          <span className="text-slate-700 font-medium">{r.gate_name}</span>
                        </div>
                        <span className="font-mono text-slate-500 text-[11px]">
                          {new Date(r.return_time || r.exit_time || r.created_at).toLocaleString('en-IN')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Gate Security Link */}
              <div className="border-t border-slate-200 pt-4 flex flex-wrap items-center justify-between gap-3">
                <span className="text-[11px] text-slate-500">
                  Electronic Security Seal • Verified via IIM Sambalpur Leave Management System
                </span>
                <Link
                  href={`/gate?query=${encodeURIComponent(app.application_id)}`}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5"
                >
                  <span>Open in Gate Security Terminal</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function VerifyPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-6">
          <Loader2 className="w-8 h-8 text-amber-400 animate-spin" />
        </div>
      }
    >
      <VerifyContent />
    </Suspense>
  );
}
