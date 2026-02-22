import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession, requireRole } from '@/lib/auth';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    if (!requireRole(session.role, ['ADMIN'])) {
      return NextResponse.json(
        { success: false, error: 'Only admins can modify users' },
        { status: 403 }
      );
    }

    const { id } = await params;
    const body = await req.json();
    const { role, active } = body;

    // Prevent self-modification of role
    if (id === session.id && role) {
      return NextResponse.json(
        { success: false, error: 'Cannot change your own role' },
        { status: 400 }
      );
    }

    const updateData: Record<string, unknown> = {};
    if (role && ['ADMIN', 'MANAGER', 'VIEWER'].includes(role)) {
      updateData.role = role;
    }
    if (typeof active === 'boolean') {
      updateData.active = active;
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { success: false, error: 'No valid fields to update' },
        { status: 400 }
      );
    }

    const user = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        active: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ success: true, data: user });
  } catch (error) {
    console.error('Update user error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
