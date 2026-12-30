'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { FullLeaveApplicationDetails, GateRecord } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';
import jsQR from 'jsqr';
import {
  Search,
  CheckCircle2,
  AlertOctagon,
  LogOut,
  LogIn,
  Clock,
  MapPin,
  Calendar,
  Loader2,
  ShieldCheck,
  User,
  Camera,
  CameraOff,
  Upload,
  Sparkles,
} from 'lucide-react';

export default function GatePassScanner() {
  const { showToast } = useAuth();
  const searchParams = useSearchParams();

  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [scanResult, setScanResult] = useState<{
    isValid: boolean;
    reasonMessage: string;
    isExpired: boolean;
    isApproved: boolean;
    application: FullLeaveApplicationDetails;
    gateRecords: GateRecord[];
  } | null>(null);
  const [gateName, setGateName] = useState('Main Campus Gate 1');
  const [notes, setNotes] = useState('');

  // Camera QR Scanner states
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const performVerification = useCallback(
    async (searchQuery: string) => {
      if (!searchQuery || !searchQuery.trim()) return;

      try {
        setLoading(true);
        const res = await fetch('/api/gate/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: searchQuery.trim() }),
        });

        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || 'Failed to verify gate pass');
        }

        setScanResult(data);
        if (data.isValid) {
          showToast('✓ VALID LEAVE PASS: Student authorized to pass gate', 'success');
        } else {
          showToast(`❌ ACCESS DENIED: ${data.reasonMessage}`, 'error');
        }
      } catch (err: unknown) {
        showToast(err instanceof Error ? err.message : 'Pass lookup failed', 'error');
        setScanResult(null);
      } finally {
        setLoading(false);
      }
    },
    [showToast]
  );

  // Auto-verify if URL parameters are provided (e.g. ?query=LS-2026-00004 or from QR scan link)
  useEffect(() => {
    const urlQuery = searchParams.get('query') || searchParams.get('id') || searchParams.get('roll');
    if (urlQuery) {
      setQuery(urlQuery);
      performVerification(urlQuery);
    }
  }, [searchParams, performVerification]);

  const handleVerify = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    performVerification(query);
  };

  // Camera QR Code Scanner logic
  const stopCamera = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  }, []);

  const scanQRCodeFrame = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    if (video.readyState === video.HAVE_ENOUGH_DATA && ctx) {
      canvas.height = video.videoHeight;
      canvas.width = video.videoWidth;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: 'dontInvert',
      });

      if (code && code.data) {
        console.log('[QR SCANNER] Detected QR Code Data:', code.data);
        stopCamera();
        setQuery(code.data);
        performVerification(code.data);
        return;
      }
    }

    animationFrameRef.current = requestAnimationFrame(scanQRCodeFrame);
  }, [stopCamera, performVerification]);

  const startCamera = async () => {
    try {
      setCameraError(null);
      setIsCameraActive(true);

      const constraints = {
        video: {
          facingMode: 'environment', // Use rear camera on phones, fallback to webcam on desktop
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.setAttribute('playsinline', 'true');
        await videoRef.current.play();
        animationFrameRef.current = requestAnimationFrame(scanQRCodeFrame);
      }
    } catch (err: unknown) {
      console.error('Camera access error:', err);
      const errMsg = err instanceof Error ? err.message : 'Unable to access camera';
      setCameraError(`Camera Error: ${errMsg}. Please check browser permissions.`);
      setIsCameraActive(false);
    }
  };

  // Image Upload / Drag & Drop QR decoder
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height);

        if (code && code.data) {
          showToast('✓ QR Code extracted from image!', 'success');
          setQuery(code.data);
          performVerification(code.data);
        } else {
          showToast('No QR code detected in the uploaded image. Please try another image.', 'error');
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  const handleRecordMovement = async (action: 'exit' | 'return') => {
    if (!scanResult?.application) return;

    try {
      setActionLoading(true);
      const res = await fetch('/api/gate/record', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          application_id: scanResult.application.application_id,
          action,
          gate_name: gateName,
          notes: notes.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || `Failed to record campus ${action}`);
      }

      showToast(`Campus ${action.toUpperCase()} recorded successfully at ${gateName}!`, 'success');
      setNotes('');
      performVerification(scanResult.application.application_id);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to record movement', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Search & Scanner Input Card */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              <span>Campus Gate Security Scanner & Terminal</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Live Camera QR Scanner • Roll Number Search • Application ID Lookup
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-500 font-medium">Checkpoint:</span>
            <select
              value={gateName}
              onChange={(e) => setGateName(e.target.value)}
              className="text-xs font-semibold bg-slate-100 border border-slate-300 rounded-lg px-2.5 py-1 text-slate-800"
            >
              <option value="Main Campus Gate 1">Main Campus Gate 1</option>
              <option value="Hostel Perimeter Gate 2">Hostel Perimeter Gate 2</option>
              <option value="Executive Block Gate 3">Executive Block Gate 3</option>
            </select>
          </div>
        </div>

        {/* Scanner Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          {!isCameraActive ? (
            <button
              type="button"
              onClick={startCamera}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-sm"
            >
              <Camera className="w-4 h-4" />
              <span>📷 Start Camera QR Scanner</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={stopCamera}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-sm"
            >
              <CameraOff className="w-4 h-4" />
              <span>Stop Camera</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition flex items-center gap-2 border border-slate-300"
          >
            <Upload className="w-4 h-4" />
            <span>Upload QR Image</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
          />
        </div>

        {/* Live Camera Viewfinder Modal / Window */}
        {isCameraActive && (
          <div className="relative rounded-2xl overflow-hidden bg-slate-950 border-2 border-emerald-500 shadow-xl max-w-md mx-auto aspect-video sm:aspect-square flex items-center justify-center">
            <video ref={videoRef} className="w-full h-full object-cover" />
            <canvas ref={canvasRef} className="hidden" />

            {/* Target Reticle Overlay */}
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
              <div className="w-48 h-48 border-2 border-dashed border-emerald-400 rounded-2xl animate-pulse flex items-center justify-center bg-emerald-500/10">
                <span className="text-[11px] font-bold text-emerald-300 bg-slate-900/80 px-2 py-1 rounded">
                  Point Camera at QR Code
                </span>
              </div>
            </div>
          </div>
        )}

        {cameraError && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 font-medium">
            {cameraError}
          </div>
        )}

        {/* Input Form */}
        <form onSubmit={handleVerify} className="flex flex-col sm:flex-row gap-3 pt-2">
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              required
              placeholder="Type Roll Number (e.g. 2025BSDSAI001), Pass ID (LS-2026-00004), or scan QR..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 text-sm rounded-xl border-2 border-slate-300 focus:border-iim-navy focus:outline-none text-slate-900 font-medium shadow-inner font-mono"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 bg-iim-navy hover:bg-blue-900 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 shadow-md disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            Verify Pass
          </button>
        </form>

        {/* Quick Test Preset Buttons */}
        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-400 font-medium">Quick Test:</span>
          <button
            type="button"
            onClick={() => {
              setQuery('LS-2026-00004');
              performVerification('LS-2026-00004');
            }}
            className="px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-300 rounded hover:bg-emerald-100 font-mono font-semibold"
          >
            Pass LS-2026-00004 (Approved)
          </button>
          <button
            type="button"
            onClick={() => {
              setQuery('2025BSDSAI001');
              performVerification('2025BSDSAI001');
            }}
            className="px-2.5 py-1 bg-blue-50 text-blue-800 border border-blue-300 rounded hover:bg-blue-100 font-mono font-semibold"
          >
            Roll 2025BSDSAI001 (Rahul Sharma)
          </button>
          <button
            type="button"
            onClick={() => {
              setQuery('2025BSMPP001');
              performVerification('2025BSMPP001');
            }}
            className="px-2.5 py-1 bg-purple-50 text-purple-800 border border-purple-300 rounded hover:bg-purple-100 font-mono font-semibold"
          >
            Roll 2025BSMPP001 (Priya Patel)
          </button>
          <button
            type="button"
            onClick={() => {
              setQuery('LS-2026-00001');
              performVerification('LS-2026-00001');
            }}
            className="px-2.5 py-1 bg-amber-50 text-amber-800 border border-amber-300 rounded hover:bg-amber-100 font-mono font-semibold"
          >
            Pass LS-2026-00001 (Pending Office)
          </button>
        </div>
      </div>

      {/* Verification Result Display */}
      {scanResult && (
        <div className="space-y-4 animate-in fade-in zoom-in-95 duration-200">
          {/* Large Status Card */}
          <div
            className={`p-6 rounded-2xl border-2 shadow-lg flex flex-col md:flex-row items-center justify-between gap-6 ${
              scanResult.isValid
                ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                : 'bg-red-50 border-red-500 text-red-950'
            }`}
          >
            <div className="flex items-center gap-4 text-center md:text-left">
              <div
                className={`w-16 h-16 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-md ${
                  scanResult.isValid ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'
                }`}
              >
                {scanResult.isValid ? (
                  <CheckCircle2 className="w-10 h-10 stroke-[2.5]" />
                ) : (
                  <AlertOctagon className="w-10 h-10 stroke-[2.5]" />
                )}
              </div>
              <div>
                <span
                  className={`text-xs font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full ${
                    scanResult.isValid ? 'bg-emerald-200 text-emerald-900' : 'bg-red-200 text-red-900'
                  }`}
                >
                  GATE SECURITY DECISION
                </span>
                <h3 className="text-2xl font-black tracking-tight mt-1">
                  {scanResult.isValid ? '✓ VALID CAMPUS OUTPASS' : '❌ ACCESS DENIED / INVALID PASS'}
                </h3>
                <p className="text-sm font-medium mt-0.5 opacity-90">{scanResult.reasonMessage}</p>
              </div>
            </div>

            {/* Quick Movement Buttons */}
            {scanResult.isValid && (
              <div className="flex flex-wrap sm:flex-nowrap gap-3 w-full md:w-auto">
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => handleRecordMovement('exit')}
                  className="flex-1 md:flex-none px-5 py-3 bg-blue-700 hover:bg-blue-800 text-white font-bold rounded-xl text-xs transition flex items-center justify-center gap-2 shadow-md disabled:opacity-50"
                >
                  <LogOut className="w-4 h-4" />
                  Record Campus Exit
                </button>
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => handleRecordMovement('return')}
                  className="flex-1 md:flex-none px-5 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-xs transition flex items-center justify-center gap-2 shadow-md disabled:opacity-50"
                >
                  <LogIn className="w-4 h-4" />
                  Record Campus Return
                </button>
              </div>
            )}
          </div>

          {/* Student Profile & Pass Data */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center gap-4 pb-4 border-b border-slate-200">
              <div className="w-12 h-12 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold text-lg">
                <User className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-base font-bold text-slate-900">
                  {scanResult.application.student_name}
                </h4>
                <p className="text-xs text-slate-500">
                  Roll No: <span className="font-mono font-bold text-slate-800">{scanResult.application.roll_number}</span> • Batch: <span className="font-semibold text-iim-navy">{scanResult.application.batch}</span>
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 py-4 border-b border-slate-200 text-xs">
              <div>
                <span className="text-slate-500 block">Application ID</span>
                <span className="font-mono font-bold text-iim-navy text-sm">
                  {scanResult.application.application_id}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Destination</span>
                <span className="font-bold text-slate-800">{scanResult.application.destination}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Departure Window</span>
                <span className="font-semibold text-slate-800">
                  {new Date(scanResult.application.leaving_date).toLocaleString('en-IN')}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Return Curfew Deadline</span>
                <span className="font-semibold text-slate-800">
                  {new Date(scanResult.application.returning_date).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Optional notes for security movement */}
            {scanResult.isValid && (
              <div className="pt-4 flex flex-col sm:flex-row gap-3 items-center">
                <input
                  type="text"
                  placeholder="Optional security remark (e.g. Travel mode, accompanied by parent, luggage pass)"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="flex-1 text-xs border border-slate-300 rounded-lg p-2.5 text-slate-900 w-full"
                />
              </div>
            )}
          </div>

          {/* Gate Movement History for this pass */}
          {scanResult.gateRecords && scanResult.gateRecords.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">
                Logged Movements for Pass ({scanResult.application.application_id})
              </h4>
              <div className="space-y-2">
                {scanResult.gateRecords.map((rec) => (
                  <div
                    key={rec.id}
                    className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <Clock className="w-4 h-4 text-slate-400" />
                      <div>
                        <span className="font-bold text-slate-800">{rec.gate_name}</span>
                        {rec.notes && <p className="text-[11px] text-slate-500">{rec.notes}</p>}
                      </div>
                    </div>
                    <div className="text-right">
                      {rec.exit_time && (
                        <div className="text-blue-700 font-semibold">
                          Exit: {new Date(rec.exit_time).toLocaleTimeString('en-IN')}
                        </div>
                      )}
                      {rec.return_time && (
                        <div className="text-emerald-700 font-semibold">
                          Return: {new Date(rec.return_time).toLocaleTimeString('en-IN')}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
