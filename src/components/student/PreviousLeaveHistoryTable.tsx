'use client';

import React, { useState } from 'react';
import { LeaveApplication } from '@/lib/types';
import StatusBadge from '@/components/common/StatusBadge';
import OutpassPreviewModal from './OutpassPreviewModal';
import {
  Calendar,
  Clock,
  MapPin,
  Eye,
  FileText,
  AlertOctagon,
  Printer,
  ExternalLink,
} from 'lucide-react';

interface PreviousLeaveHistoryTableProps {
  applications: LeaveApplication[];
  onRefresh: () => void;
  onPrint?: (app: LeaveApplication) => void;
}

export default function PreviousLeaveHistoryTable({
  applications,
  onRefresh,
  onPrint,
}: PreviousLeaveHistoryTableProps) {
  const [selectedApp, setSelectedApp] = useState<LeaveApplication | null>(null);
  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);

  const handleOpenSlip = async (app: LeaveApplication) => {
    setSelectedApp(app);
    try {
      const res = await fetch(`/api/leave/${app.application_id}`);
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.application) {
          setSelectedApp(data.application);
          setQrCodeUrl(data.application.qr_code_url || null);
        }
      }
    } catch {
      // Fallback to app
    }
    setShowModal(true);
  };

  if (applications.length === 0) {
    return (
      <div className="no-print p-8 bg-white rounded-2xl border border-slate-200 text-center text-xs text-slate-400">
        No previous leave history recorded for your profile.
      </div>
    );
  }

  return (
    <div className="no-print bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-700">
          <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            <tr>
              <th className="px-5 py-3.5">Reference ID</th>
              <th className="px-5 py-3.5">Applied Date</th>
              <th className="px-5 py-3.5">Destination</th>
              <th className="px-5 py-3.5">Duration</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {applications.map((app) => {
              const leavingStr = new Date(app.leaving_date).toLocaleString('en-IN', {
                dateStyle: 'short',
                timeStyle: 'short',
              });
              const returningStr = new Date(app.returning_date).toLocaleString('en-IN', {
                dateStyle: 'short',
                timeStyle: 'short',
              });

              return (
                <tr key={app.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-5 py-3.5 font-mono font-bold text-iim-navy">
                    {app.application_id}
                  </td>
                  <td className="px-5 py-3.5 text-slate-500">
                    {new Date(app.created_at).toLocaleDateString('en-IN')}
                  </td>
                  <td className="px-5 py-3.5 font-medium text-slate-900 max-w-[200px] truncate">
                    {app.destination}
                  </td>
                  <td className="px-5 py-3.5 text-slate-600">
                    <div>
                      <span className="font-semibold text-slate-800">{leavingStr}</span>
                      <span className="text-slate-400 mx-1">→</span>
                      <span className="font-semibold text-slate-800">{returningStr}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={app.status} size="sm" />
                    {app.status === 'REJECTED' && app.rejection_reason && (
                      <p className="text-[10px] text-red-600 mt-1 max-w-[220px] truncate">
                        Reason: {app.rejection_reason}
                      </p>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {app.status === 'FINALLY_APPROVED' && (
                        <>
                          <button
                            onClick={() => handleOpenSlip(app)}
                            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-bold text-[11px] transition flex items-center gap-1"
                            title="Preview Outpass Slip"
                          >
                            <Eye className="w-3 h-3" />
                            <span>View Slip</span>
                          </button>
                          {onPrint && (
                            <button
                              onClick={() => onPrint(app)}
                              className="px-3 py-1.5 bg-iim-navy hover:bg-blue-900 text-white rounded-lg font-bold text-[11px] transition flex items-center gap-1"
                              title="Print Outpass Slip"
                            >
                              <Printer className="w-3 h-3" />
                              <span>Print</span>
                            </button>
                          )}
                        </>
                      )}
                      {app.status !== 'FINALLY_APPROVED' && (
                        <span className="text-slate-400 text-[11px] italic">Archived</span>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Slip Modal */}
      {showModal && selectedApp && (
        <OutpassPreviewModal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          application={selectedApp}
          qrCodeUrl={qrCodeUrl}
        />
      )}
    </div>
  );
}
