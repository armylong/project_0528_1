# 供应商门户与准入评级系统 MVP

基于 Next.js 14 + TypeScript + Tailwind CSS + shadcn/ui + React Hook Form + Zod + Prisma + PostgreSQL 的全栈供应商准入评级系统。

## 技术栈

- **前端框架**: Next.js 14 (App Router)
- **语言**: TypeScript
- **样式**: Tailwind CSS + shadcn/ui
- **表单**: React Hook Form + Zod
- **ORM**: Prisma
- **数据库**: PostgreSQL 15
- **认证**: JWT (jsonwebtoken)
- **密码加密**: bcryptjs
- **容器化**: Docker + Docker Compose

## 核心功能

### 业务流程
```
供应商注册 → 填写资料 → 上传资质 → 提交准入申请 → 黑名单检查 → 采购审核 → 录入评级
```

### 角色权限 (RBAC)
| 角色 | 权限 |
|------|------|
| `supplier` | 注册、登录、填写/查看自己的资料、上传资质、提交准入申请 |
| `buyer` | 登录、查看待审核列表、审核申请、查看供应商列表、录入评级 |
| `admin` | 全部权限 + 黑名单管理 |
| `auditor` | 与 buyer 相同权限 |

### 数据模型 (7 张表)
1. **users** - 用户表
2. **supplier_profiles** - 供应商资料表
3. **qualification_files** - 资质文件表
4. **onboarding_applications** - 准入申请表
5. **review_records** - 审核记录表
6. **rating_scores** - 评级分数表
7. **blacklist_records** - 黑名单记录表

### 前端页面
1. **登录页** - `/login`
2. **注册页** - `/register`
3. **资料填报页** - `/profile`
4. **资质上传页** - `/qualifications`
5. **审核工作台** - `/review`
6. **供应商列表页** - `/suppliers`
7. **供应商详情与评级页** - `/suppliers/[id]`
8. **黑名单管理页** - `/admin/blacklist`

## 快速开始

### 方式一：Docker Compose (推荐)

#### 1. 启动服务
```bash
docker-compose up -d
```

#### 2. 初始化数据库
```bash
docker exec supplier_portal_app npx prisma db push
```

#### 3. 导入 Seed 数据
```bash
docker exec supplier_portal_app npx prisma db seed
```

#### 4. 访问系统
- 应用地址: http://localhost:3000
- 数据库端口: 5432

#### 5. 停止服务
```bash
docker-compose down
```

### 方式二：本地开发

#### 1. 环境准备
- Node.js 20+
- PostgreSQL 15+
- npm 或 yarn

#### 2. 安装依赖
```bash
npm install
```

#### 3. 配置环境变量
复制 `.env.example` 为 `.env` 并修改配置：
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/supplier_portal?schema=public"
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
```

#### 4. 初始化数据库
```bash
npx prisma generate
npx prisma db push
```

#### 5. 导入 Seed 数据
```bash
npx prisma db seed
```

#### 6. 启动开发服务器
```bash
npm run dev
```

访问 http://localhost:3000

## 测试账号

Seed 数据初始化后，可使用以下账号测试：

| 角色 | 邮箱 | 密码 | 权限说明 |
|------|------|------|----------|
| 管理员 | admin@example.com | password | 全部权限 + 黑名单管理 |
| 采购 | buyer@example.com | password | 审核申请、查看供应商、录入评级 |
| 审计 | auditor@example.com | password | 与采购相同权限 |

**黑名单测试企业**：
- 统一社会信用代码: `91310000MA1G81XJ8X`
- 企业名称: 黑名单测试企业有限公司
- 说明: 使用该信用代码注册并提交申请会被拒绝

## API 接口文档

### 认证接口

#### 1. 供应商注册
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "supplier1@example.com",
  "password": "password123",
  "name": "张三",
  "phone": "13800001001"
}

Response (201):
{
  "message": "注册成功",
  "user": {
    "id": "user-id",
    "email": "supplier1@example.com",
    "name": "张三",
    "role": "supplier"
  },
  "token": "jwt-token"
}
```

#### 2. 用户登录
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "buyer@example.com",
  "password": "password"
}

Response (200):
{
  "message": "登录成功",
  "user": {
    "id": "user-id",
    "email": "buyer@example.com",
    "name": "采购专员",
    "role": "buyer"
  },
  "token": "jwt-token"
}
```

### 供应商接口 (需要 supplier 角色)

#### 3. 获取/更新供应商资料
```http
GET /api/supplier/profile
Authorization: Bearer {token}

Response (200):
{
  "id": "profile-id",
  "userId": "user-id",
  "companyName": "测试供应商有限公司",
  "unifiedSocialCreditCode": "91310000MA1G81XJ1X",
  "contactPerson": "李四",
  "contactPhone": "13800001002",
  "contactEmail": "contact@example.com",
  "address": "上海市浦东新区",
  "bankName": "中国工商银行",
  "bankAccount": "6222021200000000",
  "bankAccountName": "测试供应商有限公司"
}
```

```http
PUT /api/supplier/profile
Authorization: Bearer {token}
Content-Type: application/json

