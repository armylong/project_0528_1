import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');

    if (!userId) {
      return NextResponse.json({ error: '未授权' }, { status: 401 });
    }

    const profile = await prisma.supplierProfile.findUnique({
      where: { userId },
      include: {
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
            supplierProfile: {
              include: {
                qualificationFiles: true,
                user: {
                  select: { id: true, name: true, email: true },
                },
              },
            },
          },
        },
      },
    });

    if (!profile) {
      return NextResponse.json({ error: '供应商资料不存在' }, { status: 404 });
    }

    return NextResponse.json(
      {
        profile: {
          id: profile.id,
          companyName: profile.companyName,
          unifiedSocialCreditCode: profile.unifiedSocialCreditCode,
          contactPerson: profile.contactPerson,
          contactPhone: profile.contactPhone,
          qualificationFiles: profile.onboardingApplication?.supplierProfile.qualificationFiles || [],
        },
        application: profile.onboardingApplication || null,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Get application error:', error);
    return NextResponse.json(
      { error: '获取申请详情失败', details: error instanceof Error ? error.message : '未知错误' },
      { status: 500 }
    );
  }
}
