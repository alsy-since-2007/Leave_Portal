'use client';

import React, { useState } from 'react';
import UserManagementTable from '@/components/admin/UserManagementTable';
import EmailLogsViewer from '@/components/admin/EmailLogsViewer';
import AuditLogsViewer from '@/components/admin/AuditLogsViewer';
import {
  ShieldCheck,
  Users,
  Mail,
  FileText,
  Server,
  Sparkles,
  Database,
  CheckCircle2,
} from 'lucide-react';

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<'users' | 'emails' | 'audit' | 'status'>('users');

  return (
    <div className="space-y-8">
      {/* Admin Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-rose-700 text-white flex items-center justify-center font-bold text-xl shadow-md border-2 border-rose-300">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-slate-900">System Administration & Governance Control</h2>
              <span className="text-xs bg-rose-100 text-rose-800 font-bold px-2 py-0.5 rounded-full border border-rose-200">
                ADMIN
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Role-Based Access Control • Transactional Email Delivery Inspection • System Audit Logs
            </p>
          </div>
        </div>
      </div>

      {/* Admin Tabs */}
      <div className="flex border-b border-slate-200 gap-4">
        <button
          onClick={() => setActiveTab('users')}
          className={`pb-3 text-xs font-bold transition flex items-center gap-2 border-b-2 ${
            activeTab === 'users'
              ? 'border-iim-navy text-iim-navy'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>User Role Access Management</span>
        </button>

        <button
          onClick={() => setActiveTab('emails')}
          className={`pb-3 text-xs font-bold transition flex items-center gap-2 border-b-2 ${
            activeTab === 'emails'
              ? 'border-iim-navy text-iim-navy'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Mail className="w-4 h-4" />
          <span>Email Logs & Retry Console</span>
        </button>

        <button
          onClick={() => setActiveTab('audit')}
          className={`pb-3 text-xs font-bold transition flex items-center gap-2 border-b-2 ${
            activeTab === 'audit'
              ? 'border-iim-navy text-iim-navy'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>System Audit Trail</span>
        </button>

        <button
          onClick={() => setActiveTab('status')}
          className={`pb-3 text-xs font-bold transition flex items-center gap-2 border-b-2 ${
            activeTab === 'status'
              ? 'border-iim-navy text-iim-navy'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Server className="w-4 h-4" />
          <span>Infrastructure Health</span>
        </button>
      </div>

      {/* Tab Panels */}
      <div>
        {activeTab === 'users' && <UserManagementTable />}
        {activeTab === 'emails' && <EmailLogsViewer />}
        {activeTab === 'audit' && <AuditLogsViewer />}
        {activeTab === 'status' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Server className="w-5 h-5 text-iim-navy" />
              <span>Core Service Integrations & Health Diagnostics</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 flex items-center gap-2">
                    <Database className="w-4 h-4 text-emerald-600" />
                    Supabase PostgreSQL + RLS
                  </span>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                    Operational
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Hybrid store operational with preloaded seed data. Full schema migrations available in{' '}
                  <code className="bg-white px-1 py-0.5 rounded text-[11px] font-mono border">
                    supabase/migrations/0001_initial_schema.sql
                  </code>.
                </p>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-blue-600" />
                    Google Gemini Flash AI
                  </span>
                  <span className="text-[10px] font-bold text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full">
                    Active
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Official SDK <code className="font-mono text-[11px]">@google/genai</code> enabled with JSON output
                  mode and intelligent heuristic fallback engine for uninterrupted evaluation.
                </p>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 flex items-center gap-2">
                    <Mail className="w-4 h-4 text-amber-600" />
                    Resend Transactional Email
                  </span>
                  <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                    Protected
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Try/catch wrapped mailer with automatic logging to <code className="font-mono text-[11px]">email_logs</code>.
                  Failures never break database transactions and support administrator retry.
                </p>
              </div>
            </div>

            <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-blue-600 flex-shrink-0" />
              <span>
                All role permissions, RLS policies, audit logs, and status transitions adhere strictly to IIM Sambalpur institutional policy.
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
