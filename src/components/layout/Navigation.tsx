'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import {
  GraduationCap,
  Building2,
  BookOpen,
  Home,
  KeyRound,
  ShieldCheck,
  FileText,
  Clock,
  Layers,
} from 'lucide-react';

export default function Navigation() {
  const pathname = usePathname();
  const { currentUser, isAuthenticated } = useAuth();

  // If user is at /login or not authenticated, do not show navigation
  if (!isAuthenticated || !currentUser || pathname === '/login') {
    return null;
  }

  // Generate role-specific contextual navigation (No cross-navigation allowed!)
  const getRoleLinks = () => {
    switch (currentUser.role) {
      case 'STUDENT':
        return [
          { label: 'My Applications', href: '/student', icon: FileText },
        ];
      case 'OFFICE':
        return [
          {
            label: `Office Dashboard (${currentUser.office_department || 'All'} Queue)`,
            href: '/office',
            icon: Building2,
          },
        ];
      case 'AO':
        return [
          { label: 'Academic Officer Review Queue', href: '/ao', icon: BookOpen },
        ];
      case 'HOSTEL_INCHARGE':
        return [
          { label: 'Hostel In-Charge Clearance Desk', href: '/hostel-incharge', icon: Home },
        ];
      case 'GATE':
        return [
          { label: 'Gate Security Scanner & Checkpoint', href: '/gate', icon: KeyRound },
        ];
      case 'ADMIN':
        return [
          { label: 'System Administration & Logs', href: '/admin', icon: ShieldCheck },
        ];
      default:
        return [];
    }
  };

  const links = getRoleLinks();

  return (
    <nav className="bg-slate-900 text-white border-b border-slate-800 shadow-inner">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between py-2.5">
          <div className="flex items-center gap-3">
            <span className="text-[11px] uppercase tracking-wider font-bold text-amber-400 bg-amber-400/10 px-2.5 py-1 rounded border border-amber-400/20">
              {currentUser.role === 'HOSTEL_INCHARGE'
                ? 'Hostel In-Charge Portal'
                : currentUser.role === 'OFFICE'
                ? `Office (${currentUser.office_department || 'General'}) Portal`
                : `${currentUser.role} Portal`}
            </span>

            <div className="flex items-center gap-2">
              {links.map((link) => {
                const Icon = link.icon;
                const isActive = pathname === link.href;

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                      isActive
                        ? 'bg-amber-500 text-slate-950 shadow-md'
                        : 'text-slate-300 hover:text-white hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{link.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="text-[11px] text-slate-400 hidden sm:block">
            {currentUser.role === 'STUDENT' && (
              <span>Batch: <strong className="text-white">{currentUser.batch || 'BS - DSAI 1'}</strong></span>
            )}
            {currentUser.role === 'OFFICE' && (
              <span>Department: <strong className="text-white">BS - {currentUser.office_department}</strong></span>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
