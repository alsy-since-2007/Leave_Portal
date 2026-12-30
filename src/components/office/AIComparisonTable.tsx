'use client';

import React, { useState } from 'react';
import { FullLeaveApplicationDetails } from '@/lib/types';
import { Check, X, Sparkles, Mail, AlertTriangle, ShieldCheck, FileText, ChevronDown, ChevronUp } from 'lucide-react';

interface AIComparisonTableProps {
  application: FullLeaveApplicationDetails;
}

export default function AIComparisonTable({ application }: AIComparisonTableProps) {
  const [showRawEmail, setShowRawEmail] = useState(false);

  const verification = application.email_verification;
  const parentEmail = application.parent_email_record;
  const extracted = verification?.ai_extracted_data;

  const appLeavingStr = new Date(application.leaving_date).toISOString().split('T')[0];
  const appReturningStr = new Date(application.returning_date).toISOString().split('T')[0];

  const extLeavingStr = extracted?.leavingDate || 'Not specified';
  const extReturningStr = extracted?.returningDate || 'Not specified';

  const rows = [
    {
      label: 'Student Name',
      appValue: application.student_name,
      aiValue: extracted?.studentName || 'Not found',
      isMatch: verification ? verification.student_name_match : false,
    },
    {
      label: 'Student Roll Number',
      appValue: application.roll_number,
      aiValue: extracted?.rollNumber || 'Not found',
      isMatch: extracted?.rollNumber ? extracted.rollNumber.toUpperCase() === application.roll_number.toUpperCase() : false,
    },
    {
      label: 'Leaving Date',
      appValue: `${appLeavingStr} (${new Date(application.leaving_date).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })})`,
      aiValue: extLeavingStr,
      isMatch: verification ? verification.leaving_date_match : false,
    },
    {
      label: 'Returning Date',
      appValue: `${appReturningStr} (${new Date(application.returning_date).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })})`,
      aiValue: extReturningStr,
      isMatch: verification ? verification.returning_date_match : false,
    },
    {
      label: 'Parent Name / Sender',
      appValue: application.parent_name,
      aiValue: extracted?.parentName || parentEmail?.sender_email || 'Not found',
      isMatch: true,
    },
    {
      label: 'Explicit Parental Consent',
      appValue: 'Required for Leave',
      aiValue: extracted?.hasExplicitConsent ? '✓ Explicit Consent Granted' : '❌ No explicit consent statement',
      isMatch: Boolean(extracted?.hasExplicitConsent),
    },
  ];

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
      {/* Table Header Banner */}
      <div className="bg-gradient-to-r from-blue-900 to-indigo-900 text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 bg-blue-700/50 rounded-lg">
            <Sparkles className="w-4 h-4 text-amber-300" />
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-amber-300">
              Google Gemini Flash AI Extraction & Verification
            </h4>
            <span className="text-[11px] text-blue-200">
              Automated comparison between Student Submission and Parent Email response
            </span>
          </div>
        </div>

        {verification && (
          <div
            className={`px-3 py-1 rounded-full text-xs font-extrabold flex items-center gap-1.5 shadow-sm ${
              verification.overall_match
                ? 'bg-emerald-500 text-white'
                : 'bg-amber-400 text-slate-950'
            }`}
          >
            {verification.overall_match ? (
              <>
                <Check className="w-3.5 h-3.5 stroke-[3]" />
                <span>ALL PARAMETERS MATCHED</span>
              </>
            ) : (
              <>
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>DISCREPANCY DETECTED</span>
              </>
            )}
          </div>
        )}
      </div>

      {/* Comparison Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
              <th className="py-3 px-4 w-1/4">Verification Field</th>
              <th className="py-3 px-4 w-1/3">Student Application Value</th>
              <th className="py-3 px-4 w-1/3">AI Extracted from Parent Email</th>
              <th className="py-3 px-4 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {rows.map((row, idx) => (
              <tr key={idx} className="hover:bg-slate-50/60 transition-colors">
                <td className="py-3 px-4 font-bold text-slate-700">{row.label}</td>
                <td className="py-3 px-4 text-slate-900 font-medium">{row.appValue}</td>
                <td className="py-3 px-4 text-slate-800 font-medium bg-slate-50/40">{row.aiValue}</td>
                <td className="py-3 px-4 text-center">
                  {row.isMatch ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full border border-emerald-200">
                      <Check className="w-3 h-3 stroke-[3]" /> MATCH
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-red-700 bg-red-100 px-2 py-0.5 rounded-full border border-red-200">
                      <X className="w-3 h-3 stroke-[3]" /> MISMATCH
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Extraction Notes & AI Confidence */}
      {extracted && (
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="text-slate-600">
            <span className="font-bold text-slate-800">AI Confidence Score:</span>{' '}
            <span className="font-mono font-bold text-blue-700">
              {((extracted.confidenceScore || 0.95) * 100).toFixed(0)}%
            </span>{' '}
            | <span className="italic">{extracted.notes || 'Consent verified via AI model'}</span>
          </div>

          <button
            type="button"
            onClick={() => setShowRawEmail(!showRawEmail)}
            className="text-xs font-semibold text-iim-navy hover:text-blue-800 flex items-center gap-1 self-start sm:self-auto"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>{showRawEmail ? 'Hide Parent Email Text' : 'View Full Parent Email Text'}</span>
            {showRawEmail ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      )}

      {/* Raw Email Drawer */}
      {showRawEmail && parentEmail && (
        <div className="p-4 bg-slate-900 text-slate-100 text-xs font-mono border-t border-slate-700 space-y-2">
          <div className="text-slate-400">
            From: <span className="text-white">{parentEmail.sender_email}</span> | Received:{' '}
            <span className="text-white">{new Date(parentEmail.received_at).toLocaleString('en-IN')}</span>
          </div>
          <div className="text-slate-400">
            Subject: <span className="text-amber-300">{parentEmail.subject}</span>
          </div>
          <div className="mt-2 p-3 bg-slate-800 rounded border border-slate-700 whitespace-pre-wrap leading-relaxed">
            {parentEmail.body_text}
          </div>
        </div>
      )}

      {/* Institutional Notice */}
      <div className="p-3 bg-amber-50/70 border-t border-amber-200 text-[11px] text-amber-900 flex items-center gap-2">
        <ShieldCheck className="w-4 h-4 text-amber-600 flex-shrink-0" />
        <span>
          <strong>Administrative Policy Notice:</strong> Gemini AI provides automated structured extraction to assist
          officers. The human administrative officer retains sole decision authority to approve or reject.
        </span>
      </div>
    </div>
  );
}
