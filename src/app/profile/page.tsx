"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { useAuth } from "@/contexts/auth-context";
import { api } from "@/lib/api-client";
import { getStatusName, getStatusColor } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Save, Send, AlertCircle } from "lucide-react";
import Link from "next/link";

interface ProfileForm {
  companyName: string;
  unifiedSocialCreditCode: string;
  contactPerson: string;
  contactPhone: string;
  contactEmail: string;
  address: string;
  bankName: string;
  bankAccount: string;
  bankAccountName: string;
  businessScope: string;
  registeredCapital: string;
  establishmentDate: string;
}

interface ApplicationData {
  status: string;
}

export default function ProfilePage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [application, setApplication] = useState<ApplicationData | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfileForm>();

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
      return;
    }

    if (user && user.role !== "supplier") {
      router.push("/dashboard");
      return;
    }

    if (user) {
      loadProfile();
    }
  }, [user, isLoading, router]);

  const loadProfile = async () => {
    try {
      const profileData = await api.supplier.getProfile();
      const appData = profileData as { onboardingApplication?: ApplicationData; [key: string]: unknown };
      
      reset({
        companyName: (appData.companyName as string) || "",
        unifiedSocialCreditCode: (appData.unifiedSocialCreditCode as string) || "",
        contactPerson: (appData.contactPerson as string) || "",
        contactPhone: (appData.contactPhone as string) || "",
        contactEmail: (appData.contactEmail as string) || "",
        address: (appData.address as string) || "",
        bankName: (appData.bankName as string) || "",
        bankAccount: (appData.bankAccount as string) || "",
        bankAccountName: (appData.bankAccountName as string) || "",
        businessScope: (appData.businessScope as string) || "",
        registeredCapital: (appData.registeredCapital as string) || "",
        establishmentDate: (appData.establishmentDate as string)?.split("T")[0] || "",
      });

      if (appData.onboardingApplication) {
        setApplication(appData.onboardingApplication);
      }
    } catch (err) {
      console.error("Failed to load profile:", err);
      setError("加载资料失败");
    }
  };

  const onSubmit = async (data: ProfileForm) => {
    setError("");
    setSuccess("");
    setIsSaving(true);

    try {
      await api.supplier.updateProfile(data);
      setSuccess("资料保存成功");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "保存失败");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSubmitApplication = async () => {
    setError("");
    setSuccess("");
    setIsSubmitting(true);

    try {
      const result = await api.supplier.submitApplication();
      const resultData = result as { application: ApplicationData };
      setApplication(resultData.application);
      setSuccess("准入申请提交成功，请等待审核");
      setTimeout(() => setSuccess(""), 5000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "提交失败");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const canSubmit = !application || application.status === "DRAFT" || application.status === "REJECTED";

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-900">供应商资料填报</h1>
        {application && (
          <span className={`px-3 py-1 rounded-full text-sm ${getStatusColor(application.status)}`}>
            {getStatusName(application.status)}
          </span>
        )}
      </div>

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

      <form onSubmit={handleSubmit(onSubmit)}>
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>企业基本信息</CardTitle>
            <CardDescription>请填写企业的基本信息</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="companyName">公司名称 *</Label>
                <Input
                  id="companyName"
                  placeholder="请输入公司名称"
                  {...register("companyName", {
                    required: "请输入公司名称",
                  })}
                />
                {errors.companyName && (
                  <p className="text-sm text-red-600">{errors.companyName.message}</p>
                )}
              </div>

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
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="registeredCapital">注册资本</Label>
                <Input
                  id="registeredCapital"
                  placeholder="请输入注册资本"
                  {...register("registeredCapital")}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="establishmentDate">成立日期</Label>
                <Input
                  id="establishmentDate"
                  type="date"
                  {...register("establishmentDate")}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="businessScope">经营范围</Label>
              <Textarea
                id="businessScope"
                placeholder="请输入经营范围"
                rows={3}
                {...register("businessScope")}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">公司地址 *</Label>
              <Input
                id="address"
                placeholder="请输入公司地址"
                {...register("address", {
                  required: "请输入公司地址",
                })}
              />
              {errors.address && (
                <p className="text-sm text-red-600">{errors.address.message}</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>联系人信息</CardTitle>
            <CardDescription>请填写联系人信息</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="contactPerson">联系人 *</Label>
                <Input
                  id="contactPerson"
                  placeholder="请输入联系人姓名"
                  {...register("contactPerson", {
                    required: "请输入联系人姓名",
                  })}
                />
                {errors.contactPerson && (
                  <p className="text-sm text-red-600">{errors.contactPerson.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="contactPhone">联系电话 *</Label>
                <Input
                  id="contactPhone"
                  placeholder="请输入联系电话"
                  {...register("contactPhone", {
                    required: "请输入联系电话",
                  })}
                />
                {errors.contactPhone && (
                  <p className="text-sm text-red-600">{errors.contactPhone.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="contactEmail">联系邮箱 *</Label>
                <Input
                  id="contactEmail"
                  type="email"
                  placeholder="请输入联系邮箱"
                  {...register("contactEmail", {
                    required: "请输入联系邮箱",
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: "请输入有效的邮箱地址",
                    },
                  })}
                />
                {errors.contactEmail && (
                  <p className="text-sm text-red-600">{errors.contactEmail.message}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>银行账户信息</CardTitle>
            <CardDescription>请填写收款银行账户信息</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="bankName">开户行 *</Label>
                <Input
                  id="bankName"
                  placeholder="请输入开户行"
                  {...register("bankName", {
                    required: "请输入开户行",
                  })}
                />
                {errors.bankName && (
                  <p className="text-sm text-red-600">{errors.bankName.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="bankAccount">银行账号 *</Label>
                <Input
                  id="bankAccount"
                  placeholder="请输入银行账号"
                  {...register("bankAccount", {
                    required: "请输入银行账号",
                  })}
                />
                {errors.bankAccount && (
                  <p className="text-sm text-red-600">{errors.bankAccount.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="bankAccountName">户名 *</Label>
                <Input
                  id="bankAccountName"
                  placeholder="请输入户名"
                  {...register("bankAccountName", {
                    required: "请输入户名",
                  })}
                />
                {errors.bankAccountName && (
                  <p className="text-sm text-red-600">{errors.bankAccountName.message}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-wrap gap-4">
          <Button type="submit" disabled={isSaving}>
            <Save className="h-4 w-4 mr-2" />
            {isSaving ? "保存中..." : "保存资料"}
          </Button>

          {canSubmit && (
            <Button
              type="button"
              onClick={handleSubmitApplication}
              disabled={isSubmitting}
              variant="default"
              className="bg-green-600 hover:bg-green-700"
            >
              <Send className="h-4 w-4 mr-2" />
              {isSubmitting ? "提交中..." : "提交准入申请"}
            </Button>
          )}

          <Link href="/qualifications">
            <Button type="button" variant="outline">
              上传资质文件
            </Button>
          </Link>
        </div>
      </form>
    </div>
  );
}
