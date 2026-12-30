'use client';

import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { MissedClass, LeaveApplication, BatchType } from '@/lib/types';
import { Plus, Trash2, MapPin, AlertCircle, CheckCircle2, Loader2, ArrowRight, ArrowLeft, Phone, User as UserIcon, Clock } from 'lucide-react';

interface LeaveApplicationFormProps {
  onSuccess: (app: LeaveApplication) => void;
  onCancel: () => void;
}

export default function LeaveApplicationForm({ onSuccess, onCancel }: LeaveApplicationFormProps) {
  const { currentUser, showToast } = useAuth();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form State
  const [batch, setBatch] = useState<BatchType>(
    currentUser?.batch || 'BS - DSAI 1'
  );
  const [parentName, setParentName] = useState(currentUser?.parent_name || '');
  const [parentPhone, setParentPhone] = useState(currentUser?.parent_phone || '');
  const [parentEmail, setParentEmail] = useState(
    currentUser?.parent_email || 'bsdsai25alsriy@iimsambalpur.ac.in'
  );

  const [destination, setDestination] = useState('');
  const [reason, setReason] = useState('');
  const [leavingDate, setLeavingDate] = useState('');
  const [returningDate, setReturningDate] = useState('');
  const [missesClasses, setMissesClasses] = useState(false);
  const [classesMissed, setClassesMissed] = useState<MissedClass[]>([
    { course_name: '', date: '', time: '' },
  ]);
  const [undertakingAgreed, setUndertakingAgreed] = useState(false);

  // Dynamic leave duration calculation
  const calculateDuration = () => {
    if (!leavingDate || !returningDate) return null;
    const leave = new Date(leavingDate).getTime();
    const ret = new Date(returningDate).getTime();
    if (isNaN(leave) || isNaN(ret) || ret <= leave) return null;
    const diffHours = Math.round((ret - leave) / (1000 * 60 * 60));
    const days = Math.floor(diffHours / 24);
    const hours = diffHours % 24;
    return { days, hours, totalHours: diffHours };
  };

  const duration = calculateDuration();

  const addClassRow = () => {
    setClassesMissed([...classesMissed, { course_name: '', date: '', time: '' }]);
  };

  const removeClassRow = (index: number) => {
    setClassesMissed(classesMissed.filter((_, i) => i !== index));
  };

  const updateClassRow = (index: number, field: keyof MissedClass, value: string) => {
    const updated = [...classesMissed];
    updated[index] = { ...updated[index], [field]: value };
    setClassesMissed(updated);
  };

  const validateStep1 = () => {
    if (!batch) {
      setError('Please select your academic batch program.');
      return false;
    }
    if (!parentName.trim()) {
      setError('Parent / Guardian Name is mandatory.');
      return false;
    }
    if (!parentPhone.trim() || parentPhone.trim().length < 8) {
      setError('A valid Parent Phone Number is mandatory for emergency verification.');
      return false;
    }
    if (!leavingDate || !returningDate) {
      setError('Please provide both Leaving and Returning dates/times.');
      return false;
    }
    const leaveTime = new Date(leavingDate).getTime();
    const returnTime = new Date(returningDate).getTime();
    if (isNaN(leaveTime) || isNaN(returnTime)) {
      setError('Invalid date format.');
      return false;
    }
    if (returnTime <= leaveTime) {
      setError('Returning date/time must be strictly after Leaving date/time.');
      return false;
    }
    if (!destination.trim()) {
      setError('Destination address/city is mandatory.');
      return false;
    }
    if (!reason.trim() || reason.trim().length < 5) {
      setError('Please state a clear purpose for leave (minimum 5 characters).');
      return false;
    }
    setError('');
    return true;
  };

  const validateStep2 = () => {
    if (missesClasses) {
      const validRows = classesMissed.filter((c) => c.course_name.trim() !== '');
      if (validRows.length === 0) {
        setError('Please list at least one course session that will be missed, or uncheck "Will miss classes".');
        return false;
      }
    }
    setError('');
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!undertakingAgreed) {
      setError('You must check and confirm the undertaking before submitting.');
      return;
    }

    if (!currentUser) {
      setError('You must be logged in as a student.');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const filteredClasses = missesClasses
        ? classesMissed.filter((c) => c.course_name.trim() !== '')
        : [];

      const dur = calculateDuration();

      const payload = {
        student_id: currentUser.id,
        student_name: currentUser.full_name,
        roll_number: currentUser.roll_number || currentUser.username,
        student_phone: currentUser.phone_number || '+91 98765 43210',
        batch,
        parent_name: parentName.trim(),
        parent_phone: parentPhone.trim(),
        parent_email: parentEmail.trim(),
        leaving_date: new Date(leavingDate).toISOString(),
        returning_date: new Date(returningDate).toISOString(),
        duration_days: dur ? dur.days : 0,
        duration_hours: dur ? dur.hours : 0,
        destination: destination.trim(),
        reason: reason.trim(),
        misses_classes: missesClasses,
        classes_missed: filteredClasses,
      };

      const res = await fetch('/api/leave', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to submit leave application');
      }

      showToast(
        `Leave application ${data.application.application_id} submitted! Routed to Office ${data.application.assigned_office}.`,
        'success'
      );
      onSuccess(data.application);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Submission failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
      {/* Header */}
      <div className="bg-iim-navy text-white px-6 py-5 flex items-center justify-between border-b border-amber-500/30">
        <div>
          <span className="text-[11px] uppercase font-bold tracking-widest text-amber-400">
            Student Leave Management Portal
          </span>
          <h2 className="text-lg font-bold">New Leave / Outpass Application</h2>
        </div>
        <div className="text-right">
          <span className="text-xs text-blue-200 block">Step {step} of 3</span>
          <span className="text-xs font-semibold text-white">
            {step === 1 && 'Batch & Parent Information'}
            {step === 2 && 'Academic Class Conflict'}
            {step === 3 && 'Undertaking & Submission'}
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-slate-100 h-1.5">
        <div
          className="bg-amber-500 h-1.5 transition-all duration-300"
          style={{ width: step === 1 ? '33.3%' : step === 2 ? '66.6%' : '100%' }}
        />
      </div>

      <div className="p-6">
        {error && (
          <div className="mb-5 p-3.5 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3 text-xs font-semibold text-red-700">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* STEP 1: Batch Selection, Parent Info, and Leave Itinerary */}
        {step === 1 && (
          <div className="space-y-5">
            {/* Batch Selection Dropdown */}
            <div className="p-4 bg-blue-50/60 border border-blue-200 rounded-xl space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-blue-950">
                Academic Batch Selection (Determines Office Routing) <span className="text-red-500">*</span>
              </label>
              <select
                value={batch}
                onChange={(e) => setBatch(e.target.value as BatchType)}
                className="w-full text-sm font-semibold rounded-lg border border-blue-300 p-2.5 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="BS - DSAI 1">BS - DSAI 1 (Routes to Office DSAI)</option>
                <option value="BS - DSAI 2">BS - DSAI 2 (Routes to Office DSAI)</option>
                <option value="BS - MPP 1">BS - MPP 1 (Routes to Office MPP)</option>
                <option value="BS - MPP 2">BS - MPP 2 (Routes to Office MPP)</option>
              </select>
              <p className="text-[11px] text-blue-800">
                Applications for <strong>DSAI</strong> batches automatically route to <strong>Office DSAI</strong>, and <strong>MPP</strong> batches route to <strong>Office MPP</strong>.
              </p>
            </div>

            {/* Mandatory Parent Contact Information */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Mandatory Parent / Guardian Contact Details
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Parent / Guardian Name <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. Rajesh Sharma"
                      value={parentName}
                      onChange={(e) => setParentName(e.target.value)}
                      className="w-full pl-9 p-2 rounded-lg border border-slate-300 text-slate-900 font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Parent Phone Number <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="tel"
                      required
                      placeholder="e.g. +91 98765 00001"
                      value={parentPhone}
                      onChange={(e) => setParentPhone(e.target.value)}
                      className="w-full pl-9 p-2 rounded-lg border border-slate-300 text-slate-900 font-medium"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">
                    Parent Email Address (Optional for AI verification)
                  </label>
                  <input
                    type="email"
                    value={parentEmail}
                    onChange={(e) => setParentEmail(e.target.value)}
                    className="w-full p-2 rounded-lg border border-slate-300 text-slate-900 font-medium"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">
                    Default test mailbox: <code className="font-mono text-blue-700">bsdsai25alsriy@iimsambalpur.ac.in</code>. Parent email verification is completely optional and will not block your application.
                  </p>
                </div>
              </div>
            </div>

            {/* Travel Dates */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Leaving Campus Date & Time <span className="text-red-500">*</span>
                </label>
                <input
                  type="datetime-local"
                  required
                  value={leavingDate}
                  onChange={(e) => setLeavingDate(e.target.value)}
                  className="w-full text-sm rounded-lg border border-slate-300 p-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Expected Return Date & Time <span className="text-red-500">*</span>
                </label>
                <input
                  type="datetime-local"
                  required
                  value={returningDate}
                  onChange={(e) => setReturningDate(e.target.value)}
                  className="w-full text-sm rounded-lg border border-slate-300 p-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                />
              </div>
            </div>

            {/* Dynamic Leave Duration Calculator Card */}
            {duration ? (
              <div className="p-3.5 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-300 rounded-xl flex items-center justify-between shadow-xs animate-in fade-in duration-150">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-amber-500 text-white flex items-center justify-center font-bold shadow-xs">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold text-amber-900 uppercase tracking-wider block">
                      Dynamic Leave Duration Calculator
                    </span>
                    <span className="text-xs font-extrabold text-amber-950">
                      {duration.days} Day{duration.days === 1 ? '' : 's'}, {duration.hours} Hour{duration.hours === 1 ? '' : 's'}{' '}
                      <span className="text-amber-800 font-semibold">({duration.totalHours} Total Hours Requested)</span>
                    </span>
                  </div>
                </div>
                <span className="text-[10px] font-bold px-2.5 py-1 bg-amber-200/80 text-amber-900 rounded-full border border-amber-300 uppercase tracking-wider">
                  Auto-Calculated
                </span>
              </div>
            ) : leavingDate && returningDate && new Date(returningDate) <= new Date(leavingDate) ? (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
                <span>Return time must be strictly after leaving time to calculate duration.</span>
              </div>
            ) : null}

            {/* Destination & Reason */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Destination Address / City <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  placeholder="e.g. Bhubaneswar, Odisha or Home Address"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="w-full pl-9 text-sm rounded-lg border border-slate-300 p-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Detailed Reason for Leave <span className="text-red-500">*</span>
              </label>
              <textarea
                required
                rows={3}
                placeholder="State the specific purpose of leave (e.g. Family wedding, medical consultation, hackathon representation)"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full text-sm rounded-lg border border-slate-300 p-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (validateStep1()) setStep(2);
                }}
                className="px-5 py-2 text-xs font-bold text-white bg-iim-navy hover:bg-blue-900 rounded-lg transition flex items-center gap-2"
              >
                Proceed to Academic Schedule
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Missed Classes */}
        {step === 2 && (
          <div className="space-y-5">
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={missesClasses}
                  onChange={(e) => setMissesClasses(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                />
                <div>
                  <span className="text-sm font-bold text-amber-950 block">
                    Will you miss any academic lectures or exam sessions?
                  </span>
                  <span className="text-xs text-amber-800">
                    If checked, your application will be reviewed by the Academic Officer (AO) for course attendance clearance.
                  </span>
                </div>
              </label>
            </div>

            {missesClasses && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Missed Lecture Sessions
                  </h4>
                  <button
                    type="button"
                    onClick={addClassRow}
                    className="text-xs font-bold text-iim-navy hover:text-blue-700 flex items-center gap-1.5 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-200"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Another Course
                  </button>
                </div>

                <div className="space-y-2.5">
                  {classesMissed.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex flex-col sm:flex-row items-center gap-2 p-3 bg-slate-50 border border-slate-200 rounded-lg"
                    >
                      <input
                        type="text"
                        placeholder="Course Name (e.g. Corporate Finance / DSA)"
                        value={item.course_name}
                        onChange={(e) => updateClassRow(idx, 'course_name', e.target.value)}
                        className="w-full sm:flex-1 text-xs rounded border border-slate-300 p-2 text-slate-900"
                      />
                      <input
                        type="date"
                        value={item.date}
                        onChange={(e) => updateClassRow(idx, 'date', e.target.value)}
                        className="w-full sm:w-36 text-xs rounded border border-slate-300 p-2 text-slate-900"
                      />
                      <input
                        type="text"
                        placeholder="Time (e.g. 10:00 AM)"
                        value={item.time}
                        onChange={(e) => updateClassRow(idx, 'time', e.target.value)}
                        className="w-full sm:w-32 text-xs rounded border border-slate-300 p-2 text-slate-900"
                      />
                      {classesMissed.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeClassRow(idx)}
                          className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {!missesClasses && (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>No class absence reported. This leave request falls entirely during non-class hours or weekend.</span>
              </div>
            )}

            <div className="flex justify-between items-center pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
              <button
                type="button"
                onClick={() => {
                  if (validateStep2()) setStep(3);
                }}
                className="px-5 py-2 text-xs font-bold text-white bg-iim-navy hover:bg-blue-900 rounded-lg transition flex items-center gap-2"
              >
                Review & Undertaking
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Undertaking */}
        {step === 3 && (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Application Summary & Routing
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-500">Student:</span>{' '}
                  <span className="font-bold">{currentUser?.full_name} ({currentUser?.roll_number})</span>
                </div>
                <div>
                  <span className="text-slate-500">Batch Program:</span>{' '}
                  <span className="font-bold text-iim-navy">{batch}</span>
                </div>
                <div>
                  <span className="text-slate-500">Routing Office:</span>{' '}
                  <span className="font-bold text-amber-800">
                    Office {batch.includes('DSAI') ? 'DSAI' : 'MPP'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">Parent Name & Phone:</span>{' '}
                  <span className="font-bold">{parentName} ({parentPhone})</span>
                </div>
                <div>
                  <span className="text-slate-500">Leaving Time:</span>{' '}
                  <span className="font-bold">{new Date(leavingDate).toLocaleString('en-IN')}</span>
                </div>
                <div>
                  <span className="text-slate-500">Returning Time:</span>{' '}
                  <span className="font-bold">{new Date(returningDate).toLocaleString('en-IN')}</span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-slate-500">Calculated Duration:</span>{' '}
                  <span className="font-bold text-amber-900 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                    {duration ? `${duration.days} Days, ${duration.hours} Hours (${duration.totalHours} Total Hours)` : '0 Days, 0 Hours'}
                  </span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-slate-500">Destination:</span>{' '}
                  <span className="font-medium text-slate-800">{destination}</span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-slate-500">Purpose:</span>{' '}
                  <span className="font-medium text-slate-800">{reason}</span>
                </div>
              </div>
            </div>

            {/* Undertaking */}
            <div className="p-4 border-2 border-dashed border-slate-300 rounded-xl bg-amber-50/40">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={undertakingAgreed}
                  onChange={(e) => setUndertakingAgreed(e.target.checked)}
                  className="w-4 h-4 mt-0.5 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                />
                <div className="text-xs text-slate-700 leading-relaxed">
                  <span className="font-bold text-slate-900 block mb-1">
                    Student Undertaking & Declaration <span className="text-red-500">*</span>
                  </span>
                  I hereby declare that the travel details provided above are authentic. My parent/guardian
                  ({parentName}, {parentPhone}) has consented to this journey. I will return to campus by the
                  stipulated return deadline and abide by all institutional rules of IIM Sambalpur.
                </div>
              </label>
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-slate-200">
              <button
                type="button"
                disabled={loading}
                onClick={() => setStep(2)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
              <button
                type="submit"
                disabled={loading || !undertakingAgreed}
                className="px-6 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition flex items-center gap-2 shadow-md disabled:opacity-50"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                Submit Leave Application
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
