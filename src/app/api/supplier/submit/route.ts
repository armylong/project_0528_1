import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ApplicationStatus } from '@prisma/client';

export async function POST(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');

    if (!userId) {
      return NextResponse.json({ error: '未授权' }, { status: 401 });
    }

    const profile = await prisma.supplierProfile.findUnique({
      where: { userId },
      include: {
        qualificationFiles: true,
        onboardingApplication: true,
      },
    });

    if (!profile) {
      return NextResponse.json({ error: '供应商资料不存在' }, { status: 404 });
    }

    if (!profile.companyName || !profile.unifiedSocialCreditCode || 
        !profile.contactPerson || !profile.contactPhone || 
        !profile.bankName || !profile.bankAccount) {
      return NextResponse.json(
        { error: '请先完善必填资料后再提交' },
        { status: 400 }
      );
    }

    const blacklistRecord = await prisma.blacklistRecord.findUnique({
      where: { unifiedSocialCreditCode: profile.unifiedSocialCreditCode },
    });

    if (blacklistRecord) {
      return NextResponse.json(
        { 
          error: '该企业已被列入黑名单，无法提交准入申请',
          blacklistReason: blacklistRecord.reason,
        },
        { status: 403 }
      );
    }

    if (profile.onboardingApplication) {
      if (profile.onboardingApplication.status === ApplicationStatus.SUBMITTED) {
        return NextResponse.json(
          { error: '申请已提交，请勿重复提交' },
          { status: 400 }
        );
      }

      if (profile.onboardingApplication.status === ApplicationStatus.APPROVED) {
        return NextResponse.json(
          { error: '该供应商已通过审核，无需重新提交' },
          { status: 400 }
        );
      }
    }

    const application = await prisma.$transaction(async (tx) => {
      if (profile.onboardingApplication) {
        return tx.onboardingApplication.update({
          where: { id: profile.onboardingApplication.id },
          data: {
            status: ApplicationStatus.SUBMITTED,
            submittedAt: new Date(),
          },
        });
      } else {
        return tx.onboardingApplication.create({
          data: {
            supplierProfileId: profile.id,
            status: ApplicationStatus.SUBMITTED,
            submittedAt: new Date(),
          },
        });
      }
    });

    return NextResponse.json(
      { 
        message: '准入申请提交成功，请等待审核',
        application: {
          id: application.id,
          status: application.status,
          submittedAt: application.submittedAt,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Submit application error:', error);
    return NextResponse.json(
      { error: '提交申请失败', details: error instanceof Error ? error.message : '未知错误' },
      { status: 500 }
    );
  }
}
