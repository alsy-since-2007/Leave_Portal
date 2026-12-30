'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { LeaveApplication } from '@/lib/types';
import StatusBadge from '@/components/common/StatusBadge';
import RejectionModal from '@/components/common/RejectionModal';
import {
  Home,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Loader2,
  ShieldCheck,
  QrCode,
  History,
} from 'lucide-react';

export default function HostelInChargePage() {
  const { currentUser, showToast } = useAuth();
  const [applications, setApplications] = useState<LeaveApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [rejectingApp, setRejectingApp] = useState<LeaveApplication | null>(null);

  const loadHostelQueue = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/leave');
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setApplications(data.applications || []);
        }
      }
    } catch (err) {
      console.error('Failed to load Hostel In-Charge queue:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHostelQueue();
  }, [loadHostelQueue]);

  const handleApprove = async (applicationId: string) => {
    try {
      setActionLoading(true);
      const res = await fetch('/api/leave/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          application_id: applicationId,
          action: 'APPROVE',
          user_role: 'HOSTEL_INCHARGE',
          user_id: currentUser?.id,
          user_name: currentUser?.full_name,
          comments: 'Hostel night-out permitted. Curfew return check recorded. Digital Gate Pass Issued.',
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to approve leave application');
      }

      showToast(
        `Application ${applicationId} FINALLY APPROVED! QR Gate Pass generated and dispatched to student email.`,
        'success'
      );
      loadHostelQueue();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Approval failed', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectConfirm = async (reason: string) => {
    if (!rejectingApp) return;

    const res = await fetch('/api/leave/action', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        application_id: rejectingApp.application_id,
        action: 'REJECT',
        user_role: 'HOSTEL_INCHARGE',
        user_id: currentUser?.id,
        user_name: currentUser?.full_name,
        rejection_reason: reason,
      }),
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || 'Failed to reject application');
    }

    showToast(`Application ${rejectingApp.application_id} rejected by Hostel In-Charge.`, 'info');
    setRejectingApp(null);
    loadHostelQueue();
  };

  const pendingHostel = applications.filter(
    (a) => a.status === 'HI_PENDING' || a.status === 'HOSTEL_INCHARGE_PENDING'
  );

  const processedHostel = applications
    .filter((a) => ['FINALLY_APPROVED', 'HI_APPROVED', 'REJECTED', 'EXPIRED'].includes(a.status))
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  return (
    <div className="space-y-8">
      {/* Hostel In-Charge Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-bold text-xl shadow-md border-2 border-indigo-300">
            <Home className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-slate-900">Hostel In-Charge Desk</h2>
              <span className="text-xs bg-indigo-100 text-indigo-800 font-bold px-2 py-0.5 rounded-full border border-indigo-200">
                HOSTEL IN-CHARGE
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Hostel Night-Out Clearance • Curfew Return Validation • Final Gate Pass Activation
            </p>
          </div>
        </div>

        <button
          onClick={loadHostelQueue}
          disabled={loading}
          className="p-2.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition border border-slate-200 self-start md:self-auto flex items-center gap-2 text-xs font-semibold"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Queue</span>
        </button>
      </div>

      {/* Hostel In-Charge Queue */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">
            Pending Final Hostel Approval ({pendingHostel.length})
          </h3>
          <span className="text-xs text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full border border-indigo-200 font-semibold">
            Cleared by Office & AO
          </span>
        </div>

        {pendingHostel.length === 0 ? (
          <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center space-y-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
            <h4 className="text-sm font-bold text-slate-800">All Hostel Clearances Processed</h4>
            <p className="text-xs text-slate-500">
              No leave applications currently awaiting hostel curfew authorization.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {pendingHostel.map((app) => (
              <div
                key={app.id}
                className="bg-white rounded-2xl border-2 border-indigo-200 p-6 shadow-sm space-y-4 hover:shadow-md transition-shadow"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-indigo-900 text-sm bg-indigo-50 px-2.5 py-1 rounded border border-indigo-200">
                      {app.application_id}
                    </span>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">{app.student_name}</h4>
                      <span className="text-xs text-slate-500">
                        Roll: <span className="font-mono font-semibold">{app.roll_number}</span> • Emergency Phone: {app.parent_phone}
                      </span>
                    </div>
                  </div>
                  <StatusBadge status={app.status} size="sm" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 block">Leaving Campus</span>
                    <span className="font-semibold text-slate-800">
                      {new Date(app.leaving_date).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Curfew Return Deadline</span>
                    <span className="font-semibold text-indigo-900 font-bold">
                      {new Date(app.returning_date).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Duration</span>
                    <span className="font-semibold text-slate-800">
                      {app.duration_days !== undefined
                        ? `${app.duration_days}d ${app.duration_hours || 0}h`
                        : 'Calculated on exit'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Destination</span>
                    <span className="font-semibold text-slate-800">{app.destination}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Parent Contact</span>
                    <span className="font-semibold text-slate-800">{app.parent_name}</span>
                  </div>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-xl text-xs text-slate-700">
                  <span className="font-bold text-slate-800">Travel Reason:</span> {app.reason}
                </div>

                <div className="p-3 bg-indigo-50/60 border border-indigo-200 rounded-xl text-xs text-indigo-900 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                  <span>
                    Upon your approval, this leave status will become <strong>FINALLY_APPROVED</strong> and the student&apos;s
                    dynamic <strong>QR Gate Pass</strong> will become active for security scanning.
                  </span>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    disabled={actionLoading}
                    onClick={() => setRejectingApp(app)}
                    className="px-4 py-2.5 text-xs font-bold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-xl transition flex items-center gap-1.5"
                  >
                    <XCircle className="w-4 h-4" />
                    Reject Hostel Leave
                  </button>

                  <button
                    type="button"
                    disabled={actionLoading}
                    onClick={() => handleApprove(app.application_id)}
                    className="px-6 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition flex items-center gap-2 shadow-md disabled:opacity-50"
                  >
                    {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <QrCode className="w-4 h-4" />}
                    Final Approval & Issue QR Gate Pass
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Hostel Processed History */}
      <div className="space-y-4 pt-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-slate-700" />
            <h3 className="text-base font-bold text-slate-900">
              Hostel Cleared & Processed Outpasses ({processedHostel.length})
            </h3>
          </div>
          <span className="text-xs text-slate-500 font-medium">Historical records</span>
        </div>

        {processedHostel.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl border border-dashed border-slate-200 text-center text-xs text-slate-500">
            No previously processed outpasses recorded.
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
                  <tr>
                    <th className="py-3 px-4">Application ID</th>
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Leaving Date</th>
                    <th className="py-3 px-4">Return Date</th>
                    <th className="py-3 px-4">Duration</th>
                    <th className="py-3 px-4">Destination</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {processedHostel.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-indigo-900">{item.application_id}</td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900">{item.student_name}</div>
                        <div className="text-[11px] text-slate-500 font-mono">{item.roll_number}</div>
                      </td>
                      <td className="py-3 px-4 text-slate-600">{new Date(item.leaving_date).toLocaleDateString('en-IN')}</td>
                      <td className="py-3 px-4 text-slate-600">{new Date(item.returning_date).toLocaleDateString('en-IN')}</td>
                      <td className="py-3 px-4 font-semibold text-slate-800">
                        {item.duration_days !== undefined
                          ? `${item.duration_days}d ${item.duration_hours || 0}h`
                          : 'N/A'}
                      </td>
                      <td className="py-3 px-4">{item.destination}</td>
                      <td className="py-3 px-4">
                        <StatusBadge status={item.status} size="sm" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Mandatory Rejection Modal */}
      {rejectingApp && (
        <RejectionModal
          isOpen={Boolean(rejectingApp)}
          onClose={() => setRejectingApp(null)}
          onConfirm={handleRejectConfirm}
          applicationId={rejectingApp.application_id}
          studentName={rejectingApp.student_name}
          authorityName="Hostel In-Charge"
        />
      )}
    </div>
  );
}
