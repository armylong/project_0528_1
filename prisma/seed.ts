import { PrismaClient, UserRole } from '@prisma/client';
import { hashPassword } from '../src/lib/auth';

const prisma = new PrismaClient();

async function main() {
  console.log('开始 seeding 数据...');

  const password = await hashPassword('password');

  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      password,
      name: '系统管理员',
      phone: '13800000000',
      role: UserRole.admin,
    },
  });
  console.log('创建管理员账号:', admin.email);

  const buyer = await prisma.user.upsert({
    where: { email: 'buyer@example.com' },
    update: {},
    create: {
      email: 'buyer@example.com',
      password,
      name: '采购专员',
      phone: '13800000001',
      role: UserRole.buyer,
    },
  });
  console.log('创建采购账号:', buyer.email);

  const auditor = await prisma.user.upsert({
    where: { email: 'auditor@example.com' },
    update: {},
    create: {
      email: 'auditor@example.com',
      password,
      name: '审计员',
      phone: '13800000002',
      role: UserRole.auditor,
    },
  });
  console.log('创建审计账号:', auditor.email);

  const blacklistRecord = await prisma.blacklistRecord.upsert({
    where: { unifiedSocialCreditCode: '91310000MA1G81XJ8X' },
    update: {},
    create: {
      unifiedSocialCreditCode: '91310000MA1G81XJ8X',
      companyName: '黑名单测试企业有限公司',
      reason: '严重违约行为，历史不良记录',
      addedByUserId: admin.id,
    },
  });
  console.log('创建黑名单记录:', blacklistRecord.companyName);

  console.log('');
  console.log('='.repeat(60));
  console.log('Seeding 完成！');
  console.log('='.repeat(60));
  console.log('');
  console.log('可用测试账号：');
  console.log('');
  console.log('管理员:');
  console.log('  邮箱: admin@example.com');
  console.log('  密码: password');
  console.log('  权限: 全部权限 + 黑名单管理');
  console.log('');
  console.log('采购:');
  console.log('  邮箱: buyer@example.com');
  console.log('  密码: password');
  console.log('  权限: 审核申请、查看供应商、录入评级');
  console.log('');
  console.log('审计:');
  console.log('  邮箱: auditor@example.com');
  console.log('  密码: password');
  console.log('  权限: 审核申请、查看供应商、录入评级');
  console.log('');
  console.log('黑名单测试企业:');
  console.log('  统一社会信用代码: 91310000MA1G81XJ8X');
  console.log('  企业名称: 黑名单测试企业有限公司');
  console.log('  说明: 使用该信用代码注册并提交申请会被拒绝');
  console.log('');
  console.log('供应商用户请通过注册页面自行注册。');
  console.log('');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
