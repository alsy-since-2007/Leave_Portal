'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import ChangePasswordModal from '@/components/common/ChangePasswordModal';
import {
  GraduationCap,
  Building2,
  BookOpen,
  Home,
  KeyRound,
  ShieldCheck,
  LogOut,
  User,
} from 'lucide-react';

export default function Header() {
  const { currentUser, logout, isAuthenticated } = useAuth();
  const [showChangePassword, setShowChangePassword] = useState(false);

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'STUDENT':
        return <GraduationCap className="w-4 h-4 text-blue-600" />;
      case 'OFFICE':
        return <Building2 className="w-4 h-4 text-amber-600" />;
      case 'AO':
        return <BookOpen className="w-4 h-4 text-purple-600" />;
      case 'HOSTEL_INCHARGE':
        return <Home className="w-4 h-4 text-indigo-600" />;
      case 'GATE':
        return <KeyRound className="w-4 h-4 text-emerald-600" />;
      case 'ADMIN':
        return <ShieldCheck className="w-4 h-4 text-rose-600" />;
      default:
        return <User className="w-4 h-4 text-slate-600" />;
    }
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'STUDENT':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'OFFICE':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'AO':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'HOSTEL_INCHARGE':
        return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'GATE':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'ADMIN':
        return 'bg-rose-100 text-rose-800 border-rose-200';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  return (
    <header className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-40">
      {/* Top Gold Accent Stripe */}
      <div className="h-1.5 bg-gradient-to-r from-iim-navy via-amber-500 to-iim-navy w-full" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Institutional Logo & Title */}
          <Link href="/" className="flex items-center gap-3.5 group">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-iim-navy to-slate-900 flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform flex-shrink-0 border-2 border-amber-500/40">
              <span className="font-serif font-black text-xl tracking-tighter text-amber-400">IIM</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-semibold tracking-wider text-amber-600 uppercase font-sans">
                  भारतीय प्रबंध संस्थान संबलपुर
                </span>
              </div>
              <h1 className="text-lg font-bold text-slate-900 tracking-tight leading-tight flex items-center gap-1.5">
                <span>IIM Sambalpur</span>
                <span className="text-slate-400 font-normal text-sm">|</span>
                <span className="text-iim-navy font-semibold text-sm">Digital Leave Portal</span>
              </h1>
            </div>
          </Link>

          {/* Authenticated User Status & Logout (No Role Switcher!) */}
          {isAuthenticated && currentUser ? (
            <div className="flex items-center gap-4">
              <div className="flex flex-col items-end text-right">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-900">{currentUser.full_name}</span>
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${getRoleBadge(
                      currentUser.role
                    )}`}
                  >
                    {currentUser.role === 'HOSTEL_INCHARGE'
                      ? 'HOSTEL IN-CHARGE'
                      : currentUser.role}
                  </span>
                </div>
                <span className="text-[11px] text-slate-500 font-mono">
                  {currentUser.role === 'STUDENT'
                    ? `${currentUser.roll_number} • ${currentUser.batch || 'BS - DSAI 1'}`
                    : currentUser.role === 'OFFICE'
                    ? `Office - ${currentUser.office_department || 'General'}`
                    : currentUser.username}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setShowChangePassword(true)}
                className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
                title="Change account password"
              >
                <KeyRound className="w-3.5 h-3.5 text-amber-600" />
                <span className="hidden sm:inline">Change Password</span>
              </button>

              <button
                type="button"
                onClick={logout}
                className="px-3.5 py-2 bg-slate-100 hover:bg-red-50 text-slate-700 hover:text-red-700 border border-slate-200 hover:border-red-200 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
                title="Log out of system"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          ) : (
            <div className="text-xs font-bold text-slate-500">
              <span className="bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
                Institutional Access Portal
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Change Password Modal */}
      {showChangePassword && (
        <ChangePasswordModal
          isOpen={showChangePassword}
          onClose={() => setShowChangePassword(false)}
        />
      )}
    </header>
  );
}
