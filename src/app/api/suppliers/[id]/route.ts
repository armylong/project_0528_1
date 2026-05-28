import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { UserRole } from '@prisma/client';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = request.headers.get('x-user-id');
    const userRole = request.headers.get('x-user-role') as UserRole;
    const supplierProfileId = params.id;

    if (!userId) {
      return NextResponse.json({ error: '未授权' }, { status: 401 });
    }

    if (userRole === UserRole.supplier) {
      const ownProfile = await prisma.supplierProfile.findUnique({
        where: { userId },
      });

      if (!ownProfile || ownProfile.id !== supplierProfileId) {
        return NextResponse.json(
          { error: '无权查看其他供应商资料' },
          { status: 403 }
        );
      }
    }

    const supplier = await prisma.supplierProfile.findUnique({
      where: { id: supplierProfileId },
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
    });

    if (!supplier) {
      return NextResponse.json({ error: '供应商不存在' }, { status: 404 });
    }

    return NextResponse.json(supplier, { status: 200 });
  } catch (error) {
    console.error('Get supplier detail error:', error);
    return NextResponse.json(
      { error: '获取供应商详情失败', details: error instanceof Error ? error.message : '未知错误' },
      { status: 500 }
    );
  }
}
