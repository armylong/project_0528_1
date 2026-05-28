"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, FileText, ShieldCheck, Users } from "lucide-react";

export default function Home() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && user) {
      router.push("/dashboard");
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            供应商门户与准入评级系统
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            一站式供应商准入管理平台，实现供应商注册、资料填报、资质上传、内部审核与评级的全流程管理
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <Building2 className="h-10 w-10 text-blue-600 mb-2" />
              <CardTitle className="text-lg">供应商注册</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 text-sm">
                供应商快速注册，填写企业基本信息
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <FileText className="h-10 w-10 text-green-600 mb-2" />
              <CardTitle className="text-lg">资料填报</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 text-sm">
                完善企业资料、联系人信息、银行账号
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <ShieldCheck className="h-10 w-10 text-purple-600 mb-2" />
              <CardTitle className="text-lg">资质上传</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 text-sm">
                上传营业执照、税务登记证等资质文件
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <Users className="h-10 w-10 text-orange-600 mb-2" />
              <CardTitle className="text-lg">审核评级</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 text-sm">
                采购审核，对通过的供应商进行评级
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="text-center bg-white rounded-2xl p-8 shadow-lg">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            开始使用系统
          </h2>
          <p className="text-gray-600 mb-6">
            供应商用户请先注册账号，采购/管理员请使用已有账号登录
          </p>
          <div className="flex justify-center gap-4">
            <a
              href="/register"
              className="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
            >
              供应商注册
            </a>
            <a
              href="/login"
              className="inline-flex items-center px-6 py-3 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition-colors"
            >
              用户登录
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
