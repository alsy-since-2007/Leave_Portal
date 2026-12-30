'use client';

import React, { useState } from 'react';
import Modal from './Modal';
import { AlertCircle, Loader2 } from 'lucide-react';

interface RejectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => Promise<void>;
  applicationId: string;
  studentName: string;
  authorityName: string;
}

export default function RejectionModal({
  isOpen,
  onClose,
  onConfirm,
  applicationId,
  studentName,
  authorityName,
}: RejectionModalProps) {
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim() || reason.trim().length < 5) {
      setError('A comprehensive rejection reason (minimum 5 characters) is mandatory.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      await onConfirm(reason.trim());
      setReason('');
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Rejection action failed');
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
      title={`Reject Leave Application (${applicationId})`}
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div className="text-xs text-red-800 leading-relaxed">
            You are rejecting the leave application for{' '}
            <strong className="font-semibold">{studentName}</strong> as{' '}
            <strong className="font-semibold">{authorityName}</strong>. This action is irreversible,
            will update the status to <span className="font-bold">REJECTED</span>, and will
            immediately notify the student with the explanation below.
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
            Mandatory Reason for Rejection <span className="text-red-500">*</span>
          </label>
          <textarea
            required
            rows={4}
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              if (error) setError('');
            }}
            placeholder="Provide specific justification (e.g. Unverified parent signature, mandatory mid-term examinations, hostel disciplinary curfew restriction, etc.)"
            className="w-full text-sm rounded-lg border border-slate-300 p-3 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
          />
          {error && <p className="text-xs font-semibold text-red-600 mt-1">{error}</p>}
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-lg transition flex items-center gap-2 shadow-sm disabled:opacity-50"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Confirm Rejection
          </button>
        </div>
      </form>
    </Modal>
  );
}
