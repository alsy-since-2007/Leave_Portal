'use client';

import React from 'react';
import { LeaveApplication } from '@/lib/types';
import PrintableOutpassSlip from './PrintableOutpassSlip';
import { X, Printer, ShieldCheck, CheckCircle2, QrCode } from 'lucide-react';

interface OutpassPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  application: LeaveApplication;
  qrCodeUrl?: string | null;
}

export default function OutpassPreviewModal({
  isOpen,
  onClose,
  application,
  qrCodeUrl,
}: OutpassPreviewModalProps) {
  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Action Header - Hidden on print */}
        <div className="no-print bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-black">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider">
                Campus Outpass Slip Preview
              </h3>
              <p className="text-[11px] text-slate-400 font-mono">
                Reference: {application.application_id}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded-xl transition flex items-center gap-2 shadow-sm"
            >
              <Printer className="w-4 h-4" />
              Print Outpass Slip
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white rounded-lg transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body: Scrollable on screen preview */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-100 flex justify-center">
          <div className="w-full max-w-3xl bg-white p-8 rounded-2xl shadow-lg border-2 border-slate-200 space-y-6">
            {/* Institutional Header */}
            <div className="border-b-2 border-slate-800 pb-4 text-center space-y-1">
              <h1 className="text-xl font-black uppercase tracking-wider text-iim-navy">
                Indian Institute of Management Sambalpur
              </h1>
              <p className="text-xs font-bold text-slate-700 tracking-wide uppercase">
                Jyoti Vihar, Burla, Sambalpur, Odisha - 768019
              </p>
              <div className="pt-2">
                <span className="inline-block bg-iim-navy text-white text-xs font-black uppercase tracking-widest px-4 py-1 rounded-full shadow-sm">
                  Official Campus Outpass & Digital Gate Pass
                </span>
              </div>
            </div>

            {/* Reference and Status */}
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 text-xs">
              <div>
                <span className="text-[10px] text-slate-500 uppercase font-bold block">
                  Application Reference ID
                </span>
                <span className="font-mono font-black text-lg text-iim-navy">
                  {application.application_id}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-500 uppercase font-bold block">
                  Pass Validity Status
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-800 bg-emerald-100 border border-emerald-300 px-2.5 py-0.5 rounded-full">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                  OFFICIALLY APPROVED & ACTIVE
                </span>
              </div>
            </div>

            {/* Particulars & QR */}
            <div className="grid grid-cols-3 gap-6 my-4 items-start text-xs">
              <div className="col-span-2 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
                    <span className="text-slate-500 font-bold block text-[10px] uppercase">
                      Student Full Name
                    </span>
                    <span className="text-sm font-black text-slate-900">
                      {application.student_name}
                    </span>
                  </div>
                  <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
                    <span className="text-slate-500 font-bold block text-[10px] uppercase">
                      Roll Number
                    </span>
                    <span className="text-sm font-mono font-black text-slate-900">
                      {application.roll_number}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
                    <span className="text-slate-500 font-bold block text-[10px] uppercase">
                      Academic Batch
                    </span>
                    <span className="font-bold text-slate-900">{application.batch}</span>
                  </div>
                  <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
                    <span className="text-slate-500 font-bold block text-[10px] uppercase">
                      Student Phone
                    </span>
                    <span className="font-semibold text-slate-800">
                      {application.student_phone}
                    </span>
                  </div>
                </div>

                <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-lg space-y-1">
                  <span className="text-amber-900 font-bold block text-[10px] uppercase">
                    Emergency Parent Contact
                  </span>
                  <div className="flex justify-between font-semibold text-slate-800">
                    <span>{application.parent_name}</span>
                    <span>{application.parent_phone}</span>
                  </div>
                </div>

                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
                  <span className="text-slate-500 font-bold block text-[10px] uppercase">
                    Destination & Reason
                  </span>
                  <p className="font-bold text-slate-900">{application.destination}</p>
                  <p className="text-slate-600">{application.reason}</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-blue-50/80 border border-blue-200 rounded-lg">
                    <span className="text-blue-900 font-bold block text-[10px] uppercase">
                      Authorized Departure
                    </span>
                    <span className="font-bold text-slate-900">
                      {new Date(application.leaving_date).toLocaleString('en-IN', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </span>
                  </div>
                  <div className="p-3 bg-indigo-50/80 border border-indigo-200 rounded-lg">
                    <span className="text-indigo-900 font-bold block text-[10px] uppercase">
                      Curfew Return Deadline
                    </span>
                    <span className="font-bold text-indigo-950">
                      {new Date(application.returning_date).toLocaleString('en-IN', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </span>
                  </div>
                </div>
              </div>

              {/* QR Box */}
              <div className="col-span-1 flex flex-col items-center justify-center p-4 bg-slate-50 border-2 border-slate-300 rounded-xl text-center space-y-2">
                <span className="text-[10px] font-black uppercase text-slate-700 tracking-wider">
                  Campus Gate Pass QR
                </span>
                {qrCodeUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={qrCodeUrl}
                    alt="Gate Pass QR"
                    className="w-40 h-40 object-contain border border-slate-300 rounded-lg bg-white p-1"
                  />
                ) : (
                  <div className="w-40 h-40 flex items-center justify-center bg-white border border-slate-300 rounded-lg">
                    <QrCode className="w-16 h-16 text-slate-400" />
                  </div>
                )}
                <span className="text-[9px] font-mono text-slate-500 block leading-tight">
                  Scan at Main Gate Terminal or with mobile phone camera
                </span>
              </div>
            </div>

            {/* Clearances */}
            <div className="border-t border-b border-slate-200 py-3">
              <span className="text-[10px] font-bold uppercase text-slate-500 block mb-2 text-center">
                Institutional Governance Clearances
              </span>
              <div className="grid grid-cols-3 gap-3 text-center text-xs">
                <div className="p-2 border border-slate-200 rounded bg-emerald-50/50">
                  <span className="text-[10px] text-slate-500 font-semibold block">Office</span>
                  <span className="font-bold text-emerald-800 text-[11px]">✓ APPROVED</span>
                </div>
                <div className="p-2 border border-slate-200 rounded bg-emerald-50/50">
                  <span className="text-[10px] text-slate-500 font-semibold block">Academic Officer</span>
                  <span className="font-bold text-emerald-800 text-[11px]">✓ CLEARED</span>
                </div>
                <div className="p-2 border border-slate-200 rounded bg-emerald-50/50">
                  <span className="text-[10px] text-slate-500 font-semibold block">Hostel In-Charge</span>
                  <span className="font-bold text-emerald-800 text-[11px]">✓ PERMITTED</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
