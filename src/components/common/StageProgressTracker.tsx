import React from 'react';
import { LeaveStatus } from '@/lib/types';
import { Check, X, Clock } from 'lucide-react';

interface StageProgressTrackerProps {
  status: LeaveStatus;
  rejectionAuthority?: string;
  rejectionReason?: string;
  isStudentView?: boolean; // When true, hides internal review comments
}

interface Step {
  id: string;
  label: string;
  sublabel: string;
}

const STEPS: Step[] = [
  { id: 'submitted', label: '1. Submitted', sublabel: 'Student Application' },
  { id: 'office', label: '2. Office Review', sublabel: 'DSAI / MPP Desk' },
  { id: 'ao', label: '3. AO Review', sublabel: 'Academic Officer' },
  { id: 'hi', label: '4. Hostel In-Charge', sublabel: 'Night-Out Clearance' },
  { id: 'approved', label: '5. Approved', sublabel: 'Gate Pass Active' },
];

export default function StageProgressTracker({
  status,
  rejectionAuthority,
  rejectionReason,
  isStudentView = false,
}: StageProgressTrackerProps) {
  let activeIndex = 0;
  const isRejected = status === 'REJECTED';

  switch (status) {
    case 'SUBMITTED':
    case 'PARENT_EMAIL_PENDING':
      activeIndex = 0;
      break;
    case 'OFFICE_VERIFICATION':
      activeIndex = 1;
      break;
    case 'OFFICE_APPROVED':
    case 'AO_PENDING':
      activeIndex = 2;
      break;
    case 'AO_APPROVED':
    case 'HOSTEL_INCHARGE_PENDING':
    case 'HI_PENDING':
      activeIndex = 3;
      break;
    case 'HI_APPROVED':
    case 'FINALLY_APPROVED':
      activeIndex = 4;
      break;
    case 'REJECTED':
      if (rejectionAuthority === 'OFFICE') activeIndex = 1;
      else if (rejectionAuthority === 'AO') activeIndex = 2;
      else if (rejectionAuthority === 'HOSTEL_INCHARGE' || rejectionAuthority === 'HI') activeIndex = 3;
      else activeIndex = 1;
      break;
    default:
      activeIndex = 0;
  }

  const formatAuthority = (auth?: string) => {
    if (auth === 'HOSTEL_INCHARGE' || auth === 'HI') return 'Hostel In-Charge';
    if (auth === 'AO') return 'Academic Officer';
    if (auth === 'OFFICE') return 'Administrative Office';
    return auth || 'Institutional Authority';
  };

  return (
    <div className="w-full bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-4 flex items-center justify-between">
        <span>Application Approval Workflow Progress</span>
        {isRejected && (
          <span className="text-red-600 font-bold bg-red-50 border border-red-200 px-2.5 py-0.5 rounded-full">
            Halted - Rejected by {formatAuthority(rejectionAuthority)}
          </span>
        )}
      </div>

      <div className="relative flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        {/* Connecting line for desktop */}
        <div className="hidden md:block absolute top-4 left-6 right-6 h-0.5 bg-slate-200 -z-0" />

        {STEPS.map((step, idx) => {
          const isCompleted = !isRejected ? idx <= activeIndex : idx < activeIndex;
          const isCurrent = idx === activeIndex;
          const isStepRejected = isRejected && isCurrent;

          let circleBg = 'bg-slate-100 text-slate-400 border-slate-300';
          if (isStepRejected) {
            circleBg = 'bg-red-600 text-white border-red-600 ring-4 ring-red-100';
          } else if (isCompleted && !isCurrent) {
            circleBg = 'bg-emerald-600 text-white border-emerald-600';
          } else if (isCurrent) {
            circleBg = 'bg-iim-navy text-white border-iim-navy ring-4 ring-blue-100';
          }

          return (
            <div key={step.id} className="relative z-10 flex md:flex-col items-center gap-3 md:gap-2 flex-1">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center border-2 text-xs font-bold transition-all shadow-sm ${circleBg}`}
              >
                {isStepRejected ? (
                  <X className="w-4 h-4 stroke-[3]" />
                ) : isCompleted && !isCurrent ? (
                  <Check className="w-4 h-4 stroke-[3]" />
                ) : isCurrent ? (
                  <Clock className="w-4 h-4 animate-spin-slow" />
                ) : (
                  <span>{idx + 1}</span>
                )}
              </div>

              <div className="text-left md:text-center">
                <div
                  className={`text-xs font-bold ${
                    isStepRejected
                      ? 'text-red-700'
                      : isCurrent
                      ? 'text-iim-navy'
                      : isCompleted
                      ? 'text-slate-800'
                      : 'text-slate-400'
                  }`}
                >
                  {step.label}
                </div>
                <div className="text-[11px] text-slate-500">{step.sublabel}</div>
              </div>
            </div>
          );
        })}
      </div>

      {isRejected && rejectionReason && (
        <div className="mt-5 p-3.5 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3 text-sm text-red-900">
          <X className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Rejection by {formatAuthority(rejectionAuthority)}:</span>{' '}
            {rejectionReason}
          </div>
        </div>
      )}
    </div>
  );
}
