'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { LeaveApplication } from '@/lib/types';
import LeaveApplicationForm from '@/components/student/LeaveApplicationForm';
import ActiveApplicationCard from '@/components/student/ActiveApplicationCard';
import PreviousLeaveHistoryTable from '@/components/student/PreviousLeaveHistoryTable';
import PrintableOutpassSlip from '@/components/student/PrintableOutpassSlip';
import {
  Plus,
  Clock,
  CheckCircle2,
  GraduationCap,
  Loader2,
  RefreshCw,
  History,
  ShieldCheck,
} from 'lucide-react';

export default function StudentPage() {
  const { currentUser } = useAuth();
  const [applications, setApplications] = useState<LeaveApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [showApplyModal, setShowApplyModal] = useState(false);

  // Dedicated single-outpass print state to guarantee strictly 1 slip is printed
  const [printTargetApp, setPrintTargetApp] = useState<LeaveApplication | null>(null);
  const [printTargetQr, setPrintTargetQr] = useState<string | null>(null);

  const loadStudentApplications = useCallback(async () => {
    if (!currentUser?.id) return;
    try {
      setLoading(true);
      // Strict privacy: query strictly by the logged in student ID
      const res = await fetch(`/api/leave?student_id=${currentUser?.id}`);
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          const apps: LeaveApplication[] = data.applications || [];
          setApplications(apps);

          // If there is an active approved pass, pre-set it as the print target
          const approved = apps.find((a) => a.status === 'FINALLY_APPROVED' || a.status === 'HI_APPROVED');
          if (approved) {
            setPrintTargetApp(approved);
          }
        }
      }
    } catch (err) {
      console.error('Failed to load student applications:', err);
    } finally {
      setLoading(false);
    }
  }, [currentUser?.id]);

  useEffect(() => {
    loadStudentApplications();
  }, [loadStudentApplications]);

  // Handle printing ONLY the current/selected approved outpass
  const handlePrintOutpass = useCallback(async (app: LeaveApplication) => {
    setPrintTargetApp(app);
    try {
      const res = await fetch(`/api/leave/${app.application_id}`);
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.application) {
          setPrintTargetApp(data.application);
          if (data.application.qr_code_url) {
            setPrintTargetQr(data.application.qr_code_url);
          }
        }
      }
    } catch (err) {
      console.error('Failed to fetch outpass slip details for print:', err);
    }

    // Delay slightly to ensure React mounts only this slip in the DOM before opening the print spooler
    setTimeout(() => {
      window.print();
    }, 150);
  }, []);

  // Separate Active (in-flight or current approved) vs Previous History
  const inReviewApplications = applications.filter((a) =>
    [
      'SUBMITTED',
      'PARENT_EMAIL_PENDING',
      'OFFICE_VERIFICATION',
      'OFFICE_APPROVED',
      'AO_PENDING',
      'AO_APPROVED',
      'HOSTEL_INCHARGE_PENDING',
      'HI_PENDING',
    ].includes(a.status)
  );

  const approvedApplications = applications.filter(
    (a) => a.status === 'FINALLY_APPROVED' || a.status === 'HI_APPROVED'
  );
  const activeApproved = approvedApplications.length > 0 ? approvedApplications[0] : null;

  // Active outpass to show in the primary action view
  const activeApplications = inReviewApplications.length > 0
    ? inReviewApplications
    : activeApproved
    ? [activeApproved]
    : [];

  // Previous history comprises all non-active records (older approved, rejected, expired), sorted by submission date descending
  const activeIds = new Set(activeApplications.map((a) => a.id));
  const previousApplications = applications
    .filter((a) => !activeIds.has(a.id))
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  return (
    <>
      {/* SCREEN UI: Completely hidden during printing */}
      <div className="space-y-6 print:hidden">
        {/* Student Profile Card */}
        <div className="no-print bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-iim-navy text-white flex items-center justify-center font-bold text-xl shadow-md border-2 border-amber-500/30">
              <GraduationCap className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-slate-900">{currentUser?.full_name}</h2>
                <span className="text-xs bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded-full border border-blue-200">
                  {currentUser?.roll_number || currentUser?.username}
                </span>
                {currentUser?.batch && (
                  <span className="text-xs bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full border border-amber-200">
                    {currentUser.batch}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {currentUser?.programme || 'BS Program'} • {currentUser?.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={loadStudentApplications}
              disabled={loading}
              className="p-2.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition border border-slate-200"
              title="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            <button
              onClick={() => setShowApplyModal(true)}
              className="px-5 py-2.5 bg-iim-navy hover:bg-blue-900 text-white text-xs font-bold rounded-xl transition flex items-center gap-2 shadow-md hover:shadow-lg"
            >
              <Plus className="w-4 h-4" />
              Apply for Leave
            </button>
          </div>
        </div>

        {/* Application Form Drawer */}
        {showApplyModal && (
          <div className="no-print animate-in fade-in duration-200">
            <LeaveApplicationForm
              onSuccess={() => {
                setShowApplyModal(false);
                loadStudentApplications();
              }}
              onCancel={() => setShowApplyModal(false)}
            />
          </div>
        )}

        {/* SECTION 1: MY ACTIVE APPLICATION / APPROVED GATE PASS */}
        <div className="space-y-4 no-print">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-amber-600" />
              <h3 className="text-base font-bold text-slate-900">
                {activeApproved && inReviewApplications.length === 0
                  ? 'My Active Campus Outpass & Digital Gate Pass'
                  : 'My Active Leave Application'}
              </h3>
            </div>
            <span className="text-xs font-semibold text-slate-500">
              {activeApplications.length > 0
                ? activeApproved && inReviewApplications.length === 0
                  ? 'Approved & Ready for Gate Movement'
                  : 'Under Institutional Review'
                : 'None in progress'}
            </span>
          </div>

          {loading ? (
            <div className="p-8 bg-white rounded-2xl border border-slate-200 text-center">
              <Loader2 className="w-6 h-6 text-iim-navy animate-spin mx-auto mb-2" />
              <span className="text-xs text-slate-500">Loading your applications...</span>
            </div>
          ) : activeApplications.length === 0 ? (
            <div className="p-8 bg-white rounded-2xl border border-dashed border-slate-300 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-slate-300 mx-auto" />
              <h4 className="text-sm font-bold text-slate-700">No Active Leave Applications</h4>
              <p className="text-xs text-slate-500">
                You do not have any pending leave requests or active campus outpasses.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {activeApplications.map((app) => (
                <ActiveApplicationCard
                  key={app.id}
                  application={app}
                  onRefresh={loadStudentApplications}
                  onPrint={handlePrintOutpass}
                />
              ))}
            </div>
          )}
        </div>

        {/* SECTION 2: MY PREVIOUS LEAVE HISTORY (COMPACT TABULAR VIEW) */}
        <div className="space-y-4 pt-4 no-print">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <History className="w-5 h-5 text-slate-700" />
              <h3 className="text-base font-bold text-slate-900">My Previous Leave History</h3>
            </div>
            <span className="text-xs text-slate-500">{previousApplications.length} records</span>
          </div>

          <PreviousLeaveHistoryTable
            applications={previousApplications}
            onRefresh={loadStudentApplications}
            onPrint={handlePrintOutpass}
          />
        </div>
      </div>

      {/* PRINT SLIP: ONLY THIS EXACT APPLICATION RENDERS ON PRINT */}
      {printTargetApp && (
        <PrintableOutpassSlip
          application={printTargetApp}
          qrCodeUrl={printTargetQr}
        />
      )}
    </>
  );
}
