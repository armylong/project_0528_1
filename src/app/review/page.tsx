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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, XCircle, FileText, User, Phone, Mail, Building2, CreditCard, AlertCircle } from "lucide-react";
import Link from "next/link";

interface QualificationFile {
  id: string;
  fileName: string;
  fileType: string;
  uploadedAt: string;
}

interface Application {
  id: string;
  status: string;
  submittedAt: string;
  supplierProfile: {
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
    qualificationFiles: QualificationFile[];
    user: {
      name: string | null;
      email: string;
      phone: string | null;
    };
  };
}

interface ReviewForm {
  comment: string;
}

export default function ReviewPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [applications, setApplications] = useState<Application[]>([]);
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const {
    register,
    reset,
    formState: { errors },
  } = useForm<ReviewForm>();

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
      return;
    }

    if (user && user.role === "supplier") {
      router.push("/dashboard");
      return;
    }

    if (user) {
      loadPendingApplications();
    }
  }, [user, isLoading, router]);

  const loadPendingApplications = async () => {
    try {
      const data = await api.review.getPending();
      setApplications(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load pending applications:", err);
    }
  };

  const handleApprove = async (applicationId: string, comment?: string) => {
    setError("");
    setSuccess("");
    setIsProcessing(true);

    try {
      await api.review.approve(applicationId, comment);
      setSuccess("审核通过成功");
      setSelectedApplication(null);
      reset();
      loadPendingApplications();
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "审核失败");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReject = async (applicationId: string, comment?: string) => {
    setError("");
    setSuccess("");
    setIsProcessing(true);

    try {
      await api.review.reject(applicationId, comment);
      setSuccess("已驳回申请");
      setSelectedApplication(null);
      reset();
      loadPendingApplications();
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "操作失败");
    } finally {
      setIsProcessing(false);
    }
  };

  if (isLoading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">审核工作台</h1>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
          <AlertCircle className="h-5 w-5 text-red-600" />
          <span className="text-red-600">{error}</span>
        </div>
      )}

      {success && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-3">
          <AlertCircle className="h-5 w-5 text-green-600" />
          <span className="text-green-600">{success}</span>
        </div>
      )}

      {applications.length === 0 ? (
        <Card>
          <CardContent className="text-center py-16">
            <CheckCircle className="h-16 w-16 mx-auto mb-4 text-green-400" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">暂无待审核的申请</h3>
            <p className="text-gray-500">所有准入申请已处理完毕</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-4">
            <h2 className="text-lg font-semibold text-gray-900">待审核列表 ({applications.length})</h2>
            {applications.map((app) => (
              <Card
                key={app.id}
                className={`cursor-pointer transition-colors ${
                  selectedApplication?.id === app.id
                    ? "border-blue-500 bg-blue-50"
                    : "hover:border-gray-400"
                }`}
                onClick={() => setSelectedApplication(app)}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">
                      {app.supplierProfile.companyName || "未命名公司"}
                    </CardTitle>
                    <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(app.status)}`}>
                      {getStatusName(app.status)}
                    </span>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-1 text-sm text-gray-600">
                    <p>统一社会信用代码：{app.supplierProfile.unifiedSocialCreditCode || "-"}</p>
                    <p>联系人：{app.supplierProfile.contactPerson || "-"}</p>
                    <p>提交时间：{formatDate(app.submittedAt)}</p>
                    <p>资质文件：{app.supplierProfile.qualificationFiles.length} 个</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="lg:col-span-2">
            {selectedApplication ? (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-xl">
                      {selectedApplication.supplierProfile.companyName}
                    </CardTitle>
                    <CardDescription>
                      提交时间：{formatDate(selectedApplication.submittedAt)}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                          <Building2 className="h-4 w-4" />
                          企业信息
                        </h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex">
                            <span className="text-gray-500 w-28">公司名称：</span>
                            <span className="text-gray-900">{selectedApplication.supplierProfile.companyName}</span>
                          </div>
                          <div className="flex">
                            <span className="text-gray-500 w-28">统一社会信用代码：</span>
                            <span className="text-gray-900 font-mono">{selectedApplication.supplierProfile.unifiedSocialCreditCode}</span>
                          </div>
                          <div className="flex">
                            <span className="text-gray-500 w-28">地址：</span>
                            <span className="text-gray-900">{selectedApplication.supplierProfile.address}</span>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                          <User className="h-4 w-4" />
                          联系人信息
                        </h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4 text-gray-400" />
                            <span className="text-gray-900">{selectedApplication.supplierProfile.contactPerson}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Phone className="h-4 w-4 text-gray-400" />
                            <span className="text-gray-900">{selectedApplication.supplierProfile.contactPhone}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Mail className="h-4 w-4 text-gray-400" />
                            <span className="text-gray-900">{selectedApplication.supplierProfile.contactEmail}</span>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                          <CreditCard className="h-4 w-4" />
                          银行信息
                        </h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex">
                            <span className="text-gray-500 w-20">开户行：</span>
                            <span className="text-gray-900">{selectedApplication.supplierProfile.bankName}</span>
                          </div>
                          <div className="flex">
                            <span className="text-gray-500 w-20">银行账号：</span>
                            <span className="text-gray-900 font-mono">{selectedApplication.supplierProfile.bankAccount}</span>
                          </div>
                          <div className="flex">
                            <span className="text-gray-500 w-20">户名：</span>
                            <span className="text-gray-900">{selectedApplication.supplierProfile.bankAccountName}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <FileText className="h-5 w-5" />
                      资质文件 ({selectedApplication.supplierProfile.qualificationFiles.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {selectedApplication.supplierProfile.qualificationFiles.length === 0 ? (
                      <p className="text-gray-500">暂无上传的资质文件</p>
                    ) : (
                      <div className="space-y-2">
                        {selectedApplication.supplierProfile.qualificationFiles.map((file) => (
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

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">审核意见</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="comment">审核备注（可选）</Label>
                      <Textarea
                        id="comment"
                        placeholder="请输入审核备注..."
                        rows={3}
                        {...register("comment")}
                      />
                    </div>

                    <div className="flex gap-4">
                      <Button
                        type="button"
                        onClick={() => {
                          const formData = register("comment");
                          handleApprove(selectedApplication.id, formData.value);
                        }}
                        disabled={isProcessing}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <CheckCircle className="h-4 w-4 mr-2" />
                        {isProcessing ? "处理中..." : "审核通过"}
                      </Button>
                      <Button
                        type="button"
                        variant="destructive"
                        onClick={() => {
                          const formData = register("comment");
                          handleReject(selectedApplication.id, formData.value);
                        }}
                        disabled={isProcessing}
                      >
                        <XCircle className="h-4 w-4 mr-2" />
                        {isProcessing ? "处理中..." : "驳回"}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setSelectedApplication(null);
                          reset();
                        }}
                      >
                        取消
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-16">
                  <FileText className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">选择申请查看详情</h3>
                  <p className="text-gray-500">点击左侧列表中的申请查看详细信息</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