{
  "companyName": "测试供应商有限公司",
  "unifiedSocialCreditCode": "91310000MA1G81XJ1X",
  "contactPerson": "李四",
  "contactPhone": "13800001002",
  "contactEmail": "contact@example.com",
  "address": "上海市浦东新区",
  "bankName": "中国工商银行",
  "bankAccount": "6222021200000000",
  "bankAccountName": "测试供应商有限公司",
  "businessScope": "电子产品销售",
  "registeredCapital": "1000万人民币"
}
```

#### 4. 资质文件管理
```http
GET /api/supplier/qualifications
Authorization: Bearer {token}

Response (200):
[
  {
    "id": "file-id",
    "fileName": "营业执照.pdf",
    "fileType": "BUSINESS_LICENSE",
    "fileSize": 1024000,
    "mockFilePath": "/mock/uploads/business-license.pdf",
    "uploadedAt": "2024-01-01T00:00:00Z"
  }
]
```

```http
POST /api/supplier/qualifications
Authorization: Bearer {token}
Content-Type: application/json

{
  "fileName": "税务登记证.pdf",
  "fileType": "TAX_REGISTRATION",
  "fileSize": 512000
}

Response (201):
{
  "message": "上传成功",
  "file": { ... }
}
```

```http
DELETE /api/supplier/qualifications?id={fileId}
Authorization: Bearer {token}
```

#### 5. 提交准入申请
```http
POST /api/supplier/submit
Authorization: Bearer {token}

Response (200):
{
  "message": "准入申请提交成功，请等待审核",
  "application": {
    "id": "app-id",
    "status": "SUBMITTED",
    "submittedAt": "2024-01-01T00:00:00Z"
  }
}

Response (403 - 黑名单):
{
  "error": "该企业已被列入黑名单，无法提交准入申请",
  "blacklistReason": "严重违约行为，历史不良记录"
}
```

#### 6. 获取申请详情
```http
GET /api/supplier/application
Authorization: Bearer {token}

Response (200):
{
  "id": "app-id",
  "status": "SUBMITTED",
  "submittedAt": "2024-01-01T00:00:00Z",
  "reviewRecords": [...]
}
```

### 审核接口 (需要 buyer/admin/auditor 角色)

#### 7. 获取待审核列表
```http
GET /api/review/pending
Authorization: Bearer {token}

Response (200):
[
  {
    "id": "app-id",
    "status": "SUBMITTED",
    "submittedAt": "2024-01-01T00:00:00Z",
    "supplierProfile": {
      "id": "profile-id",
      "companyName": "测试供应商有限公司",
      "unifiedSocialCreditCode": "91310000MA1G81XJ1X"
    }
  }
]
```

#### 8. 审核通过
```http
POST /api/review/{applicationId}/approve
Authorization: Bearer {token}
Content-Type: application/json

{
  "comment": "资料完整，符合准入要求"
}

Response (200):
{
  "message": "审核通过",
  "reviewRecord": { ... }
}
```

#### 9. 审核驳回
```http
POST /api/review/{applicationId}/reject
Authorization: Bearer {token}
Content-Type: application/json

{
  "comment": "银行账户信息不完整，请补充"
}

Response (200):
{
  "message": "审核驳回",
  "reviewRecord": { ... }
}
```

### 供应商管理接口 (非 supplier 角色)

#### 10. 获取供应商列表
```http
GET /api/suppliers
Authorization: Bearer {token}

Response (200):
[
  {
    "id": "profile-id",
    "companyName": "测试供应商有限公司",
    "unifiedSocialCreditCode": "91310000MA1G81XJ1X",
    "contactPerson": "李四",
    "onboardingApplication": {
      "status": "APPROVED"
    },
    "ratingScores": [
      {
        "score": 4
      }
    ]
  }
]
```

#### 11. 获取供应商详情
```http
GET /api/suppliers/{supplierProfileId}
Authorization: Bearer {token}

Response (200):
{
  "id": "profile-id",
  "companyName": "测试供应商有限公司",
  "unifiedSocialCreditCode": "91310000MA1G81XJ1X",
  "user": { ... },
  "qualificationFiles": [...],
  "onboardingApplication": {
    "status": "APPROVED",
    "reviewRecords": [...]
  },
  "ratingScores": [...]
}
```

**注意**: 供应商角色只能查看自己的资料，访问其他供应商会返回 403。

### 评级接口

#### 12. 录入评级分
```http
POST /api/rating/{supplierProfileId}
Authorization: Bearer {token}
Content-Type: application/json

{
  "score": 4,
  "comment": "整体表现良好，产品质量稳定"
}

Response (200):
{
  "message": "评级录入成功",
  "rating": {
    "id": "rating-id",
    "score": 4,
    "comment": "整体表现良好，产品质量稳定",
    "ratedAt": "2024-01-01T00:00:00Z"
  }
}
```

**注意**: 只能对已通过审核的供应商录入评级，评分范围 1-5 分。

### 黑名单接口

#### 13. 黑名单检查 (公开接口)
```http
GET /api/blacklist/check?code={unifiedSocialCreditCode}

Response (200 - 不在黑名单):
{
  "exists": false
}

