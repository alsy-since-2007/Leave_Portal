'use client';

import React, { useState, useEffect } from 'react';
import { FullLeaveApplicationDetails, LeaveApplication } from '@/lib/types';
import StatusBadge from '@/components/common/StatusBadge';
import StageProgressTracker from '@/components/common/StageProgressTracker';
import SimulateParentEmailModal from './SimulateParentEmailModal';
import {
  Calendar,
  Clock,
  MapPin,
  FileText,
  Mail,
  QrCode,
  Download,
  AlertOctagon,
  Sparkles,
  Printer,
  Eye,
  ExternalLink,
  BookOpen,
} from 'lucide-react';
import OutpassPreviewModal from './OutpassPreviewModal';

interface ActiveApplicationCardProps {
  application: LeaveApplication;
  onRefresh: () => void;
  onPrint?: (app: LeaveApplication) => void;
}

export default function ActiveApplicationCard({ application, onRefresh, onPrint }: ActiveApplicationCardProps) {
  const [details, setDetails] = useState<FullLeaveApplicationDetails | null>(null);
  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null);
  const [showSimulateModal, setShowSimulateModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function fetchFullDetails() {
      try {
        setLoading(true);
        const res = await fetch(`/api/leave/${application.application_id}`);
        if (res.ok) {
          const data = await res.json();
          if (data.success && data.application) {
            setDetails(data.application);
            if (data.application.qr_code_url) {
              setQrCodeUrl(data.application.qr_code_url);
            }
          }
        }
      } catch (err) {
        console.error('Failed to fetch full application details:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchFullDetails();
  }, [application.application_id]);

  const leavingFormatted = new Date(application.leaving_date).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  const returningFormatted = new Date(application.returning_date).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const isApproved = application.status === 'FINALLY_APPROVED';
  const isRejected = application.status === 'REJECTED';
  const isPendingParent = application.status === 'PARENT_EMAIL_PENDING';

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
      {/* Top Application Bar */}
      <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="bg-iim-navy text-white px-3 py-1 rounded-lg font-mono font-bold text-sm shadow-sm">
            {application.application_id}
          </div>
          <div>
            <span className="text-xs text-slate-500 block">
              Applied on {new Date(application.created_at).toLocaleDateString('en-IN')}
            </span>
          </div>
        </div>
        <StatusBadge status={application.status} size="md" />
      </div>

      <div className="p-6 space-y-6">
        {/* Progress Tracker */}
        <StageProgressTracker
          status={application.status}
          rejectionAuthority={application.rejection_authority}
          rejectionReason={application.rejection_reason}
        />

        {/* Rejection Banner */}
        {isRejected && (
          <div className="p-4 bg-red-50 border-l-4 border-red-600 rounded-r-xl">
            <div className="flex items-center gap-2 text-red-800 font-bold text-sm mb-1">
              <AlertOctagon className="w-5 h-5 text-red-600" />
              <span>Application Rejected by {application.rejection_authority}</span>
            </div>
            <p className="text-xs text-red-700 leading-relaxed pl-7">
              <span className="font-semibold">Reason:</span> {application.rejection_reason}
            </p>
          </div>
        )}

        {/* Pending Parent Action Banner */}
        {isPendingParent && (
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div className="text-xs text-amber-900">
                <span className="font-bold block text-sm">Parent Consent Confirmation Awaiting</span>
                An automatic notification email has been dispatched to{' '}
                <strong className="font-semibold">{application.parent_email}</strong>. Once your parent
                replies, the AI verifier will process their consent.
              </div>
            </div>
            <button
              onClick={() => setShowSimulateModal(true)}
              className="px-4 py-2 text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-lg transition flex items-center gap-1.5 shadow-sm whitespace-nowrap self-start sm:self-auto"
            >
              <Sparkles className="w-4 h-4" />
              Simulate Parent Email (AI Test)
            </button>
          </div>
        )}

        {/* Approved QR Gate Pass View */}
        {isApproved && (
          <div className="p-5 bg-gradient-to-br from-emerald-50 via-teal-50 to-emerald-100/50 border-2 border-emerald-500 rounded-2xl shadow-inner">
            <div className="flex flex-col md:flex-row items-center gap-6">
              {/* QR Display */}
              <div className="bg-white p-3 rounded-xl border border-emerald-300 shadow-md flex flex-col items-center">
                {qrCodeUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={qrCodeUrl}
                    alt="Digital Gate Pass QR"
                    className="w-44 h-44 object-contain rounded-lg"
                  />
                ) : (
                  <div className="w-44 h-44 flex items-center justify-center bg-slate-100 rounded-lg">
                    <QrCode className="w-16 h-16 text-slate-400 animate-pulse" />
                  </div>
                )}
                <span className="text-[10px] font-mono text-emerald-800 mt-2 font-bold tracking-wider">
                  SCAN AT CAMPUS GATE
                </span>
              </div>

              {/* Pass Details */}
              <div className="flex-1 space-y-3 text-center md:text-left">
                <div className="inline-flex items-center gap-1.5 bg-emerald-600 text-white text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider">
                  <span>Digital Gate Pass Active</span>
                </div>
                <h3 className="text-xl font-black text-slate-900 leading-tight">
                  {application.student_name}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700">
                  <div>
                    <span className="text-slate-500 block">Roll Number:</span>
                    <span className="font-bold">{application.roll_number}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Destination:</span>
                    <span className="font-bold">{application.destination}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Valid Departure:</span>
                    <span className="font-semibold text-emerald-800">{leavingFormatted}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Strict Return Curfew:</span>
                    <span className="font-semibold text-emerald-800">{returningFormatted}</span>
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap gap-2 justify-center md:justify-start">
                  <button
                    onClick={() => {
                      if (onPrint) {
                        onPrint(details || application);
                      } else {
                        window.print();
                      }
                    }}
                    className="px-3.5 py-1.5 bg-iim-navy hover:bg-blue-900 text-white rounded-lg text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Print Outpass Slip
                  </button>

                  <button
                    onClick={() => setShowPreviewModal(true)}
                    className="px-3.5 py-1.5 bg-white text-slate-800 border border-slate-300 hover:bg-slate-50 rounded-lg text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Preview Slip
                  </button>

                  <a
                    href={`/verify?id=${encodeURIComponent(application.application_id)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-1.5 bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100 rounded-lg text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Verify QR Code
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Leave Metadata Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-slate-100 text-xs">
          <div className="flex items-start gap-2.5">
            <MapPin className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
            <div>
              <span className="text-slate-500 block">Destination</span>
              <span className="font-bold text-slate-800">{application.destination}</span>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Calendar className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
            <div>
              <span className="text-slate-500 block">Leaving Campus</span>
              <span className="font-bold text-slate-800">{leavingFormatted}</span>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Clock className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
            <div>
              <span className="text-slate-500 block">Returning Campus</span>
              <span className="font-bold text-slate-800">{returningFormatted}</span>
            </div>
          </div>
        </div>

        {/* Purpose / Reason */}
        <div className="p-3.5 bg-slate-50 rounded-xl text-xs">
          <span className="font-bold text-slate-700 block mb-1">Stated Purpose:</span>
          <p className="text-slate-600 leading-relaxed">{application.reason}</p>
        </div>

        {/* Missed Classes Accordion */}
        {application.misses_classes && application.classes_missed.length > 0 && (
          <div className="border border-purple-100 bg-purple-50/50 rounded-xl p-4">
            <div className="flex items-center gap-2 text-xs font-bold text-purple-900 mb-2.5">
              <BookOpen className="w-4 h-4 text-purple-700" />
              <span>Academic Lectures Missed ({application.classes_missed.length} Sessions)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {application.classes_missed.map((cls, idx) => (
                <div
                  key={idx}
                  className="bg-white p-2.5 rounded-lg border border-purple-200 text-xs flex justify-between items-center"
                >
                  <span className="font-bold text-slate-800">{cls.course_name}</span>
                  <span className="text-slate-500">
                    {cls.date} at {cls.time}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* AI Email Verification Result Badge if present */}
        {details?.email_verification && (
          <div className="p-3 bg-blue-50/60 border border-blue-200 rounded-xl flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-600" />
              <span className="font-bold text-blue-900">Google Gemini AI Verification:</span>
              <span className="text-slate-600">
                Extracted from {details.parent_email_record?.sender_email || application.parent_email}
              </span>
            </div>
            <span
              className={`font-bold px-2 py-0.5 rounded ${
                details.email_verification.overall_match
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              {details.email_verification.overall_match ? '✓ ALL PARAMETERS MATCHED' : '⚠️ DISCREPANCY'}
            </span>
          </div>
        )}
      </div>

      {/* Simulate Modal */}
      {showSimulateModal && (
        <SimulateParentEmailModal
          isOpen={showSimulateModal}
          onClose={() => setShowSimulateModal(false)}
          application={application}
          onProcessed={() => {
            onRefresh();
          }}
        />
      )}

      {/* Outpass Slip Preview Modal */}
      {showPreviewModal && (
        <OutpassPreviewModal
          isOpen={showPreviewModal}
          onClose={() => setShowPreviewModal(false)}
          application={details || application}
          qrCodeUrl={qrCodeUrl}
        />
      )}
    </div>
  );
}
