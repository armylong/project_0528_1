"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { useAuth } from "@/contexts/auth-context";
import { api } from "@/lib/api-client";
import { formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { XCircle, AlertCircle, Trash2, Plus, Search } from "lucide-react";

interface BlacklistRecord {
  id: string;
  unifiedSocialCreditCode: string;
  companyName: string | null;
  reason: string;
  addedAt: string;
  addedBy: {
    name: string | null;
    email: string;
  };
}

interface BlacklistForm {
  unifiedSocialCreditCode: string;
  companyName: string;
  reason: string;
}

export default function BlacklistPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [records, setRecords] = useState<BlacklistRecord[]>([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [checkResult, setCheckResult] = useState<{
    isBlacklisted: boolean;
    blacklistRecord: BlacklistRecord | null;
  } | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BlacklistForm>();

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
      return;
    }

    if (user && user.role !== "admin") {
      router.push("/dashboard");
      return;
    }

    if (user) {
      loadBlacklist();
    }
  }, [user, isLoading, router]);

  const loadBlacklist = async () => {
    try {
      const data = await api.admin.getBlacklist();
      setRecords(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load blacklist:", err);
    }
  };

  const onSubmit = async (data: BlacklistForm) => {
    setError("");
    setSuccess("");
    setIsSubmitting(true);

    try {
      await api.admin.addToBlacklist({
        unifiedSocialCreditCode: data.unifiedSocialCreditCode,
        companyName: data.companyName || undefined,
        reason: data.reason,
      });
      setSuccess("已添加到黑名单");
      reset();
      loadBlacklist();
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "添加失败");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (recordId: string) => {
    if (!confirm("确定要从黑名单中移除该企业吗？")) return;

    setError("");
    setSuccess("");
    setIsDeleting(recordId);

    try {
      await api.admin.removeFromBlacklist(recordId);
      setSuccess("已从黑名单移除");
      loadBlacklist();
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "移除失败");
    } finally {
      setIsDeleting(null);
    }
  };

  const handleCheckBlacklist = async () => {
    if (!searchTerm || searchTerm.length !== 18) {
      setError("请输入有效的18位统一社会信用代码");
      return;
    }

    setError("");
    setCheckResult(null);

    try {
      const result = await api.blacklist.check(searchTerm);
      setCheckResult(result as { isBlacklisted: boolean; blacklistRecord: BlacklistRecord | null });
    } catch (err) {
      setError(err instanceof Error ? err.message : "检查失败");
    }
  };

  const filteredRecords = records.filter(
    (r) =>
      r.unifiedSocialCreditCode.includes(searchTerm) ||
      r.companyName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">黑名单管理</h1>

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

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5" />
                添加黑名单
              </CardTitle>
              <CardDescription>
                添加企业到黑名单后，该企业将无法提交准入申请
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="unifiedSocialCreditCode">统一社会信用代码 *</Label>
                  <Input
                    id="unifiedSocialCreditCode"
                    placeholder="请输入18位统一社会信用代码"
                    maxLength={18}
                    {...register("unifiedSocialCreditCode", {
                      required: "请输入统一社会信用代码",
                      minLength: { value: 18, message: "统一社会信用代码必须为18位" },
                      maxLength: { value: 18, message: "统一社会信用代码必须为18位" },
                    })}
                  />
                  {errors.unifiedSocialCreditCode && (
                    <p className="text-sm text-red-600">{errors.unifiedSocialCreditCode.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="companyName">企业名称</Label>
                  <Input
                    id="companyName"
                    placeholder="请输入企业名称（可选）"
                    {...register("companyName")}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="reason">拉黑原因 *</Label>
                  <Textarea
                    id="reason"
                    placeholder="请输入拉黑原因"
                    rows={3}
                    {...register("reason", {
                      required: "请输入拉黑原因",
                    })}
                  />
                  {errors.reason && (
                    <p className="text-sm text-red-600">{errors.reason.message}</p>
                  )}
                </div>

                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? "添加中..." : "添加到黑名单"}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Search className="h-5 w-5" />
                检查黑名单
              </CardTitle>
              <CardDescription>
                输入统一社会信用代码检查是否在黑名单中
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="输入18位统一社会信用代码"
                    maxLength={18}
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      setCheckResult(null);
                    }}
                  />
                  <Button onClick={handleCheckBlacklist} size="sm">
                    检查
                  </Button>
                </div>

                {checkResult && (
                  <div
                    className={`p-4 rounded-lg ${
                      checkResult.isBlacklisted
                        ? "bg-red-50 border border-red-200"
                        : "bg-green-50 border border-green-200"
                    }`}
                  >
                    {checkResult.isBlacklisted ? (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-red-600">
                          <XCircle className="h-5 w-5" />
                          <span className="font-medium">该企业在黑名单中</span>
                        </div>
                        {checkResult.blacklistRecord && (
                          <div className="text-sm space-y-1 mt-2">
                            <p>企业名称：{checkResult.blacklistRecord.companyName || "-"}</p>
                            <p>拉黑原因：{checkResult.blacklistRecord.reason}</p>
                            <p>拉黑时间：{formatDate(checkResult.blacklistRecord.addedAt)}</p>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-green-600">
                        <AlertCircle className="h-5 w-5" />
                        <span className="font-medium">该企业不在黑名单中</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>黑名单列表 ({records.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {records.length === 0 ? (
                <div className="text-center py-16">
                  <XCircle className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">暂无黑名单记录</h3>
                  <p className="text-gray-500">当前没有企业被加入黑名单</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredRecords.map((record) => (
                    <div
                      key={record.id}
                      className="p-4 border rounded-lg hover:border-red-300 transition-colors"
                    >
                      <div className="flex items-start justify-between">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 bg-red-100 text-red-800 rounded text-xs font-medium">
                              黑名单
                            </span>
                            <span className="font-medium text-gray-900">
                              {record.companyName || "未命名企业"}
                            </span>
                          </div>
                          <div className="text-sm text-gray-500 space-y-1">
                            <p>统一社会信用代码：<span className="font-mono text-gray-700">{record.unifiedSocialCreditCode}</span></p>
                            <p>拉黑原因：{record.reason}</p>
                            <p>添加人：{record.addedBy.name || record.addedBy.email}</p>
                            <p>添加时间：{formatDate(record.addedAt)}</p>
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(record.id)}
                          disabled={isDeleting === record.id}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          {isDeleting === record.id ? (
                            "移除中..."
                          ) : (
                            <>
                              <Trash2 className="h-4 w-4 mr-1" />
                              移除
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
