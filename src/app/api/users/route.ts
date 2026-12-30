import { NextRequest, NextResponse } from 'next/server';
import { PortalStore } from '@/lib/store';
import { UserRole, BatchType, OfficeDepartment } from '@/lib/types';

export async function GET() {
  try {
    const profiles = await PortalStore.getProfiles();
    return NextResponse.json({ success: true, profiles });
  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : 'Failed to fetch profiles';
    return NextResponse.json({ success: false, error: errMsg }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { username, password, full_name, email, role, roll_number, batch, department, phone_number } = body;

    if (!username || !password || !full_name || !email || !role) {
      return NextResponse.json(
        { success: false, error: 'Username, password, full_name, email, and role are required' },
        { status: 400 }
      );
    }

    const existing = await PortalStore.getProfileByUsername(username);
    if (existing) {
      return NextResponse.json({ success: false, error: `User with username '${username}' already exists` }, { status: 400 });
    }

    const newProfile = await PortalStore.createProfile({
      username: username.trim(),
      password: password.trim(),
      full_name: full_name.trim(),
      email: email.trim(),
      role: role as UserRole,
      roll_number: roll_number?.trim() || undefined,
      batch: batch as BatchType || undefined,
      department: department as OfficeDepartment || undefined,
      office_department: department as OfficeDepartment || undefined,
      phone_number: phone_number?.trim() || undefined,
      programme: role === 'STUDENT' ? 'B.Sc' : 'STAFF',
      year: 1,
    });

    await PortalStore.logAudit({
      user_id: 'ADMIN',
      user_role: 'ADMIN',
      action: 'USER_CREATE',
      comment: `Admin created new account for ${newProfile.full_name} (${newProfile.username}) with role ${newProfile.role}.`,
    });

    return NextResponse.json({ success: true, profile: newProfile }, { status: 201 });
  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : 'Failed to create user';
    return NextResponse.json({ success: false, error: errMsg }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { user_id, role, password, username, batch, department, phone_number, full_name } = body;

    if (!user_id) {
      return NextResponse.json({ success: false, error: 'User ID is required' }, { status: 400 });
    }

    const updates: Record<string, unknown> = {};
    if (role !== undefined) updates.role = role as UserRole;
    if (password !== undefined) updates.password = password;
    if (username !== undefined) updates.username = username;
    if (batch !== undefined) updates.batch = batch as BatchType;
    if (department !== undefined) {
      updates.department = department as OfficeDepartment;
      updates.office_department = department as OfficeDepartment;
    }
    if (phone_number !== undefined) updates.phone_number = phone_number;
    if (full_name !== undefined) updates.full_name = full_name;

    const updated = await PortalStore.updateProfile(user_id, updates);
    if (!updated) {
      return NextResponse.json({ success: false, error: 'User profile not found' }, { status: 404 });
    }

    await PortalStore.logAudit({
      user_id: 'ADMIN',
      user_role: 'ADMIN',
      action: 'USER_UPDATE',
      comment: `Updated profile of ${updated.full_name} (${updated.username}). Modified fields: ${Object.keys(updates).join(', ')}.`,
    });

    return NextResponse.json({ success: true, profile: updated });
  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : 'Failed to update user profile';
    return NextResponse.json({ success: false, error: errMsg }, { status: 500 });
  }
}
