import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { blacklistSchema } from '@/lib/validation';
import { UserRole } from '@prisma/client';

export async function GET(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    const userRole = request.headers.get('x-user-role') as UserRole;

    if (!userId) {
      return NextResponse.json({ error: '未授权' }, { status: 401 });
    }

    if (userRole !== UserRole.admin) {
      return NextResponse.json({ error: '权限不足' }, { status: 403 });
    }

    const blacklistRecords = await prisma.blacklistRecord.findMany({
      include: {
        addedBy: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { addedAt: 'desc' },
    });

    return NextResponse.json(blacklistRecords, { status: 200 });
  } catch (error) {
    console.error('Get blacklist error:', error);
    return NextResponse.json(
      { error: '获取黑名单失败', details: error instanceof Error ? error.message : '未知错误' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    const userRole = request.headers.get('x-user-role') as UserRole;

    if (!userId) {
      return NextResponse.json({ error: '未授权' }, { status: 401 });
    }

    if (userRole !== UserRole.admin) {
      return NextResponse.json({ error: '权限不足' }, { status: 403 });
    }

    const body = await request.json();
    const validated = blacklistSchema.parse(body);

    const existingRecord = await prisma.blacklistRecord.findUnique({
      where: { unifiedSocialCreditCode: validated.unifiedSocialCreditCode },
    });

    if (existingRecord) {
      return NextResponse.json(
        { error: '该统一社会信用代码已在黑名单中' },
        { status: 400 }
      );
    }

    const blacklistRecord = await prisma.blacklistRecord.create({
      data: {
        unifiedSocialCreditCode: validated.unifiedSocialCreditCode,
        companyName: validated.companyName,
        reason: validated.reason,
        addedByUserId: userId,
      },
      include: {
        addedBy: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    return NextResponse.json(
      {
        message: '已加入黑名单',
        blacklistRecord,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Add to blacklist error:', error);
    return NextResponse.json(
      { error: '加入黑名单失败', details: error instanceof Error ? error.message : '未知错误' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    const userRole = request.headers.get('x-user-role') as UserRole;
    const { searchParams } = new URL(request.url);
    const recordId = searchParams.get('id');

    if (!userId) {
      return NextResponse.json({ error: '未授权' }, { status: 401 });
    }

    if (userRole !== UserRole.admin) {
      return NextResponse.json({ error: '权限不足' }, { status: 403 });
    }

    if (!recordId) {
      return NextResponse.json({ error: '缺少记录ID' }, { status: 400 });
    }

    const existingRecord = await prisma.blacklistRecord.findUnique({
      where: { id: recordId },
    });

    if (!existingRecord) {
      return NextResponse.json({ error: '黑名单记录不存在' }, { status: 404 });
    }

    await prisma.blacklistRecord.delete({
      where: { id: recordId },
    });

    return NextResponse.json(
      { message: '已从黑名单移除' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Remove from blacklist error:', error);
    return NextResponse.json(
      { error: '移除黑名单失败', details: error instanceof Error ? error.message : '未知错误' },
      { status: 500 }
    );
  }
}
