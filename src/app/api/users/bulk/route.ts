import { NextRequest, NextResponse } from 'next/server';
import { PortalStore } from '@/lib/store';
import { UserProfile, UserRole, BatchType, OfficeDepartment } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    let usersToImport: Partial<UserProfile>[] = [];

    if (Array.isArray(body.users)) {
      usersToImport = body.users;
    } else if (typeof body.csvText === 'string' && body.csvText.trim()) {
      // Parse CSV Text
      // Expected header or columns: Full Name, Username/Roll, Password, Role, Batch, Email, Phone
      const lines = body.csvText
        .split('\n')
        .map((l: string) => l.trim())
        .filter((l: string) => l.length > 0);

      if (lines.length > 0) {
        // Check if first line is header
        let startIndex = 0;
        const firstLine = lines[0].toLowerCase();
        if (firstLine.includes('name') || firstLine.includes('user') || firstLine.includes('roll')) {
          startIndex = 1;
        }

        for (let i = startIndex; i < lines.length; i++) {
          const parts = lines[i].split(',').map((p: string) => p.trim().replace(/^["']|["']$/g, ''));
          if (parts.length >= 3) {
            const fullName = parts[0] || 'Student User';
            const username = (parts[1] || '').toUpperCase();
            const password = parts[2] || 'IIM@2026';
            const role = (parts[3]?.toUpperCase() as UserRole) || 'STUDENT';
            const batch = (parts[4] as BatchType) || 'BS - DSAI 1';
            const email = parts[5] || `${username.toLowerCase()}@iimsambalpur.ac.in`;
            const phone = parts[6] || '+91 98765 00000';
            const parentName = parts[7] || 'Parent of ' + fullName;
            const parentPhone = parts[8] || '+91 98765 00001';

            usersToImport.push({
              full_name: fullName,
              username,
              password,
              role,
              batch,
              roll_number: role === 'STUDENT' ? username : undefined,
              department: role === 'OFFICE' ? (batch.includes('MPP') ? 'MPP' : 'DSAI') : undefined,
              office_department: role === 'OFFICE' ? (batch.includes('MPP') ? 'MPP' : 'DSAI') : undefined,
              email,
              phone_number: phone,
              parent_name: parentName,
              parent_phone: parentPhone,
              parent_email: 'bsdsai25alsriy@iimsambalpur.ac.in',
            });
          }
        }
      }
    }

    if (usersToImport.length === 0) {
      return NextResponse.json(
        { success: false, error: 'No valid user records found to import.' },
        { status: 400 }
      );
    }

    const created: UserProfile[] = [];
    for (const u of usersToImport) {
      if (!u.username || !u.password || !u.full_name) continue;

      const createdUser = await PortalStore.createProfile({
        full_name: u.full_name,
        username: u.username.toUpperCase(),
        password: u.password,
        role: u.role || 'STUDENT',
        email: u.email || `${u.username.toLowerCase()}@iimsambalpur.ac.in`,
        batch: u.batch || 'BS - DSAI 1',
        roll_number: u.role === 'STUDENT' ? (u.roll_number || u.username).toUpperCase() : undefined,
        department: u.department,
        office_department: u.office_department,
        phone_number: u.phone_number || '+91 98765 00000',
        parent_name: u.parent_name,
        parent_phone: u.parent_phone,
        parent_email: u.parent_email || 'bsdsai25alsriy@iimsambalpur.ac.in',
      });

      created.push(createdUser);
    }

    await PortalStore.logAudit({
      user_id: 'ADMIN',
      user_role: 'ADMIN',
      action: 'BULK_IMPORT',
      comment: `Bulk imported ${created.length} new institutional user profiles.`,
    });

    return NextResponse.json({
      success: true,
      count: created.length,
      message: `Successfully imported ${created.length} user accounts.`,
      profiles: created,
    });
  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : 'Bulk import failed';
    return NextResponse.json({ success: false, error: errMsg }, { status: 500 });
  }
}
