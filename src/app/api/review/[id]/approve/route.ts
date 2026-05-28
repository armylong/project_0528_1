import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ApplicationStatus, UserRole } from '@prisma/client';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = request.headers.get('x-user-id');
    const userRole = request.headers.get('x-user-role') as UserRole;
    const applicationId = params.id;

    if (!userId) {
      return NextResponse.json({ error: '未授权' }, { status: 401 });
    }

    if (userRole !== UserRole.buyer && userRole !== UserRole.admin && userRole !== UserRole.auditor) {
      return NextResponse.json({ error: '权限不足' }, { status: 403 });
    }

    const body = await request.json();
    const comment = body.comment;

    const application = await prisma.onboardingApplication.findUnique({
      where: { id: applicationId },
    });

    if (!application) {
      return NextResponse.json({ error: '申请不存在' }, { status: 404 });
    }

    if (application.status !== ApplicationStatus.SUBMITTED) {
      return NextResponse.json(
        { error: '该申请状态不允许审核' },
        { status: 400 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      await tx.onboardingApplication.update({
        where: { id: applicationId },
        data: {
          status: ApplicationStatus.APPROVED,
          reviewedAt: new Date(),
        },
      });

      const reviewRecord = await tx.reviewRecord.create({
        data: {
          applicationId,
          reviewerId: userId,
          status: ApplicationStatus.APPROVED,
          comment,
          reviewedAt: new Date(),
        },
        include: {
          reviewer: {
            select: { id: true, name: true, email: true },
          },
        },
      });

      return reviewRecord;
    });

    return NextResponse.json(
      {
        message: '审核通过',
        reviewRecord: result,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Approve application error:', error);
    return NextResponse.json(
      { error: '审核通过失败', details: error instanceof Error ? error.message : '未知错误' },
      { status: 500 }
    );
  }
}
