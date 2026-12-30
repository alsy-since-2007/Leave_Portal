'use client';

import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Users, Upload, FileText, X, Loader2, CheckCircle2, Download } from 'lucide-react';

interface BulkUserImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const SAMPLE_CSV = `Full Name,Roll Number,Password,Role,Batch,Email,Phone,Parent Name,Parent Phone
Aman Kumar Verma,2025BSDSAI005,Aman@2026,STUDENT,BS - DSAI 1,2025bsdsai005@iimsambalpur.ac.in,+91 98765 11111,Sunil Verma,+91 98765 11112
Sneha Das,2025BSDSAI006,Sneha@2026,STUDENT,BS - DSAI 2,2025bsdsai006@iimsambalpur.ac.in,+91 98765 22221,Biplab Das,+91 98765 22222
Rohan Mohanty,2025BSMPP005,Rohan@2026,STUDENT,BS - MPP 1,2025bsmpp005@iimsambalpur.ac.in,+91 98765 33331,Sujit Mohanty,+91 98765 33332
Ananya Tripathy,2025BSMPP006,Ananya@2026,STUDENT,BS - MPP 2,2025bsmpp006@iimsambalpur.ac.in,+91 98765 44441,Bimal Tripathy,+91 98765 44442`;

export default function BulkUserImportModal({ isOpen, onClose, onSuccess }: BulkUserImportModalProps) {
  const { showToast } = useAuth();
  const [csvText, setCsvText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successCount, setSuccessCount] = useState<number | null>(null);

  if (!isOpen) return null;

  const handleLoadSample = () => {
    setCsvText(SAMPLE_CSV);
    setError(null);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        setCsvText(content);
        setError(null);
      }
    };
    reader.readAsText(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessCount(null);

    if (!csvText.trim()) {
      setError('Please provide CSV data or upload a CSV file.');
      return;
    }

    try {
      setLoading(true);
      const res = await fetch('/api/users/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ csvText }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to import users');
      }

      setSuccessCount(data.count);
      showToast(`✓ Successfully imported ${data.count} users!`, 'success');
      onSuccess();
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Import failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-black">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider">
                Bulk Import User Accounts (CSV)
              </h3>
              <p className="text-[11px] text-slate-400">
                Add students, staff, and faculty accounts in bulk
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 font-medium">
              {error}
            </div>
          )}

          {successCount !== null && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>✓ Successfully imported {successCount} user accounts into the database!</span>
            </div>
          )}

          {/* Guidelines */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 space-y-1">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-800">CSV Column Format:</span>
              <button
                type="button"
                onClick={handleLoadSample}
                className="text-blue-700 hover:text-blue-900 font-bold flex items-center gap-1"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Load Sample Template</span>
              </button>
            </div>
            <p className="font-mono text-[11px] text-slate-700 bg-white p-2 rounded border border-slate-200 overflow-x-auto">
              Full Name, Roll Number, Password, Role, Batch, Email, Phone, Parent Name, Parent Phone
            </p>
            <p className="text-[11px] text-slate-500">
              Supported Roles: <code className="font-bold">STUDENT</code>, <code className="font-bold">OFFICE</code>, <code className="font-bold">AO</code>, <code className="font-bold">HOSTEL_INCHARGE</code>, <code className="font-bold">GATE</code>, <code className="font-bold">ADMIN</code>
            </p>
          </div>

          {/* Upload File or Paste */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-700">
                Paste CSV Data or Upload .csv File:
              </label>
              <label className="cursor-pointer text-xs font-bold text-iim-navy hover:text-blue-900 flex items-center gap-1">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload CSV File</span>
                <input
                  type="file"
                  accept=".csv,text/csv"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
            <textarea
              rows={8}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              placeholder="Paste comma-separated rows here..."
              className="w-full p-3 font-mono text-xs bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Footer Actions */}
          <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !csvText.trim()}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl transition flex items-center gap-2 shadow-sm"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Importing Users...</span>
                </>
              ) : (
                <>
                  <Users className="w-4 h-4" />
                  <span>Import All Users</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
