import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ratingSchema } from '@/lib/validation';
import { UserRole, ApplicationStatus } from '@prisma/client';

export async function POST(
  request: NextRequest,
  { params }: { params: { supplierId: string } }
) {
  try {
    const userId = request.headers.get('x-user-id');
    const userRole = request.headers.get('x-user-role') as UserRole;
    const supplierProfileId = params.supplierId;

    if (!userId) {
      return NextResponse.json({ error: '未授权' }, { status: 401 });
    }

    if (userRole !== UserRole.buyer && userRole !== UserRole.admin && userRole !== UserRole.auditor) {
      return NextResponse.json({ error: '权限不足' }, { status: 403 });
    }

    const body = await request.json();
    const validated = ratingSchema.parse(body);

    const supplierProfile = await prisma.supplierProfile.findUnique({
      where: { id: supplierProfileId },
      include: {
        onboardingApplication: true,
      },
    });

    if (!supplierProfile) {
      return NextResponse.json({ error: '供应商不存在' }, { status: 404 });
    }

    if (!supplierProfile.onboardingApplication || 
        supplierProfile.onboardingApplication.status !== ApplicationStatus.APPROVED) {
      return NextResponse.json(
        { error: '只能对已通过审核的供应商进行评级' },
        { status: 400 }
      );
    }

    const existingRating = await prisma.ratingScore.findUnique({
      where: { supplierProfileId },
    });

    let ratingScore;

    if (existingRating) {
      ratingScore = await prisma.ratingScore.update({
        where: { id: existingRating.id },
        data: {
          score: validated.score,
          comment: validated.comment,
          reviewerId: userId,
          ratedAt: new Date(),
        },
        include: {
          reviewer: {
            select: { id: true, name: true, email: true },
          },
        },
      });
    } else {
      ratingScore = await prisma.ratingScore.create({
        data: {
          supplierProfileId,
          reviewerId: userId,
          score: validated.score,
          comment: validated.comment,
        },
        include: {
          reviewer: {
            select: { id: true, name: true, email: true },
          },
        },
      });
    }

    return NextResponse.json(
      {
        message: existingRating ? '评级更新成功' : '评级录入成功',
        ratingScore,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Rating error:', error);
    return NextResponse.json(
      { error: '评级失败', details: error instanceof Error ? error.message : '未知错误' },
      { status: 500 }
    );
  }
}
