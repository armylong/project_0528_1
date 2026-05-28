"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { useAuth } from "@/contexts/auth-context";
import { api } from "@/lib/api-client";
import { getStatusName, getStatusColor, getFileTypeName, formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Star, ArrowLeft, FileText, Building2, User, CreditCard, AlertCircle } from "lucide-react";
import Link from "next/link";

interface QualificationFile {
  id: string;
  fileName: string;
  fileType: string;
  uploadedAt: string;
}

interface ReviewRecord {
  id: string;
  status: string;
  comment: string | null;
  reviewedAt: string;
  reviewer: {
    name: string | null;
    email: string;
  };
}

interface Rating {
  id: string;
  score: number;
  comment: string | null;
  ratedAt: string;
  reviewer: {
    name: string | null;
    email: string;
  };
}

interface Supplier {
  id: string;
  companyName: string | null;
  unifiedSocialCreditCode: string | null;
  contactPerson: string | null;
  contactPhone: string | null;
  contactEmail: string | null;
  address: string | null;
  bankName: string | null;
  bankAccount: string | null;
  bankAccountName: string | null;
  businessScope: string | null;
  registeredCapital: string | null;
  createdAt: string;
  user: {
    name: string | null;
    email: string;
    phone: string | null;
  };
  qualificationFiles: QualificationFile[];
  onboardingApplication: {
    id: string;
    status: string;
    submittedAt: string | null;
    reviewedAt: string | null;
    reviewRecords: ReviewRecord[];
  } | null;
  ratingScore: Rating | null;
}

interface RatingForm {
  score: string;
  comment: string;
}