Response (200 - 在黑名单):
{
  "exists": true,
  "record": {
    "id": "record-id",
    "companyName": "黑名单测试企业有限公司",
    "reason": "严重违约行为，历史不良记录",
    "addedAt": "2024-01-01T00:00:00Z"
  }
}
```

#### 黑名单管理 (需要 admin 角色)
```http
GET /api/admin/blacklist
Authorization: Bearer {token}

POST /api/admin/blacklist
Authorization: Bearer {token}
Content-Type: application/json
{
  "unifiedSocialCreditCode": "91310000XXXXXXXXX",
  "companyName": "问题企业有限公司",
  "reason": "严重违约"
}

DELETE /api/admin/blacklist?id={recordId}
Authorization: Bearer {token}
```

## 验收流程

### 1. 供应商注册并提交

**步骤**:
1. 访问 `/register` 页面
2. 填写邮箱、密码、姓名、手机号
3. 注册成功后自动登录
4. 访问 `/profile` 页面，填写：
   - 公司名称
   - 统一社会信用代码（非黑名单）
   - 联系人
   - 联系电话
   - 银行名称
   - 银行账号
   - 银行户名
5. 点击"保存资料"
6. 访问 `/qualifications` 页面，添加资质文件（Mock 上传）
7. 返回 `/profile` 页面，点击"提交准入申请"

**预期结果**:
- 申请提交成功，状态变为"已提交"

### 2. 黑名单供应商提交失败

**步骤**:
1. 注册新的供应商账号
2. 在资料填报页使用统一社会信用代码：`91310000MA1G81XJ8X`
3. 完善其他必填资料
4. 尝试提交准入申请

**预期结果**:
- 提交失败，返回错误提示该企业已被列入黑名单

### 3. 采购审核通过

**步骤**:
1. 使用采购账号登录：`buyer@example.com` / `password`
2. 访问 `/review` 页面
3. 左侧选择待审核的申请
4. 右侧查看供应商资料和资质文件
5. 点击"审核通过"，填写评论

**预期结果**:
- 申请状态变为"已通过"
- 审核记录被保存

### 4. 录入评级

**步骤**:
1. 采购账号登录
2. 访问 `/suppliers` 页面
3. 点击已通过审核的供应商的"查看详情"
4. 在"评级管理"模块，选择评分（1-5 分）
5. 填写评论，点击"录入评级"

**预期结果**:
- 评级成功保存
- 页面显示当前评级信息

### 5. 供应商数据隔离

**步骤**:
1. 使用供应商 A 账号登录
2. 尝试访问 `/suppliers/{供应商B的profileId}`

**预期结果**:
- 返回 403 错误，提示"无权查看其他供应商资料"

## 项目结构

```
next-prisma-mvp/
├── prisma/
│   ├── schema.prisma      # 数据库模型
│   └── seed.ts            # 数据初始化脚本
├── src/
│   ├── app/
│   │   ├── api/           # API 路由
│   │   │   ├── auth/      # 认证接口
│   │   │   ├── supplier/  # 供应商接口
│   │   │   ├── review/    # 审核接口
│   │   │   ├── rating/    # 评级接口
│   │   │   ├── suppliers/ # 供应商管理接口
│   │   │   ├── admin/     # 管理接口
│   │   │   └── blacklist/ # 黑名单检查
│   │   ├── login/         # 登录页
│   │   ├── register/      # 注册页
│   │   ├── dashboard/     # 仪表板
│   │   ├── profile/       # 资料填报页
│   │   ├── qualifications/ # 资质上传页
│   │   ├── review/        # 审核工作台
│   │   ├── suppliers/     # 供应商列表/详情
│   │   └── admin/blacklist/ # 黑名单管理
│   ├── components/
│   │   ├── ui/            # shadcn/ui 组件
│   │   └── layout/        # 布局组件
│   ├── contexts/
│   │   └── auth-context.tsx # 认证上下文
│   ├── lib/
│   │   ├── prisma.ts      # Prisma Client
│   │   ├── auth.ts        # 认证工具
│   │   ├── validation.ts  # Zod 验证
│   │   ├── api-client.ts  # API 客户端
│   │   └── utils.ts       # 工具函数
│   └── middleware.ts      # 认证中间件
├── .env.example           # 环境变量示例
├── docker-compose.yml     # Docker Compose 配置
├── Dockerfile             # Docker 镜像配置
├── package.json           # 项目依赖
└── tsconfig.json          # TypeScript 配置
```

## 常见问题

### 1. 数据库连接失败
- 检查 PostgreSQL 服务是否启动
- 检查 `.env` 中的 `DATABASE_URL` 是否正确
- Docker 环境下确保 `db` 服务已启动且健康

### 2. Prisma 客户端未生成
```bash
npx prisma generate
```

### 3. Seed 数据导入失败
- 确保数据库表已创建 (`npx prisma db push`)
- 检查数据库连接是否正常

### 4. API 返回 401 未授权
- 检查请求是否包含 `Authorization: Bearer {token}` header
- 检查 token 是否过期（有效期 7 天）
- 检查用户角色是否有权限访问该接口

## License

MIT
