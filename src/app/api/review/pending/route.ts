import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ApplicationStatus, UserRole } from '@prisma/client';

export async function GET(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    const userRole = request.headers.get('x-user-role') as UserRole;

    if (!userId) {
      return NextResponse.json({ error: '未授权' }, { status: 401 });
    }

    if (userRole !== UserRole.buyer && userRole !== UserRole.admin && userRole !== UserRole.auditor) {
      return NextResponse.json({ error: '权限不足' }, { status: 403 });
    }

    const pendingApplications = await prisma.onboardingApplication.findMany({
      where: {
        status: ApplicationStatus.SUBMITTED,
      },
      include: {
        supplierProfile: {
          include: {
            qualificationFiles: true,
            user: {
              select: { id: true, name: true, email: true, phone: true },
            },
          },
        },
        reviewRecords: {
          include: {
            reviewer: {
              select: { id: true, name: true, email: true },
            },
          },
          orderBy: { reviewedAt: 'desc' },
        },
      },
      orderBy: {
        submittedAt: 'asc',
      },
    });

    return NextResponse.json(pendingApplications, { status: 200 });
  } catch (error) {
    console.error('Get pending applications error:', error);
    return NextResponse.json(
      { error: '获取待审列表失败', details: error instanceof Error ? error.message : '未知错误' },
      { status: 500 }
    );
  }
}
