import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { UserRole } from '@prisma/client';

export async function GET(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    const userRole = request.headers.get('x-user-role') as UserRole;

    if (!userId) {
      return NextResponse.json({ error: '未授权' }, { status: 401 });
    }

    if (userRole === UserRole.supplier) {
      return NextResponse.json({ error: '权限不足' }, { status: 403 });
    }

    const suppliers = await prisma.supplierProfile.findMany({
      include: {
        user: {
          select: { id: true, name: true, email: true, phone: true, role: true },
        },
        qualificationFiles: true,
        onboardingApplication: {
          include: {
            reviewRecords: {
              include: {
                reviewer: {
                  select: { id: true, name: true, email: true },
                },
              },
              orderBy: { reviewedAt: 'desc' },
            },
          },
        },
        ratingScore: {
          include: {
            reviewer: {
              select: { id: true, name: true, email: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(suppliers, { status: 200 });
  } catch (error) {
    console.error('Get suppliers error:', error);
    return NextResponse.json(
      { error: '获取供应商列表失败', details: error instanceof Error ? error.message : '未知错误' },
      { status: 500 }
    );
  }
}
