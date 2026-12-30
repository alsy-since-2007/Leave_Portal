'use client';

import React, { useState } from 'react';
import Modal from '@/components/common/Modal';
import { LeaveApplication } from '@/lib/types';
import { Mail, Sparkles, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

interface SimulateParentEmailModalProps {
  isOpen: boolean;
  onClose: () => void;
  application: LeaveApplication;
  onProcessed: () => void;
}

export default function SimulateParentEmailModal({
  isOpen,
  onClose,
  application,
  onProcessed,
}: SimulateParentEmailModalProps) {
  const { showToast } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successResult, setSuccessResult] = useState<{
    overallMatch: boolean;
    extracted: Record<string, unknown>;
  } | null>(null);

  const leaveDateStr = new Date(application.leaving_date).toISOString().split('T')[0];
  const returnDateStr = new Date(application.returning_date).toISOString().split('T')[0];

  const [sender, setSender] = useState(application.parent_email || 'parent@gmail.com');
  const [subject, setSubject] = useState(
    `Parent Consent for Leave: ${application.student_name} (${application.roll_number})`
  );
  const [body, setBody] = useState(
    `Respected Authorities,\n\nI, ${application.parent_name}, parent of ${application.student_name} (Roll No: ${application.roll_number}), hereby give my explicit consent and permission for my ward to leave the campus from ${leaveDateStr} to ${returnDateStr} to visit ${application.destination} for ${application.reason}.\n\nKindly approve the leave request.\n\nWarm regards,\n${application.parent_name}\nPhone: ${application.parent_phone}`
  );

  const handleSimulateSend = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError('');
      setSuccessResult(null);

      const res = await fetch('/api/webhooks/incoming-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sender,
          subject,
          body,
          application_id: application.application_id,
          roll_number: application.roll_number,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to process incoming parent email webhook');
      }

      setSuccessResult({
        overallMatch: data.verification?.overall_match,
        extracted: data.verification?.ai_extracted_data,
      });

      showToast(
        'Inbound parent email received! Google Gemini AI comparison verified the consent.',
        'success'
      );

      setTimeout(() => {
        onProcessed();
        onClose();
      }, 2000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Inbound email simulation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        if (!loading) onClose();
      }}
      title="Simulate Inbound Parent Email (AI Verification Test)"
      maxWidth="xl"
    >
      <form onSubmit={handleSimulateSend} className="space-y-4">
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-900 flex items-start gap-2.5">
          <Sparkles className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <strong>Testing Utility:</strong> In production, parents send or reply from their personal
            email client. This test runner dispatches the incoming payload directly to{' '}
            <code className="bg-blue-100 px-1 py-0.5 rounded font-mono text-[11px]">
              /api/webhooks/incoming-email
            </code>{' '}
            where <strong>Google Gemini Flash AI</strong> parses the text, extracts key dates/names, and
            advances the status to <strong>OFFICE_VERIFICATION</strong>.
          </div>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs font-semibold text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successResult && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs font-semibold text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>
              Gemini AI Extraction Complete! Status advanced to OFFICE_VERIFICATION (Match:
              {successResult.overallMatch ? ' ✓ CONFIRMED' : ' ⚠️ REVIEW REQUIRED'}).
            </span>
          </div>
        )}

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
            Sender Email (Parent)
          </label>
          <input
            type="email"
            required
            value={sender}
            onChange={(e) => setSender(e.target.value)}
            className="w-full text-xs rounded-lg border border-slate-300 p-2.5 text-slate-900"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
            Email Subject
          </label>
          <input
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full text-xs rounded-lg border border-slate-300 p-2.5 text-slate-900"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
            Parent Email Message Body
          </label>
          <textarea
            required
            rows={6}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="w-full text-xs font-mono rounded-lg border border-slate-300 p-2.5 text-slate-900"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2 text-xs font-bold text-white bg-iim-navy hover:bg-blue-900 rounded-lg transition flex items-center gap-2 shadow-sm disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
            Simulate Inbound & Run Gemini AI
          </button>
        </div>
      </form>
    </Modal>
  );
}
