import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().email('请输入有效的邮箱地址'),
  password: z.string().min(6, '密码至少6个字符'),
  name: z.string().min(1, '请输入姓名'),
  phone: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email('请输入有效的邮箱地址'),
  password: z.string().min(1, '请输入密码'),
});

export const supplierProfileSchema = z.object({
  companyName: z.string().min(1, '请输入公司名称'),
  unifiedSocialCreditCode: z.string().length(18, '统一社会信用代码必须为18位'),
  contactPerson: z.string().min(1, '请输入联系人'),
  contactPhone: z.string().min(1, '请输入联系电话'),
  contactEmail: z.string().email('请输入有效的邮箱地址'),
  address: z.string().min(1, '请输入地址'),
  bankName: z.string().min(1, '请输入开户行'),
  bankAccount: z.string().min(1, '请输入银行账号'),
  bankAccountName: z.string().min(1, '请输入户名'),
  businessScope: z.string().optional(),
  registeredCapital: z.string().optional(),
  establishmentDate: z.string().optional(),
});

export const qualificationFileSchema = z.object({
  fileName: z.string().min(1, '请输入文件名'),
  fileType: z.enum(['BUSINESS_LICENSE', 'TAX_REGISTRATION', 'BANK_ACCOUNT_PROOF', 'OTHER']),
  fileSize: z.number().optional(),
});

export const reviewSchema = z.object({
  comment: z.string().optional(),
});

export const ratingSchema = z.object({
  score: z.number().int().min(1, '评分最低1分').max(5, '评分最高5分'),
  comment: z.string().optional(),
});

export const blacklistSchema = z.object({
  unifiedSocialCreditCode: z.string().length(18, '统一社会信用代码必须为18位'),
  companyName: z.string().optional(),
  reason: z.string().min(1, '请输入拉黑原因'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type SupplierProfileInput = z.infer<typeof supplierProfileSchema>;
export type QualificationFileInput = z.infer<typeof qualificationFileSchema>;
export type ReviewInput = z.infer<typeof reviewSchema>;
export type RatingInput = z.infer<typeof ratingSchema>;
export type BlacklistInput = z.infer<typeof blacklistSchema>;
