"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { api } from "@/lib/api-client";
import { getStatusName, getStatusColor, formatDate } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, ShieldCheck, Users, Clock, CheckCircle, XCircle } from "lucide-react";
import Link from "next/link";

interface SupplierProfile {
  id: string;
  companyName: string | null;
  unifiedSocialCreditCode: string | null;
  contactPerson: string | null;
  qualificationFiles: Array<{ id: string; fileName: string; fileType: string }>;
  onboardingApplication: {
    id: string;
    status: string;
    submittedAt: string | null;
    reviewedAt: string | null;
    reviewRecords: Array<{
      comment: string | null;
      status: string;
      reviewedAt: string;
      reviewer: { name: string | null };
    }>;
  } | null;
}

export default function DashboardPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [profile, setProfile] = useState<SupplierProfile | null>(null);
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
      return;
    }

    if (user) {
      if (user.role === "supplier") {
        loadSupplierProfile();
      } else {
        loadPendingReviews();
      }
    }
  }, [user, isLoading, router]);

  const loadSupplierProfile = async () => {
    try {
      const data = await api.supplier.getProfile();
      setProfile(data as SupplierProfile);
    } catch (err) {
      console.error("Failed to load profile:", err);
    }
  };

  const loadPendingReviews = async () => {
    try {
      const data = await api.review.getPending();
      setPendingCount(Array.isArray(data) ? data.length : 0);
    } catch (err) {
      console.error("Failed to load pending reviews:", err);
    }
  };

  if (isLoading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (user.role === "supplier") {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-8">欢迎回来，{user.name}</h1>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <FileText className="h-8 w-8 text-blue-600" />
              </div>
            </CardHeader>
            <CardContent>
              <CardTitle className="text-lg mb-2">资料填报</CardTitle>
              <p className="text-sm text-gray-600 mb-4">
                {profile?.companyName ? "已完成" : "待完善"}
              </p>
              <Link href="/profile">
                <Button className="w-full">
                  {profile?.companyName ? "编辑资料" : "填写资料"}
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <ShieldCheck className="h-8 w-8 text-purple-600" />
              </div>
            </CardHeader>
            <CardContent>
              <CardTitle className="text-lg mb-2">资质上传</CardTitle>
              <p className="text-sm text-gray-600 mb-4">
                已上传 {profile?.qualificationFiles?.length || 0} 个文件
              </p>
              <Link href="/qualifications">
                <Button className="w-full" variant="outline">
                  管理资质
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <Clock className="h-8 w-8 text-green-600" />
              </div>
            </CardHeader>
            <CardContent>
              <CardTitle className="text-lg mb-2">准入状态</CardTitle>
              {profile?.onboardingApplication ? (
                <div className="mb-4">
                  <span className={`inline-block px-3 py-1 rounded-full text-sm ${getStatusColor(profile.onboardingApplication.status)}`}>
                    {getStatusName(profile.onboardingApplication.status)}
                  </span>
                  <p className="text-sm text-gray-500 mt-2">
                    提交时间：{formatDate(profile.onboardingApplication.submittedAt)}
                  </p>
                </div>
              ) : (
                <p className="text-sm text-gray-600 mb-4">尚未提交准入申请</p>
              )}
            </CardContent>
          </Card>
        </div>

        {profile?.onboardingApplication?.reviewRecords &&
          profile.onboardingApplication.reviewRecords.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>审核记录</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {profile.onboardingApplication.reviewRecords.map((record, index) => (
                    <div key={index} className="border-l-4 border-blue-500 pl-4 py-2">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(record.status)}`}>
                          {getStatusName(record.status)}
                        </span>
                        <span className="text-sm text-gray-500">
                          审核人：{record.reviewer.name || "未知"}
                        </span>
                        <span className="text-sm text-gray-500">
                          {formatDate(record.reviewedAt)}
                        </span>
                      </div>
                      {record.comment && (
                        <p className="text-sm text-gray-600 mt-1">
                          意见：{record.comment}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">欢迎回来，{user.name}</h1>

      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="pb-2">
            <Clock className="h-8 w-8 text-orange-600" />
          </CardHeader>
          <CardContent>
            <CardTitle className="text-3xl font-bold text-orange-600">
              {pendingCount}
            </CardTitle>
            <p className="text-sm text-gray-600">待审核申请</p>
            <Link href="/review" className="mt-4 inline-block">
              <Button variant="outline" size="sm">
                前往审核
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="pb-2">
            <Users className="h-8 w-8 text-blue-600" />
          </CardHeader>
          <CardContent>
            <CardTitle className="text-lg mb-2">供应商列表</CardTitle>
            <p className="text-sm text-gray-600 mb-4">查看所有供应商</p>
            <Link href="/suppliers">
              <Button variant="outline" className="w-full">
                查看列表
              </Button>
            </Link>
          </CardContent>
        </Card>

        {user.role === "admin" && (
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-2">
              <XCircle className="h-8 w-8 text-red-600" />
            </CardHeader>
            <CardContent>
              <CardTitle className="text-lg mb-2">黑名单管理</CardTitle>
              <p className="text-sm text-gray-600 mb-4">管理企业黑名单</p>
              <Link href="/admin/blacklist">
                <Button variant="outline" className="w-full">
                  管理黑名单
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
