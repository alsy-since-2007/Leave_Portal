'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { LeaveApplication } from '@/lib/types';
import {
  GraduationCap,
  Building2,
  BookOpen,
  Home,
  KeyRound,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Clock,
  QrCode,
  Mail,
  Shield,
} from 'lucide-react';

export default function HomePage() {
  const { currentUser } = useAuth();
  const [apps, setApps] = useState<LeaveApplication[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        const res = await fetch('/api/leave');
        if (res.ok) {
          const data = await res.json();
          if (data.success) {
            setApps(data.applications || []);
          }
        }
      } catch (err) {
        console.error('Failed to load portal stats:', err);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  const totalApps = apps.length;
  const parentPending = apps.filter((a) => a.status === 'PARENT_EMAIL_PENDING').length;
  const officePending = apps.filter((a) => a.status === 'OFFICE_VERIFICATION').length;
  const aoPending = apps.filter((a) => a.status === 'AO_PENDING').length;
  const hostelPending = apps.filter((a) => a.status === 'HOSTEL_INCHARGE_PENDING').length;
  const approved = apps.filter((a) => a.status === 'FINALLY_APPROVED').length;

  const roleCards = [
    {
      role: 'STUDENT' as const,
      title: 'Student Portal',
      href: '/student',
      badge: 'Apply & Track Outpasses',
      desc: 'Submit multi-step leave requests with lecture absence tracking, track approval pipeline, and download dynamic Gate Pass QR codes.',
      icon: GraduationCap,
      color: 'from-blue-600 to-indigo-700',
      activeStatus: `${parentPending} Awaiting Consent`,
    },
    {
      role: 'OFFICE' as const,
      title: 'Administrative Office',
      href: '/office',
      badge: 'Parent Email & AI Verification',
      desc: 'Inspect Gemini AI side-by-side comparison tables against inbound parent emails and verify student leave consent.',
      icon: Building2,
      color: 'from-amber-600 to-amber-800',
      activeStatus: `${officePending} In Verification`,
    },
    {
      role: 'AO' as const,
      title: 'Academic Officer (AO)',
      href: '/ao',
      badge: 'Curriculum Clearance',
      desc: 'Review student academic course conflicts, examine missed lectures/exams, and grant institutional academic leave clearance.',
      icon: BookOpen,
      color: 'from-purple-600 to-purple-800',
      activeStatus: `${aoPending} Pending Clearance`,
    },
    {
      role: 'HOSTEL_INCHARGE' as const,
      title: 'Hostel In-Charge',
      href: '/hostel-incharge',
      badge: 'Night-out Clearance',
      desc: 'Verify student hostel accommodation, curfew deadline times, emergency contacts, and authorize final Gate Pass generation.',
      icon: Home,
      color: 'from-indigo-600 to-indigo-800',
      activeStatus: `${hostelPending} Pending Approval`,
    },
    {
      role: 'GATE' as const,
      title: 'Gate Security Terminal',
      href: '/gate',
      badge: 'Real-Time QR Pass Scanner',
      desc: 'Scan QR pass payloads or enter roll numbers to validate active leave windows, log physical campus exit, and return timestamps.',
      icon: KeyRound,
      color: 'from-emerald-600 to-teal-800',
      activeStatus: `${approved} Active Passes`,
    },
    {
      role: 'ADMIN' as const,
      title: 'System Administrator',
      href: '/admin',
      badge: 'Security & Audit',
      desc: 'Oversee user role assignments, inspect Resend transactional email logs with retry capability, and inspect immutable audit trails.',
      icon: ShieldCheck,
      color: 'from-rose-600 to-rose-800',
      activeStatus: 'Audit & Logs',
    },
  ];

  return (
    <div className="space-y-10">
      {/* Hero Institutional Banner */}
      <div className="relative overflow-hidden bg-gradient-to-br from-iim-darkNavy via-iim-navy to-slate-900 rounded-3xl text-white p-8 md:p-12 shadow-2xl border border-amber-500/20">
        <div className="absolute -right-16 -bottom-16 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 bg-amber-400/20 text-amber-300 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border border-amber-400/30">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Digital Governance & Campus Security Infrastructure</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
            IIM Sambalpur Digital Leave Management System
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            A unified, multi-tiered institutional portal integrating <strong>Google Gemini Flash AI</strong> for automated parent consent verification, automated <strong>Resend</strong> transactional notifications, and real-time <strong>QR Gate Pass</strong> campus security tracking.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <Link
              href="/student"
              className="px-6 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-black uppercase tracking-wider transition flex items-center gap-2 shadow-lg"
            >
              <span>Apply for Leave as Student</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/office"
              className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 border border-white/20"
            >
              <span>View Administrative Queue</span>
            </Link>
            <Link
              href="/gate"
              className="px-6 py-3 bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-300 rounded-xl text-xs font-bold transition flex items-center gap-2 border border-emerald-500/40"
            >
              <KeyRound className="w-4 h-4" />
              <span>Gate Security Terminal</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Live System Metrics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm text-center">
          <span className="text-xs text-slate-500 font-semibold block">Total Requests</span>
          <span className="text-2xl font-black text-slate-900">{totalApps}</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-amber-200 shadow-sm text-center bg-amber-50/30">
          <span className="text-xs text-amber-800 font-semibold block">Parent Email</span>
          <span className="text-2xl font-black text-amber-700">{parentPending}</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-blue-200 shadow-sm text-center bg-blue-50/30">
          <span className="text-xs text-blue-800 font-semibold block">Office Review</span>
          <span className="text-2xl font-black text-blue-700">{officePending}</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-purple-200 shadow-sm text-center bg-purple-50/30">
          <span className="text-xs text-purple-800 font-semibold block">AO Review</span>
          <span className="text-2xl font-black text-purple-700">{aoPending}</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-indigo-200 shadow-sm text-center bg-indigo-50/30">
          <span className="text-xs text-indigo-800 font-semibold block">Hostel Review</span>
          <span className="text-2xl font-black text-indigo-700">{hostelPending}</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-emerald-200 shadow-sm text-center bg-emerald-50/30">
          <span className="text-xs text-emerald-800 font-semibold block">Gate Passes Issued</span>
          <span className="text-2xl font-black text-emerald-700">{approved}</span>
        </div>
      </div>

      {/* Institutional Workflow Pipeline Visual */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <Clock className="w-4 h-4 text-iim-navy" />
            <span>End-to-End Institutional Leave Governance Pipeline</span>
          </h2>
          <span className="text-xs text-slate-400 font-medium">Fully Automated & Logged</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 pt-2">
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1 text-xs">
            <span className="font-bold text-iim-navy block text-xs">1. Student Submission</span>
            <p className="text-slate-600 text-[11px]">
              Multi-step application with auto-filled profile & missed class schedule.
            </p>
          </div>
          <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl space-y-1 text-xs">
            <span className="font-bold text-amber-800 block text-xs">2. Inbound Parent Email</span>
            <p className="text-slate-600 text-[11px]">
              Parent replies to automated notification; email webhook captures response.
            </p>
          </div>
          <div className="p-3.5 bg-blue-50 border border-blue-200 rounded-xl space-y-1 text-xs">
            <span className="font-bold text-blue-800 block text-xs">3. Gemini Flash AI</span>
            <p className="text-slate-600 text-[11px]">
              AI model extracts dates & consent, calculates match metrics for Office.
            </p>
          </div>
          <div className="p-3.5 bg-purple-50 border border-purple-200 rounded-xl space-y-1 text-xs">
            <span className="font-bold text-purple-800 block text-xs">4. AO Review</span>
            <p className="text-slate-600 text-[11px]">
              Academic Officer examines timetable conflicts & approves lecture absence.
            </p>
          </div>
          <div className="p-3.5 bg-indigo-50 border border-indigo-200 rounded-xl space-y-1 text-xs">
            <span className="font-bold text-indigo-800 block text-xs">5. Hostel Clearance</span>
            <p className="text-slate-600 text-[11px]">
              Hostel In-Charge verifies night-out curfew & activates Digital Gate Pass.
            </p>
          </div>
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl space-y-1 text-xs">
            <span className="font-bold text-emerald-800 block text-xs">6. Gate Pass Scan</span>
            <p className="text-slate-600 text-[11px]">
              Security scans QR code at campus gate to verify validity & log timestamps.
            </p>
          </div>
        </div>
      </div>

      {/* Role-Based Portal Modules */}
      <div>
        <div className="mb-4">
          <h2 className="text-lg font-bold text-slate-900">Role-Based Portals & Dashboards</h2>
          <p className="text-xs text-slate-500">
            Institutional access is strictly managed via authenticated session login.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {roleCards.map((card) => {
            const Icon = card.icon;
            const isCurrent = currentUser?.role === card.role;

            return (
              <div
                key={card.role}
                className={`bg-white rounded-2xl border transition-all duration-200 shadow-sm hover:shadow-md flex flex-col justify-between overflow-hidden ${
                  isCurrent ? 'border-2 border-amber-500 ring-2 ring-amber-100' : 'border-slate-200'
                }`}
              >
                <div className="p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <div
                      className={`w-12 h-12 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center text-white shadow-md`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[11px] font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200">
                      {card.activeStatus}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                      <span>{card.title}</span>
                      {isCurrent && (
                        <span className="text-[10px] bg-amber-500 text-slate-950 px-2 py-0.5 rounded font-black">
                          ACTIVE
                        </span>
                      )}
                    </h3>
                    <span className="text-xs text-amber-700 font-semibold">{card.badge}</span>
                    <p className="text-xs text-slate-600 leading-relaxed mt-2">{card.desc}</p>
                  </div>
                </div>

                <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">
                    {isCurrent ? 'Your Current Role' : 'Institutional Desk'}
                  </span>

                  <Link
                    href={card.href}
                    className="px-4 py-2 bg-iim-navy hover:bg-blue-900 text-white text-xs font-bold rounded-lg transition flex items-center gap-1.5 shadow-sm"
                  >
                    <span>Open Dashboard</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
