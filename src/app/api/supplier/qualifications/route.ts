import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { qualificationFileSchema } from '@/lib/validation';
import { FileType } from '@prisma/client';

export async function GET(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');

    if (!userId) {
      return NextResponse.json({ error: '未授权' }, { status: 401 });
    }

    const profile = await prisma.supplierProfile.findUnique({
      where: { userId },
      include: { qualificationFiles: true },
    });

    if (!profile) {
      return NextResponse.json({ error: '供应商资料不存在' }, { status: 404 });
    }

    return NextResponse.json(profile.qualificationFiles, { status: 200 });
  } catch (error) {
    console.error('Get qualifications error:', error);
    return NextResponse.json(
      { error: '获取资质文件失败', details: error instanceof Error ? error.message : '未知错误' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');

    if (!userId) {
      return NextResponse.json({ error: '未授权' }, { status: 401 });
    }

    const body = await request.json();
    const validated = qualificationFileSchema.parse(body);

    const profile = await prisma.supplierProfile.findUnique({
      where: { userId },
    });

    if (!profile) {
      return NextResponse.json({ error: '供应商资料不存在' }, { status: 404 });
    }

    const mockFilePath = `/mock-files/${profile.id}/${Date.now()}_${validated.fileName}`;

    const qualificationFile = await prisma.qualificationFile.create({
      data: {
        supplierProfileId: profile.id,
        fileName: validated.fileName,
        fileType: validated.fileType as FileType,
        fileSize: validated.fileSize,
        mockFilePath,
      },
    });

    return NextResponse.json(
      { message: '资质文件上传成功（Mock）', qualificationFile },
      { status: 201 }
    );
  } catch (error) {
    console.error('Upload qualification error:', error);
    return NextResponse.json(
      { error: '上传资质文件失败', details: error instanceof Error ? error.message : '未知错误' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    const { searchParams } = new URL(request.url);
    const fileId = searchParams.get('id');

    if (!userId) {
      return NextResponse.json({ error: '未授权' }, { status: 401 });
    }

    if (!fileId) {
      return NextResponse.json({ error: '缺少文件ID' }, { status: 400 });
    }

    const profile = await prisma.supplierProfile.findUnique({
      where: { userId },
    });

    if (!profile) {
      return NextResponse.json({ error: '供应商资料不存在' }, { status: 404 });
    }

    const file = await prisma.qualificationFile.findUnique({
      where: { id: fileId },
    });

    if (!file || file.supplierProfileId !== profile.id) {
      return NextResponse.json({ error: '文件不存在或无权删除' }, { status: 404 });
    }

    await prisma.qualificationFile.delete({
      where: { id: fileId },
    });

    return NextResponse.json(
      { message: '资质文件删除成功' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Delete qualification error:', error);
    return NextResponse.json(
      { error: '删除资质文件失败', details: error instanceof Error ? error.message : '未知错误' },
      { status: 500 }
    );
  }
}
