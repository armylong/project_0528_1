import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const creditCode = searchParams.get('creditCode');

    if (!creditCode) {
      return NextResponse.json(
        { error: '请提供统一社会信用代码' },
        { status: 400 }
      );
    }

    const blacklistRecord = await prisma.blacklistRecord.findUnique({
      where: { unifiedSocialCreditCode: creditCode },
      include: {
        addedBy: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    return NextResponse.json(
      {
        isBlacklisted: !!blacklistRecord,
        blacklistRecord: blacklistRecord || null,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Check blacklist error:', error);
    return NextResponse.json(
      { error: '检查黑名单失败', details: error instanceof Error ? error.message : '未知错误' },
      { status: 500 }
    );
  }
}
