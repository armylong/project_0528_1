"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { api } from "@/lib/api-client";
import { getStatusName, getStatusColor, formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Users, Search, Eye, Star } from "lucide-react";
import Link from "next/link";

interface Rating {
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
  createdAt: string;
  user: {
    name: string | null;
    email: string;
  };
  onboardingApplication: {
    id: string;
    status: string;
    submittedAt: string | null;
  } | null;
  ratingScore: Rating | null;
}

export default function SuppliersPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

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
      loadSuppliers();
    }
  }, [user, isLoading, router]);

  const loadSuppliers = async () => {
    try {
      const data = await api.suppliers.getAll();
      setSuppliers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load suppliers:", err);
    }
  };

  const filteredSuppliers = suppliers.filter(
    (s) =>
      s.companyName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.unifiedSocialCreditCode?.includes(searchTerm) ||
      s.contactPerson?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const renderStars = (score: number) => {
    return (
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star
            key={i}
            className={`h-4 w-4 ${i <= score ? "text-yellow-400 fill-yellow-400" : "text-gray-300"}`}
          />
        ))}
        <span className="ml-1 text-sm text-gray-600">({score}分)</span>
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

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">供应商列表</h1>
          <p className="text-gray-500 mt-1">共 {suppliers.length} 家供应商</p>
        </div>
        <div className="w-80">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="搜索公司名称、信用代码、联系人..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
      </div>

      {filteredSuppliers.length === 0 ? (
        <Card>
          <CardContent className="text-center py-16">
            <Users className="h-16 w-16 mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {searchTerm ? "未找到匹配的供应商" : "暂无供应商数据"}
            </h3>
            <p className="text-gray-500">
              {searchTerm ? "请尝试其他搜索条件" : "等待供应商注册并提交准入申请"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSuppliers.map((supplier) => (
            <Card key={supplier.id} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <CardTitle className="text-lg">
                    {supplier.companyName || "未命名公司"}
                  </CardTitle>
                  {supplier.onboardingApplication && (
                    <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(supplier.onboardingApplication.status)}`}>
                      {getStatusName(supplier.onboardingApplication.status)}
                    </span>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-gray-600">
                    <span className="text-gray-400">统一社会信用代码：</span>
                    <span className="font-mono text-gray-900">
                      {supplier.unifiedSocialCreditCode || "-"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <span className="text-gray-400">联系人：</span>
                    <span className="text-gray-900">{supplier.contactPerson || "-"}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <span className="text-gray-400">联系电话：</span>
                    <span className="text-gray-900">{supplier.contactPhone || "-"}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <span className="text-gray-400">注册时间：</span>
                    <span className="text-gray-900">{formatDate(supplier.createdAt)}</span>
                  </div>
                </div>

                {supplier.ratingScore && (
                  <div className="mt-4 pt-4 border-t">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">评级</span>
                      {renderStars(supplier.ratingScore.score)}
                    </div>
                    {supplier.ratingScore.comment && (
                      <p className="text-sm text-gray-600 mt-2">
                        评语：{supplier.ratingScore.comment}
                      </p>
                    )}
                  </div>
                )}

                <div className="mt-4 pt-4 border-t">
                  <Link href={`/suppliers/${supplier.id}`}>
                    <Button variant="outline" className="w-full">
                      <Eye className="h-4 w-4 mr-2" />
                      查看详情
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
