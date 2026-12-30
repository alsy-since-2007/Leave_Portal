'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import {
  Lock,
  User,
  Eye,
  EyeOff,
  ShieldCheck,
  GraduationCap,
  Building2,
  BookOpen,
  Home,
  KeyRound,
  Loader2,
  AlertCircle,
  Key,
} from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { login, showToast } = useAuth();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError('Please enter both User ID and password.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      const user = await login(username.trim(), password);

      showToast(`Welcome, ${user.full_name}! Logged in as ${user.role}.`, 'success');

      // Strict role-based redirect
      switch (user.role) {
        case 'STUDENT':
          router.push('/student');
          break;
        case 'OFFICE':
          router.push('/office');
          break;
        case 'AO':
          router.push('/ao');
          break;
        case 'HOSTEL_INCHARGE':
          router.push('/hostel-incharge');
          break;
        case 'GATE':
          router.push('/gate');
          break;
        case 'ADMIN':
          router.push('/admin');
          break;
        default:
          router.push('/');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Quick preset filler for immediate testing
  const setPreset = (u: string, p: string) => {
    setUsername(u);
    setPassword(p);
    setError('');
  };

  return (
    <div className="min-h-[85vh] flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        {/* Header Branding */}
        <div className="text-center space-y-2">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-iim-navy to-slate-900 mx-auto flex items-center justify-center text-white shadow-xl border-2 border-amber-500/40">
            <span className="font-serif font-black text-2xl tracking-tighter text-amber-400">IIM</span>
          </div>
          <span className="text-xs font-semibold tracking-wider text-amber-600 uppercase font-sans block">
            भारतीय प्रबंध संस्थान संबलपुर
          </span>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            IIM Sambalpur Leave Portal
          </h2>
          <p className="text-xs text-slate-500">
            Secure Role-Based Authentication System for BS Programs
          </p>
        </div>

        {/* Login Form Card */}
        <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-xl space-y-6">
          {error && (
            <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2.5 text-xs font-semibold text-red-700">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                User ID / Student Roll Number <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="e.g. 2025BSDSAI001, BSOFFICEDSAI..."
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-iim-navy focus:border-iim-navy text-slate-900 font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Enter your confidential password..."
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-iim-navy focus:border-iim-navy text-slate-900 font-medium"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-iim-navy hover:bg-blue-900 text-white rounded-xl text-xs font-bold tracking-wider uppercase transition flex items-center justify-center gap-2 shadow-lg disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
              Sign In to Portal
            </button>
          </form>

          {/* Institutional Compliance Notice */}
          <div className="pt-2 border-t border-slate-100 text-center">
            <p className="text-[11px] text-slate-400">
              Authorized institutional access only. Unauthorized attempts are monitored and recorded.
            </p>
          </div>
        </div>

        {/* Quick Testing Credentials Accordion / Preset Helper */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
            <Key className="w-4 h-4 text-amber-600" />
            <span>Evaluation Credentials Reference (Click any to Auto-Fill)</span>
          </div>

          {/* Student Test Profiles */}
          <div className="space-y-1.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Student Accounts (Multi-Student Testing)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
              {/* Student 1: Rahul Sharma (Clean) */}
              <button
                type="button"
                onClick={() => setPreset('MBA2026001', 'Yadav@2007')}
                className="text-left p-2.5 bg-white border border-slate-200 hover:border-blue-400 rounded-xl transition hover:shadow-sm group"
              >
                <div className="flex items-center justify-between text-blue-800 font-bold">
                  <span>Rahul Sharma (Clean - 0 Apps)</span>
                  <GraduationCap className="w-3.5 h-3.5 text-blue-600" />
                </div>
                <div className="text-slate-600 mt-1 font-mono text-[10px]">
                  Roll: <strong>MBA2026001</strong>
                </div>
                <div className="text-slate-500 font-mono text-[10px]">
                  Pass: <strong>Yadav@2007</strong>
                </div>
              </button>

              {/* Student 2: Ananya Roy (Office Review) */}
              <button
                type="button"
                onClick={() => setPreset('MBA2026012', 'password123')}
                className="text-left p-2.5 bg-white border border-slate-200 hover:border-amber-400 rounded-xl transition hover:shadow-sm group"
              >
                <div className="flex items-center justify-between text-amber-800 font-bold">
                  <span>Ananya Roy (Office Review)</span>
                  <GraduationCap className="w-3.5 h-3.5 text-amber-600" />
                </div>
                <div className="text-slate-600 mt-1 font-mono text-[10px]">
                  Roll: <strong>MBA2026012</strong>
                </div>
                <div className="text-slate-500 font-mono text-[10px]">
                  Pass: <strong>password123</strong>
                </div>
              </button>

              {/* Student 3: Vikas Verma (AO Review) */}
              <button
                type="button"
                onClick={() => setPreset('MBA2026025', 'password123')}
                className="text-left p-2.5 bg-white border border-slate-200 hover:border-purple-400 rounded-xl transition hover:shadow-sm group"
              >
                <div className="flex items-center justify-between text-purple-800 font-bold">
                  <span>Vikas Verma (AO Review)</span>
                  <GraduationCap className="w-3.5 h-3.5 text-purple-600" />
                </div>
                <div className="text-slate-600 mt-1 font-mono text-[10px]">
                  Roll: <strong>MBA2026025</strong>
                </div>
                <div className="text-slate-500 font-mono text-[10px]">
                  Pass: <strong>password123</strong>
                </div>
              </button>

              {/* Student 4: Sneha Reddy (Hostel Review) */}
              <button
                type="button"
                onClick={() => setPreset('MBA2026038', 'password123')}
                className="text-left p-2.5 bg-white border border-slate-200 hover:border-indigo-400 rounded-xl transition hover:shadow-sm group"
              >
                <div className="flex items-center justify-between text-indigo-800 font-bold">
                  <span>Sneha Reddy (Hostel Review)</span>
                  <GraduationCap className="w-3.5 h-3.5 text-indigo-600" />
                </div>
                <div className="text-slate-600 mt-1 font-mono text-[10px]">
                  Roll: <strong>MBA2026038</strong>
                </div>
                <div className="text-slate-500 font-mono text-[10px]">
                  Pass: <strong>password123</strong>
                </div>
              </button>
            </div>
          </div>

          {/* Institutional Reviewer Accounts */}
          <div className="space-y-1.5 pt-2 border-t border-slate-200/70">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Institutional Authorities & Security
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
              {/* Office DSAI */}
              <button
                type="button"
                onClick={() => setPreset('BSOFFICEDSAI', 'dsai@office')}
                className="text-left p-2.5 bg-white border border-slate-200 hover:border-amber-400 rounded-xl transition hover:shadow-sm group"
              >
                <div className="flex items-center justify-between text-amber-800 font-bold">
                  <span>Office - DSAI</span>
                  <Building2 className="w-3.5 h-3.5 text-amber-600" />
                </div>
                <div className="text-slate-600 mt-1 font-mono text-[10px]">
                  ID: <strong>BSOFFICEDSAI</strong>
                </div>
                <div className="text-slate-500 font-mono text-[10px]">
                  Pass: <strong>dsai@office</strong>
                </div>
              </button>

              {/* Office MPP */}
              <button
                type="button"
                onClick={() => setPreset('BSOFFICEMPP', 'mpp@office')}
                className="text-left p-2.5 bg-white border border-slate-200 hover:border-amber-400 rounded-xl transition hover:shadow-sm group"
              >
                <div className="flex items-center justify-between text-amber-800 font-bold">
                  <span>Office - MPP</span>
                  <Building2 className="w-3.5 h-3.5 text-amber-600" />
                </div>
                <div className="text-slate-600 mt-1 font-mono text-[10px]">
                  ID: <strong>BSOFFICEMPP</strong>
                </div>
                <div className="text-slate-500 font-mono text-[10px]">
                  Pass: <strong>mpp@office</strong>
                </div>
              </button>

              {/* AO */}
              <button
                type="button"
                onClick={() => setPreset('AOBS', 'AO@BSprogram')}
                className="text-left p-2.5 bg-white border border-slate-200 hover:border-purple-400 rounded-xl transition hover:shadow-sm group"
              >
                <div className="flex items-center justify-between text-purple-800 font-bold">
                  <span>Academic Officer</span>
                  <BookOpen className="w-3.5 h-3.5 text-purple-600" />
                </div>
                <div className="text-slate-600 mt-1 font-mono text-[10px]">
                  ID: <strong>AOBS</strong>
                </div>
                <div className="text-slate-500 font-mono text-[10px]">
                  Pass: <strong>AO@BSprogram</strong>
                </div>
              </button>

              {/* Hostel In-Charge */}
              <button
                type="button"
                onClick={() => setPreset('HIIIMSBP', 'HI@BS')}
                className="text-left p-2.5 bg-white border border-slate-200 hover:border-indigo-400 rounded-xl transition hover:shadow-sm group"
              >
                <div className="flex items-center justify-between text-indigo-800 font-bold">
                  <span>Hostel In-Charge</span>
                  <Home className="w-3.5 h-3.5 text-indigo-600" />
                </div>
                <div className="text-slate-600 mt-1 font-mono text-[10px]">
                  ID: <strong>HIIIMSBP</strong>
                </div>
                <div className="text-slate-500 font-mono text-[10px]">
                  Pass: <strong>HI@BS</strong>
                </div>
              </button>

              {/* Gate Security */}
              <button
                type="button"
                onClick={() => setPreset('GATEBS', 'gate@iimsambalpur')}
                className="text-left p-2.5 bg-white border border-slate-200 hover:border-emerald-400 rounded-xl transition hover:shadow-sm group"
              >
                <div className="flex items-center justify-between text-emerald-800 font-bold">
                  <span>Gate Security</span>
                  <KeyRound className="w-3.5 h-3.5 text-emerald-600" />
                </div>
                <div className="text-slate-600 mt-1 font-mono text-[10px]">
                  ID: <strong>GATEBS</strong>
                </div>
                <div className="text-slate-500 font-mono text-[10px]">
                  Pass: <strong>gate@iimsambalpur</strong>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