export default function SupplierDetailPage({ params }: { params: { id: string } }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [supplier, setSupplier] = useState<Supplier | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const supplierId = params.id;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RatingForm>();

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
      return;
    }

    if (user) {
      loadSupplier();
    }
  }, [user, isLoading, router, supplierId]);

  const loadSupplier = async () => {
    try {
      const data = await api.suppliers.getById(supplierId);
      setSupplier(data as Supplier);
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : "加载失败";
      if (errMsg.includes("无权")) {
        setError("您无权查看其他供应商的资料");
      } else {
        setError(errMsg);
      }
    }
  };

  const onSubmitRating = async (data: RatingForm) => {
    if (!supplier) return;

    setError("");
    setSuccess("");
    setIsSubmitting(true);

    try {
      await api.rating.submit(supplier.id, {
        score: parseInt(data.score),
        comment: data.comment || undefined,
      });
      setSuccess("评级录入成功");
      loadSupplier();
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "评级失败");
    } finally {
      setIsSubmitting(false);
    }
  };

  const canRate = supplier?.onboardingApplication?.status === "APPROVED";
  const hasRating = !!supplier?.ratingScore;

  const renderStars = (score: number) => {
    return (
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star
            key={i}
            className={`h-5 w-5 ${i <= score ? "text-yellow-400 fill-yellow-400" : "text-gray-300"}`}
          />
        ))}
        <span className="ml-2 text-lg font-semibold">{score} 分</span>
      </div>
    );
  };

  if (isLoading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <Link href={user.role === "supplier" ? "/dashboard" : "/suppliers"}>
          <Button variant="outline" className="mb-6">
            <ArrowLeft className="h-4 w-4 mr-2" />
            返回
          </Button>
        </Link>
        <Card>
          <CardContent className="text-center py-16">
            <AlertCircle className="h-16 w-16 mx-auto mb-4 text-red-400" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">访问受限</h3>
            <p className="text-gray-500">{error}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!supplier) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Link href={user.role === "supplier" ? "/dashboard" : "/suppliers"}>
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              返回
            </Button>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">
            {supplier.companyName || "供应商详情"}
          </h1>
        </div>
        {supplier.onboardingApplication && (
          <span className={`px-3 py-1 rounded-full text-sm ${getStatusColor(supplier.onboardingApplication.status)}`}>
            {getStatusName(supplier.onboardingApplication.status)}
          </span>
        )}
      </div>

      {success && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-3">
          <AlertCircle className="h-5 w-5 text-green-600" />
          <span className="text-green-600">{success}</span>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                企业基本信息
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-gray-500">公司名称</Label>
                  <p className="font-medium text-gray-900">{supplier.companyName || "-"}</p>
                </div>
                <div>
                  <Label className="text-gray-500">统一社会信用代码</Label>
                  <p className="font-mono text-gray-900">{supplier.unifiedSocialCreditCode || "-"}</p>
                </div>
                <div>
                  <Label className="text-gray-500">注册资本</Label>
                  <p className="text-gray-900">{supplier.registeredCapital || "-"}</p>
                </div>
                <div>
                  <Label className="text-gray-500">注册时间</Label>
                  <p className="text-gray-900">{formatDate(supplier.createdAt)}</p>
                </div>
                <div className="md:col-span-2">
                  <Label className="text-gray-500">公司地址</Label>
                  <p className="text-gray-900">{supplier.address || "-"}</p>
                </div>
                <div className="md:col-span-2">
                  <Label className="text-gray-500">经营范围</Label>
                  <p className="text-gray-900">{supplier.businessScope || "-"}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                联系人信息
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <Label className="text-gray-500">联系人</Label>
                  <p className="text-gray-900">{supplier.contactPerson || "-"}</p>
                </div>
                <div>
                  <Label className="text-gray-500">联系电话</Label>
                  <p className="text-gray-900">{supplier.contactPhone || "-"}</p>
                </div>
                <div>
                  <Label className="text-gray-500">联系邮箱</Label>
                  <p className="text-gray-900">{supplier.contactEmail || "-"}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                银行账户信息
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <Label className="text-gray-500">开户行</Label>
                  <p className="text-gray-900">{supplier.bankName || "-"}</p>
                </div>
                <div>
                  <Label className="text-gray-500">银行账号</Label>
                  <p className="font-mono text-gray-900">{supplier.bankAccount || "-"}</p>
                </div>
                <div>
                  <Label className="text-gray-500">户名</Label>
                  <p className="text-gray-900">{supplier.bankAccountName || "-"}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                资质文件 ({supplier.qualificationFiles.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {supplier.qualificationFiles.length === 0 ? (
                <p className="text-gray-500">暂无上传的资质文件</p>
              ) : (
                <div className="space-y-2">
                  {supplier.qualificationFiles.map((file) => (
                    <div
                      key={file.id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <FileText className="h-5 w-5 text-blue-600" />
                        <div>
                          <p className="font-medium text-gray-900">{file.fileName}</p>
                          <p className="text-xs text-gray-500">
                            {getFileTypeName(file.fileType)} · {formatDate(file.uploadedAt)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {supplier.onboardingApplication?.reviewRecords &&
            supplier.onboardingApplication.reviewRecords.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>审核记录</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {supplier.onboardingApplication.reviewRecords.map((record) => (
                      <div
                        key={record.id}
                        className="border-l-4 border-blue-500 pl-4 py-3"
                      >
                        <div className="flex items-center gap-3 mb-2">
                          <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(record.status)}`}>
                            {getStatusName(record.status)}
                          </span>
                          <span className="text-sm text-gray-500">
                            审核人：{record.reviewer.name || record.reviewer.email}
                          </span>
                          <span className="text-sm text-gray-500">
                            {formatDate(record.reviewedAt)}
                          </span>
                        </div>
                        {record.comment && (
                          <p className="text-gray-600">审核意见：{record.comment}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
        </div>

        <div className="space-y-6">
          {hasRating && (
            <Card>
              <CardHeader>
                <CardTitle>当前评级</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {renderStars(supplier.ratingScore!.score)}
                  {supplier.ratingScore!.comment && (
                    <p className="text-gray-600">{supplier.ratingScore!.comment}</p>
                  )}
                  <p className="text-sm text-gray-500">
                    评级人：{supplier.ratingScore!.reviewer.name || "未知"}
                  </p>
                  <p className="text-sm text-gray-500">
                    评级时间：{formatDate(supplier.ratingScore!.ratedAt)}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {user.role !== "supplier" && canRate && (
            <Card>
              <CardHeader>
                <CardTitle>{hasRating ? "更新评级" : "录入评级"}</CardTitle>
                <CardDescription>
                  对已通过审核的供应商进行评分（1-5分）
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit(onSubmitRating)} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="score">评分 *</Label>
                    <Select
                      id="score"
                      defaultValue={hasRating ? supplier.ratingScore!.score.toString() : ""}
                      {...register("score", {
                        required: "请选择评分",
                      })}
                    >
                      <option value="">请选择评分</option>
                      <option value="1">1 分 - 较差</option>
                      <option value="2">2 分 - 一般</option>
                      <option value="3">3 分 - 良好</option>
                      <option value="4">4 分 - 优秀</option>
                      <option value="5">5 分 - 卓越</option>
                    </Select>
                    {errors.score && (
                      <p className="text-sm text-red-600">{errors.score.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="comment">评语</Label>
                    <Textarea
                      id="comment"
                      placeholder="请输入评级评语（可选）"
                      rows={3}
                      {...register("comment")}
                    />
                  </div>

                  <Button type="submit" className="w-full" disabled={isSubmitting}>
                    {isSubmitting ? "提交中..." : hasRating ? "更新评级" : "录入评级"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}

          {user.role !== "supplier" && !canRate && (
            <Card>
              <CardContent className="py-8">
                <div className="text-center">
                  <AlertCircle className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                  <p className="text-gray-500">
                    只有已通过审核的供应商才能进行评级
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
