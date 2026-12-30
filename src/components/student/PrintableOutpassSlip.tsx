'use client';

import React from 'react';
import { LeaveApplication } from '@/lib/types';
import { QrCode, ShieldCheck, CheckCircle2 } from 'lucide-react';

interface PrintableOutpassSlipProps {
  application: LeaveApplication;
  qrCodeUrl?: string | null;
}

export default function PrintableOutpassSlip({ application, qrCodeUrl }: PrintableOutpassSlipProps) {
  const leavingStr = new Date(application.leaving_date).toLocaleString('en-IN', {
    dateStyle: 'full',
    timeStyle: 'short',
  });
  const returningStr = new Date(application.returning_date).toLocaleString('en-IN', {
    dateStyle: 'full',
    timeStyle: 'short',
  });
  const issuedDate = new Date().toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  return (
    <div
      id="printable-outpass"
      className="hidden print:block font-sans text-slate-900 max-w-3xl mx-auto p-8 border-4 border-double border-iim-navy rounded-2xl bg-white"
    >
      {/* Institutional Letterhead */}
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

      {/* Pass Status & Header Details */}
      <div className="mt-4 flex items-center justify-between border-b border-slate-200 pb-3">
        <div>
          <span className="text-[10px] text-slate-500 uppercase font-bold block">Application Reference ID</span>
          <span className="font-mono font-black text-lg text-iim-navy">{application.application_id}</span>
        </div>
        <div className="text-right">
          <span className="text-[10px] text-slate-500 uppercase font-bold block">Pass Validity Status</span>
          <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-800 bg-emerald-100 border border-emerald-300 px-2.5 py-0.5 rounded-full">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
            OFFICIALLY APPROVED & ACTIVE
          </span>
        </div>
      </div>

      {/* Main Content Grid: Details & QR Code */}
      <div className="grid grid-cols-3 gap-6 my-6 items-start">
        {/* Student & Travel Particulars (2 Columns) */}
        <div className="col-span-2 space-y-4">
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
              <span className="text-slate-500 font-bold block text-[10px] uppercase">Student Full Name</span>
              <span className="text-sm font-black text-slate-900">{application.student_name}</span>
            </div>
            <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
              <span className="text-slate-500 font-bold block text-[10px] uppercase">Roll Number</span>
              <span className="text-sm font-mono font-black text-slate-900">{application.roll_number}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
              <span className="text-slate-500 font-bold block text-[10px] uppercase">Academic Batch / Unit</span>
              <span className="font-bold text-slate-900">{application.batch}</span>
            </div>
            <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
              <span className="text-slate-500 font-bold block text-[10px] uppercase">Student Phone</span>
              <span className="font-semibold text-slate-800">{application.student_phone}</span>
            </div>
          </div>

          <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-lg text-xs space-y-1">
            <span className="text-amber-900 font-bold block text-[10px] uppercase">Emergency Parent Contact</span>
            <div className="flex justify-between font-semibold text-slate-800">
              <span>{application.parent_name}</span>
              <span>{application.parent_phone}</span>
            </div>
          </div>

          <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-1">
            <span className="text-slate-500 font-bold block text-[10px] uppercase">Travel Destination</span>
            <span className="font-bold text-slate-900">{application.destination}</span>
            <span className="text-slate-500 font-bold block text-[10px] uppercase pt-1">Reason for Leave</span>
            <span className="text-slate-700">{application.reason}</span>
          </div>

          {/* Schedule Dates */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 bg-blue-50/80 border border-blue-200 rounded-lg">
              <span className="text-blue-900 font-bold block text-[10px] uppercase">Authorized Departure</span>
              <span className="font-bold text-slate-900">{leavingStr}</span>
            </div>
            <div className="p-3 bg-indigo-50/80 border border-indigo-200 rounded-lg">
              <span className="text-indigo-900 font-bold block text-[10px] uppercase">Curfew Return Deadline</span>
              <span className="font-bold text-indigo-950">{returningStr}</span>
            </div>
          </div>
        </div>

        {/* QR Code Column */}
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
            Scan at Main Gate Terminal to record exit & return
          </span>
        </div>
      </div>

      {/* Institutional Approval Stamps */}
      <div className="border-t border-b border-slate-200 py-3 my-4">
        <span className="text-[10px] font-bold uppercase text-slate-500 block mb-2 text-center">
          Institutional Governance Clearances
        </span>
        <div className="grid grid-cols-3 gap-3 text-center text-xs">
          <div className="p-2 border border-slate-200 rounded bg-slate-50">
            <span className="text-[10px] text-slate-500 font-semibold block">Office Verification</span>
            <span className="font-bold text-emerald-800 text-[11px]">✓ APPROVED</span>
          </div>
          <div className="p-2 border border-slate-200 rounded bg-slate-50">
            <span className="text-[10px] text-slate-500 font-semibold block">Academic Officer</span>
            <span className="font-bold text-emerald-800 text-[11px]">✓ CLEARED</span>
          </div>
          <div className="p-2 border border-slate-200 rounded bg-slate-50">
            <span className="text-[10px] text-slate-500 font-semibold block">Hostel In-Charge</span>
            <span className="font-bold text-emerald-800 text-[11px]">✓ PERMITTED</span>
          </div>
        </div>
      </div>

      {/* Mandatory Instructions & Security Signatures */}
      <div className="space-y-4 pt-2">
        <div className="text-[10px] text-slate-600 leading-relaxed border-l-2 border-iim-navy pl-3">
          <strong>Institutional Rules:</strong>
          <ul className="list-disc list-inside mt-0.5 space-y-0.5">
            <li>Student must present this pass (digital or printed) at Campus Main Gate 1.</li>
            <li>Security will scan the QR code to record electronic exit and return checkpoints.</li>
            <li>Return after the stipulated curfew deadline will be reported to Hostel Administration.</li>
          </ul>
        </div>

        <div className="pt-6 flex justify-between items-end text-xs text-slate-700">
          <div className="text-center w-48">
            <div className="border-b border-slate-400 pb-1 mb-1 font-mono text-[11px] font-bold">
              {application.student_name}
            </div>
            <span className="text-[10px] text-slate-500 uppercase">Student Signature</span>
          </div>

          <div className="text-center text-[10px] text-slate-400">
            <span>Printed on: {issuedDate}</span>
          </div>

          <div className="text-center w-48">
            <div className="border-b border-slate-400 pb-1 mb-1 text-[11px] font-bold">
              Campus Security Gate 1
            </div>
            <span className="text-[10px] text-slate-500 uppercase">Gate Security Officer Stamp</span>
          </div>
        </div>
      </div>
    </div>
  );
}
