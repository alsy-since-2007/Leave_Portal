import React from 'react';
import { LeaveStatus } from '@/lib/types';
import { CheckCircle, Clock, AlertCircle, ShieldAlert, CheckCircle2 } from 'lucide-react';

interface StatusBadgeProps {
  status: LeaveStatus;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export default function StatusBadge({ status, className = '', size = 'md' }: StatusBadgeProps) {
  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 font-medium',
    md: 'text-xs px-2.5 py-1 font-semibold',
    lg: 'text-sm px-3.5 py-1.5 font-bold',
  }[size];

  switch (status) {
    case 'FINALLY_APPROVED':
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 ${sizeClasses} ${className}`}
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          APPROVED
        </span>
      );

    case 'REJECTED':
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full bg-red-100 text-red-800 border border-red-300 ${sizeClasses} ${className}`}
        >
          <AlertCircle className="w-3.5 h-3.5 text-red-600" />
          REJECTED
        </span>
      );

    case 'PARENT_EMAIL_PENDING':
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300 ${sizeClasses} ${className}`}
        >
          <Clock className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
          UNDER OFFICE REVIEW (PARENT CONSENT)
        </span>
      );

    case 'OFFICE_VERIFICATION':
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full bg-blue-100 text-blue-800 border border-blue-300 ${sizeClasses} ${className}`}
        >
          <Clock className="w-3.5 h-3.5 text-blue-600" />
          UNDER OFFICE REVIEW
        </span>
      );

    case 'AO_PENDING':
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full bg-purple-100 text-purple-800 border border-purple-300 ${sizeClasses} ${className}`}
        >
          <Clock className="w-3.5 h-3.5 text-purple-600" />
          UNDER ACADEMIC OFFICER REVIEW
        </span>
      );

    case 'OFFICE_APPROVED':
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 ${sizeClasses} ${className}`}
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          OFFICE APPROVED
        </span>
      );

    case 'AO_APPROVED':
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 ${sizeClasses} ${className}`}
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          ACADEMIC CLEARED
        </span>
      );

    case 'HI_APPROVED':
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 ${sizeClasses} ${className}`}
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          HOSTEL APPROVED
        </span>
      );

    case 'HOSTEL_INCHARGE_PENDING':
    case 'HI_PENDING':
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full bg-indigo-100 text-indigo-800 border border-indigo-300 ${sizeClasses} ${className}`}
        >
          <Clock className="w-3.5 h-3.5 text-indigo-600" />
          UNDER HOSTEL IN-CHARGE REVIEW
        </span>
      );

    case 'EXPIRED':
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full bg-slate-200 text-slate-700 border border-slate-300 ${sizeClasses} ${className}`}
        >
          <ShieldAlert className="w-3.5 h-3.5 text-slate-500" />
          PASS EXPIRED
        </span>
      );

    default:
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full bg-slate-100 text-slate-800 border border-slate-300 ${sizeClasses} ${className}`}
        >
          <CheckCircle className="w-3.5 h-3.5 text-slate-500" />
          SUBMITTED
        </span>
      );
  }
}
