'use client';

import React, { useState, useEffect } from 'react';
import { UserProfile, UserRole, BatchType, OfficeDepartment } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';
import {
  Users,
  Shield,
  Key,
  Plus,
  Loader2,
  Check,
  X,
  Edit2,
  Eye,
  EyeOff,
  Building,
  GraduationCap,
  Upload,
} from 'lucide-react';
import BulkUserImportModal from './BulkUserImportModal';

const ROLE_LABELS: Record<UserRole, string> = {
  STUDENT: 'Student',
  OFFICE: 'Administrative Office',
  AO: 'Academic Officer (AO)',
  HOSTEL_INCHARGE: 'Hostel In-Charge',
  GATE: 'Gate Security',
  ADMIN: 'System Administrator',
};

const ROLES: UserRole[] = ['STUDENT', 'OFFICE', 'AO', 'HOSTEL_INCHARGE', 'GATE', 'ADMIN'];
const BATCHES: BatchType[] = ['BS - DSAI 1', 'BS - DSAI 2', 'BS - MPP 1', 'BS - MPP 2'];
const DEPARTMENTS: OfficeDepartment[] = ['DSAI', 'MPP'];

export default function UserManagementTable() {
  const { showToast } = useAuth();
  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);

  // Password visibility map
  const [showPassword, setShowPassword] = useState<Record<string, boolean>>({});

  // Password reset state
  const [editingPasswordId, setEditingPasswordId] = useState<string | null>(null);
  const [newPasswordValue, setNewPasswordValue] = useState('');

  // Add User Modal State
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [isBulkImportOpen, setIsBulkImportOpen] = useState(false);
  const [newUser, setNewUser] = useState({
    full_name: '',
    username: '',
    password: '',
    email: '',
    role: 'STUDENT' as UserRole,
    roll_number: '',
    batch: 'BS - DSAI 1' as BatchType,
    department: 'DSAI' as OfficeDepartment,
    phone_number: '',
  });
  const [isSubmittingNewUser, setIsSubmittingNewUser] = useState(false);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/users');
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setProfiles(data.profiles || []);
        }
      }
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleRoleChange = async (userId: string, newRole: UserRole) => {
    try {
      setSavingId(userId);
      const res = await fetch('/api/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId, role: newRole }),
      });

      const data = await res.json();
      if (data.success) {
        showToast(`Updated role to ${ROLE_LABELS[newRole]}`, 'success');
        setProfiles(profiles.map((p) => (p.id === userId ? { ...p, role: newRole } : p)));
      } else {
        showToast(`Failed to update role: ${data.error}`, 'error');
      }
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Update failed', 'error');
    } finally {
      setSavingId(null);
    }
  };

  const handlePasswordSave = async (userId: string) => {
    if (!newPasswordValue.trim()) {
      showToast('Password cannot be empty', 'error');
      return;
    }

    try {
      setSavingId(userId);
      const res = await fetch('/api/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId, password: newPasswordValue.trim() }),
      });

      const data = await res.json();
      if (data.success) {
        showToast('Password updated successfully', 'success');
        setProfiles(profiles.map((p) => (p.id === userId ? { ...p, password: newPasswordValue.trim() } : p)));
        setEditingPasswordId(null);
        setNewPasswordValue('');
      } else {
        showToast(`Failed to update password: ${data.error}`, 'error');
      }
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Password update failed', 'error');
    } finally {
      setSavingId(null);
    }
  };

  const handleBatchChange = async (userId: string, batch: BatchType) => {
    try {
      setSavingId(userId);
      const res = await fetch('/api/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId, batch }),
      });

      const data = await res.json();
      if (data.success) {
        showToast(`Assigned batch ${batch}`, 'success');
        setProfiles(profiles.map((p) => (p.id === userId ? { ...p, batch } : p)));
      }
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Batch update failed', 'error');
    } finally {
      setSavingId(null);
    }
  };

  const handleDeptChange = async (userId: string, department: OfficeDepartment) => {
    try {
      setSavingId(userId);
      const res = await fetch('/api/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId, department }),
      });

      const data = await res.json();
      if (data.success) {
        showToast(`Assigned department ${department}`, 'success');
        setProfiles(profiles.map((p) => (p.id === userId ? { ...p, department } : p)));
      }
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Department update failed', 'error');
    } finally {
      setSavingId(null);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUser.username || !newUser.password || !newUser.full_name || !newUser.email) {
      showToast('Please fill all mandatory fields', 'error');
      return;
    }

    try {
      setIsSubmittingNewUser(true);
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newUser,
          roll_number: newUser.role === 'STUDENT' ? newUser.roll_number || newUser.username : undefined,
          batch: newUser.role === 'STUDENT' ? newUser.batch : undefined,
          department: newUser.role === 'OFFICE' ? newUser.department : undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to create user');
      }

      showToast(`User ${data.profile.full_name} created successfully!`, 'success');
      setIsAddUserOpen(false);
      setNewUser({
        full_name: '',
        username: '',
        password: '',
        email: '',
        role: 'STUDENT',
        roll_number: '',
        batch: 'BS - DSAI 1',
        department: 'DSAI',
        phone_number: '',
      });
      fetchUsers();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Creation failed', 'error');
    } finally {
      setIsSubmittingNewUser(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden space-y-4">
      {/* Header & Controls */}
      <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-4 h-4 text-iim-navy" />
            <span>Configurable User Credentials & Access Control</span>
          </h3>
          <p className="text-xs text-slate-500">
            Manage institutional credentials, passwords, role assignments, student batches, and office departments.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setIsBulkImportOpen(true)}
            className="px-3.5 py-2 bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 text-xs font-bold rounded-xl transition flex items-center gap-1.5 shadow-sm"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Bulk CSV Import</span>
          </button>

          <button
            type="button"
            onClick={() => setIsAddUserOpen(true)}
            className="px-4 py-2 bg-iim-navy hover:bg-blue-900 text-white text-xs font-bold rounded-xl transition flex items-center gap-2 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add Single User</span>
          </button>
        </div>
      </div>

      {/* Users Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
              <th className="py-3 px-4">User Details</th>
              <th className="py-3 px-4">Login User ID</th>
              <th className="py-3 px-4">Configured Password</th>
              <th className="py-3 px-4">Batch / Office Dept</th>
              <th className="py-3 px-4">Assigned Institutional Role</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {profiles.map((profile) => {
              const isEditingPwd = editingPasswordId === profile.id;
              const isPwdVisible = showPassword[profile.id] || false;

              return (
                <tr key={profile.id} className="hover:bg-slate-50/75 transition-colors">
                  {/* Name & Email */}
                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-900">{profile.full_name}</div>
                    <div className="text-slate-500 font-mono text-[11px]">{profile.email}</div>
                  </td>

                  {/* Username / Roll */}
                  <td className="py-3 px-4">
                    <span className="font-mono font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                      {profile.username}
                    </span>
                    {profile.roll_number && profile.roll_number !== profile.username && (
                      <span className="block text-[10px] text-slate-400 font-mono mt-0.5">
                        Roll: {profile.roll_number}
                      </span>
                    )}
                  </td>

                  {/* Password & Reset */}
                  <td className="py-3 px-4">
                    {isEditingPwd ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={newPasswordValue}
                          onChange={(e) => setNewPasswordValue(e.target.value)}
                          placeholder="New password"
                          className="px-2 py-1 text-xs border border-blue-400 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono"
                        />
                        <button
                          type="button"
                          onClick={() => handlePasswordSave(profile.id)}
                          disabled={savingId === profile.id}
                          className="p-1 bg-emerald-600 text-white rounded hover:bg-emerald-700"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPasswordId(null);
                            setNewPasswordValue('');
                          }}
                          className="p-1 bg-slate-200 text-slate-700 rounded hover:bg-slate-300"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-slate-700">
                          {isPwdVisible ? profile.password : '••••••••'}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setShowPassword((prev) => ({ ...prev, [profile.id]: !prev[profile.id] }))
                          }
                          className="text-slate-400 hover:text-slate-600"
                        >
                          {isPwdVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPasswordId(profile.id);
                            setNewPasswordValue(profile.password || '');
                          }}
                          className="text-[11px] text-blue-600 hover:underline flex items-center gap-0.5 ml-1"
                        >
                          <Edit2 className="w-3 h-3" />
                          <span>Change</span>
                        </button>
                      </div>
                    )}
                  </td>

                  {/* Batch / Dept */}
                  <td className="py-3 px-4">
                    {profile.role === 'STUDENT' ? (
                      <select
                        value={profile.batch || 'BS - DSAI 1'}
                        disabled={savingId === profile.id}
                        onChange={(e) => handleBatchChange(profile.id, e.target.value as BatchType)}
                        className="text-[11px] font-semibold rounded border border-slate-300 px-2 py-0.5 bg-white text-slate-800"
                      >
                        {BATCHES.map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </select>
                    ) : profile.role === 'OFFICE' ? (
                      <select
                        value={profile.department || 'DSAI'}
                        disabled={savingId === profile.id}
                        onChange={(e) => handleDeptChange(profile.id, e.target.value as OfficeDepartment)}
                        className="text-[11px] font-semibold rounded border border-slate-300 px-2 py-0.5 bg-white text-slate-800"
                      >
                        {DEPARTMENTS.map((d) => (
                          <option key={d} value={d}>
                            Office {d}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span className="text-slate-400 text-[11px]">-</span>
                    )}
                  </td>

                  {/* Active Role */}
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <select
                        value={profile.role}
                        disabled={savingId === profile.id}
                        onChange={(e) => handleRoleChange(profile.id, e.target.value as UserRole)}
                        className="text-xs font-bold rounded-lg border border-slate-300 px-2.5 py-1 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        {ROLES.map((r) => (
                          <option key={r} value={r}>
                            {ROLE_LABELS[r]}
                          </option>
                        ))}
                      </select>
                      {savingId === profile.id && <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" />}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Add User Modal */}
      {isAddUserOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Users className="w-5 h-5 text-iim-navy" />
                <span>Create Institutional User Account</span>
              </h3>
              <button
                onClick={() => setIsAddUserOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={newUser.full_name}
                    onChange={(e) => setNewUser({ ...newUser, full_name: e.target.value })}
                    placeholder="e.g. John Doe"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Institutional Email *</label>
                  <input
                    type="email"
                    required
                    value={newUser.email}
                    onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                    placeholder="john@iimsambalpur.ac.in"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Login Username (User ID) *</label>
                  <input
                    type="text"
                    required
                    value={newUser.username}
                    onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                    placeholder="e.g. 2025BSMPP002 or STAFF01"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono font-bold uppercase"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Password *</label>
                  <input
                    type="text"
                    required
                    value={newUser.password}
                    onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                    placeholder="Temporary password"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Role *</label>
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value as UserRole })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none font-semibold bg-white"
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {ROLE_LABELS[r]}
                    </option>
                  ))}
                </select>
              </div>

              {newUser.role === 'STUDENT' && (
                <div className="grid grid-cols-2 gap-3 p-3 bg-blue-50/60 rounded-xl border border-blue-200">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Student Batch *</label>
                    <select
                      value={newUser.batch}
                      onChange={(e) => setNewUser({ ...newUser, batch: e.target.value as BatchType })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none font-semibold bg-white"
                    >
                      {BATCHES.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Roll Number</label>
                    <input
                      type="text"
                      value={newUser.roll_number}
                      onChange={(e) => setNewUser({ ...newUser, roll_number: e.target.value })}
                      placeholder="e.g. 2025BSMPP002"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono"
                    />
                  </div>
                </div>
              )}

              {newUser.role === 'OFFICE' && (
                <div className="p-3 bg-amber-50/60 rounded-xl border border-amber-200">
                  <label className="block font-bold text-slate-700 mb-1">Office Department *</label>
                  <select
                    value={newUser.department}
                    onChange={(e) => setNewUser({ ...newUser, department: e.target.value as OfficeDepartment })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none font-semibold bg-white"
                  >
                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>
                        Office {d} (Manages BS - {d} Batches)
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddUserOpen(false)}
                  className="px-4 py-2 font-bold text-slate-600 hover:text-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingNewUser}
                  className="px-6 py-2.5 bg-iim-navy hover:bg-blue-900 text-white font-bold rounded-xl shadow transition flex items-center gap-2"
                >
                  {isSubmittingNewUser ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                  <span>Create Account</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Import Modal */}
      {isBulkImportOpen && (
        <BulkUserImportModal
          isOpen={isBulkImportOpen}
          onClose={() => setIsBulkImportOpen(false)}
          onSuccess={fetchUsers}
        />
      )}
    </div>
  );
}
