import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { supplierProfileSchema } from '@/lib/validation';
import { UserRole } from '@prisma/client';

export async function GET(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    const userRole = request.headers.get('x-user-role') as UserRole;

    if (!userId) {
      return NextResponse.json({ error: '未授权' }, { status: 401 });
    }

    const profile = await prisma.supplierProfile.findUnique({
      where: { userId },
      include: {
        qualificationFiles: true,
        onboardingApplication: {
          include: {
            reviewRecords: {
              include: {
                reviewer: {
                  select: { id: true, name: true, email: true },
                },
              },
            },
          },
        },
        user: {
          select: { id: true, email: true, name: true, role: true },
        },
      },
    });

    if (!profile) {
      return NextResponse.json({ error: '供应商资料不存在' }, { status: 404 });
    }

    return NextResponse.json(profile, { status: 200 });
  } catch (error) {
    console.error('Get profile error:', error);
    return NextResponse.json(
      { error: '获取资料失败', details: error instanceof Error ? error.message : '未知错误' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');

    if (!userId) {
      return NextResponse.json({ error: '未授权' }, { status: 401 });
    }

    const body = await request.json();
    const validated = supplierProfileSchema.parse(body);

    const existingProfile = await prisma.supplierProfile.findUnique({
      where: { userId },
    });

    if (!existingProfile) {
      return NextResponse.json({ error: '供应商资料不存在' }, { status: 404 });
    }

    if (validated.unifiedSocialCreditCode && validated.unifiedSocialCreditCode !== existingProfile.unifiedSocialCreditCode) {
      const existingCode = await prisma.supplierProfile.findUnique({
        where: { unifiedSocialCreditCode: validated.unifiedSocialCreditCode },
      });
      if (existingCode && existingCode.userId !== userId) {
        return NextResponse.json(
          { error: '该统一社会信用代码已被使用' },
          { status: 400 }
        );
      }
    }

    const profile = await prisma.supplierProfile.update({
      where: { userId },
      data: {
        companyName: validated.companyName,
        unifiedSocialCreditCode: validated.unifiedSocialCreditCode,
        contactPerson: validated.contactPerson,
        contactPhone: validated.contactPhone,
        contactEmail: validated.contactEmail,
        address: validated.address,
        bankName: validated.bankName,
        bankAccount: validated.bankAccount,
        bankAccountName: validated.bankAccountName,
        businessScope: validated.businessScope,
        registeredCapital: validated.registeredCapital,
        establishmentDate: validated.establishmentDate
          ? new Date(validated.establishmentDate)
          : null,
      },
    });

    return NextResponse.json(
      { message: '资料保存成功', profile },
      { status: 200 }
    );
  } catch (error) {
    console.error('Update profile error:', error);
    return NextResponse.json(
      { error: '保存资料失败', details: error instanceof Error ? error.message : '未知错误' },
      { status: 500 }
    );
  }
}
