'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { FullLeaveApplicationDetails, LeaveApplication } from '@/lib/types';
import StatusBadge from '@/components/common/StatusBadge';
import AIComparisonTable from '@/components/office/AIComparisonTable';
import RejectionModal from '@/components/common/RejectionModal';
import Modal from '@/components/common/Modal';
import {
  Building2,
  CheckCircle2,
  XCircle,
  Sparkles,
  RefreshCw,
  Loader2,
  Eye,
  Calendar,
  Clock,
  Phone,
  User,
  AlertCircle,
  FileCheck,
  Filter,
  History,
} from 'lucide-react';

export default function OfficePage() {
  const { currentUser, showToast } = useAuth();
  const [applications, setApplications] = useState<LeaveApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState<FullLeaveApplicationDetails | null>(null);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [rejectingApp, setRejectingApp] = useState<LeaveApplication | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const officeDept = currentUser?.office_department || 'DSAI';

  const loadOfficeQueue = useCallback(async () => {
    try {
      setLoading(true);
      // Filter by office department assigned
      const filterParam = officeDept !== 'ALL' ? `?assigned_office=${officeDept}` : '';
      const res = await fetch(`/api/leave${filterParam}`);
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setApplications(data.applications || []);
        }
      }
    } catch (err) {
      console.error('Failed to load office queue:', err);
    } finally {
      setLoading(false);
    }
  }, [officeDept]);

  useEffect(() => {
    loadOfficeQueue();
  }, [loadOfficeQueue]);

  const openReview = async (app: LeaveApplication) => {
    try {
      setActionLoading(true);
      const res = await fetch(`/api/leave/${app.application_id}`);
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setSelectedApp(data.application);
          setShowReviewModal(true);
        }
      }
    } catch (err) {
      console.error('Failed to load application details for review:', err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleApprove = async (applicationId: string) => {
    try {
      setActionLoading(true);
      const res = await fetch('/api/leave/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          application_id: applicationId,
          action: 'APPROVE',
          user_role: 'OFFICE',
          user_id: currentUser?.id,
          user_name: currentUser?.full_name,
          comments: `Approved by Office (${officeDept}). Verified parent contact and travel dates. Forwarded to AO.`,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to approve application');
      }

      showToast(`Application ${applicationId} approved and forwarded to Academic Officer!`, 'success');
      setShowReviewModal(false);
      loadOfficeQueue();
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
        user_role: 'OFFICE',
        user_id: currentUser?.id,
        user_name: currentUser?.full_name,
        rejection_reason: reason,
      }),
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || 'Failed to reject application');
    }

    showToast(`Application ${rejectingApp.application_id} rejected. Student notified.`, 'info');
    setRejectingApp(null);
    setShowReviewModal(false);
    loadOfficeQueue();
  };

  // Applications currently pending Office Review
  const pendingOffice = applications.filter((a) =>
    ['OFFICE_VERIFICATION', 'PARENT_EMAIL_PENDING'].includes(a.status)
  );

  const processedOffice = applications
    .filter((a) =>
      [
        'OFFICE_APPROVED',
        'AO_PENDING',
        'AO_APPROVED',
        'HOSTEL_INCHARGE_PENDING',
        'HI_PENDING',
        'FINALLY_APPROVED',
        'HI_APPROVED',
        'REJECTED',
        'EXPIRED',
      ].includes(a.status)
    )
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  return (
    <div className="space-y-8">
      {/* Office Header with Batch Stream Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-amber-600 text-white flex items-center justify-center font-bold text-xl shadow-md border-2 border-amber-300">
            <Building2 className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-slate-900">
                Administrative Office Desk ({officeDept} Stream)
              </h2>
              <span className="text-xs bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full border border-amber-200">
                OFFICE - {officeDept}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Assigned Batches:{' '}
              <strong className="text-slate-800">
                {officeDept === 'DSAI'
                  ? 'BS - DSAI 1 & BS - DSAI 2'
                  : officeDept === 'MPP'
                  ? 'BS - MPP 1 & BS - MPP 2'
                  : 'All Batches'}
              </strong>
            </p>
          </div>
        </div>

        <button
          onClick={loadOfficeQueue}
          disabled={loading}
          className="p-2.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition border border-slate-200 self-start md:self-auto flex items-center gap-2 text-xs font-semibold"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Queue</span>
        </button>
      </div>

      {/* Verification Queue for this Office Stream */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-amber-600" />
            <h3 className="text-base font-bold text-slate-900">
              Applications Awaiting Office Review ({pendingOffice.length})
            </h3>
          </div>
          <span className="text-xs font-semibold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
            {officeDept} Batch Applications Only
          </span>
        </div>

        {loading ? (
          <div className="p-12 bg-white rounded-2xl border border-slate-200 text-center">
            <Loader2 className="w-6 h-6 text-iim-navy animate-spin mx-auto mb-2" />
            <span className="text-xs text-slate-500">Loading office queue...</span>
          </div>
        ) : pendingOffice.length === 0 ? (
          <div className="bg-white p-12 rounded-2xl border border-dashed border-slate-300 text-center space-y-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
            <h4 className="text-sm font-bold text-slate-800">No Pending Applications for Office {officeDept}</h4>
            <p className="text-xs text-slate-500">
              All student leave applications for your assigned batches have been processed.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {pendingOffice.map((app) => (
              <div
                key={app.id}
                className="bg-white rounded-2xl border-2 border-amber-200 p-6 shadow-sm hover:shadow-md transition-shadow space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-iim-navy text-sm bg-blue-50 px-2.5 py-1 rounded border border-blue-200">
                      {app.application_id}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-slate-900">{app.student_name}</h4>
                        <span className="text-[11px] font-bold px-2 py-0.2 bg-amber-100 text-amber-900 rounded">
                          {app.batch}
                        </span>
                      </div>
                      <span className="text-xs text-slate-500">
                        Roll: <span className="font-mono font-semibold">{app.roll_number}</span> • Destination: {app.destination}
                      </span>
                    </div>
                  </div>
                  <StatusBadge status={app.status} size="sm" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 block">Departure Window</span>
                    <span className="font-semibold text-slate-800">
                      {new Date(app.leaving_date).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Expected Return</span>
                    <span className="font-semibold text-slate-800">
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
                    <span className="text-slate-400 block">Parent Name</span>
                    <span className="font-semibold text-slate-800">{app.parent_name}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Parent Phone Contact</span>
                    <span className="font-semibold text-emerald-800 flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-emerald-600" />
                      {app.parent_phone}
                    </span>
                  </div>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-700">
                  <span className="font-bold">Student Reason:</span> {app.reason}
                </div>

                {/* Optional Parent Email AI Extraction Indicator */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <span className="text-xs text-slate-600">
                    Parent Email: <code className="font-mono text-blue-700">{app.parent_email}</code>
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openReview(app)}
                      className="px-4 py-2 bg-iim-navy hover:bg-blue-900 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Review & Decide
                    </button>
                    <button
                      onClick={() => setRejectingApp(app)}
                      className="px-3 py-2 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-xl text-xs font-bold transition"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Office Processed & Forwarded History */}
      <div className="space-y-4 pt-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-slate-700" />
            <h3 className="text-base font-bold text-slate-900">
              Office Processed & Forwarded Applications ({processedOffice.length})
            </h3>
          </div>
          <span className="text-xs text-slate-500 font-medium">Historical records for {officeDept}</span>
        </div>

        {processedOffice.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl border border-dashed border-slate-200 text-center text-xs text-slate-500">
            No previously processed applications for this office desk.
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
                  <tr>
                    <th className="py-3 px-4">Application ID</th>
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Batch</th>
                    <th className="py-3 px-4">Leaving Date</th>
                    <th className="py-3 px-4">Return Date</th>
                    <th className="py-3 px-4">Duration</th>
                    <th className="py-3 px-4">Destination</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {processedOffice.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-iim-navy">{item.application_id}</td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900">{item.student_name}</div>
                        <div className="text-[11px] text-slate-500 font-mono">{item.roll_number}</div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                          {item.batch}
                        </span>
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

      {/* Review Modal */}
      {showReviewModal && selectedApp && (
        <Modal
          isOpen={showReviewModal}
          onClose={() => setShowReviewModal(false)}
          title={`Office Review: ${selectedApp.student_name} (${selectedApp.application_id}) - ${selectedApp.batch}`}
          maxWidth="3xl"
        >
          <div className="space-y-6">
            {/* Student & Parent Info */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <span className="text-slate-400 block">Student</span>
                  <span className="font-bold text-slate-900">{selectedApp.student_name}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Batch</span>
                  <span className="font-bold text-amber-800">{selectedApp.batch}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Parent Name</span>
                  <span className="font-bold text-slate-900">{selectedApp.parent_name}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Parent Phone</span>
                  <span className="font-bold text-emerald-800">{selectedApp.parent_phone}</span>
                </div>
              </div>
            </div>

            {/* Optional AI Comparison Table if parent email was received */}
            {selectedApp.email_verification ? (
              <AIComparisonTable application={selectedApp} />
            ) : (
              <div className="p-4 bg-blue-50/70 border border-blue-200 rounded-xl text-xs text-blue-900 flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="leading-relaxed">
                  <strong>Optional AI Verification Notice:</strong> No parent confirmation email was received for this application yet.
                  As per institutional policy, parent email verification is <strong>optional</strong> and does not block the workflow.
                  Office staff may verify parental consent via phone ({selectedApp.parent_phone}) and proceed to approve.
                </div>
              </div>
            )}

            {/* Missed Classes Note */}
            {selectedApp.misses_classes && (
              <div className="p-4 bg-purple-50 border border-purple-200 rounded-xl text-xs space-y-2">
                <span className="font-bold text-purple-900 block">
                  Student reported lecture absence ({selectedApp.classes_missed.length} sessions).
                </span>
                <p className="text-purple-800">
                  Upon your approval, this request will be automatically forwarded to the Academic Officer (AO) for course attendance clearance.
                </p>
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setRejectingApp(selectedApp)}
                disabled={actionLoading}
                className="w-full sm:w-auto px-5 py-2.5 text-xs font-bold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-xl transition flex items-center justify-center gap-1.5"
              >
                <XCircle className="w-4 h-4" />
                Reject Application
              </button>

              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => setShowReviewModal(false)}
                  className="px-4 py-2.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition"
                >
                  Close
                </button>
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => handleApprove(selectedApp.application_id)}
                  className="px-6 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition flex items-center justify-center gap-2 shadow-md disabled:opacity-50"
                >
                  {actionLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <FileCheck className="w-4 h-4" />
                  )}
                  Approve & Forward to AO
                </button>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Mandatory Rejection Modal */}
      {rejectingApp && (
        <RejectionModal
          isOpen={Boolean(rejectingApp)}
          onClose={() => setRejectingApp(null)}
          onConfirm={handleRejectConfirm}
          applicationId={rejectingApp.application_id}
          studentName={rejectingApp.student_name}
          authorityName={`Administrative Office (${officeDept})`}
        />
      )}
    </div>
  );
}
