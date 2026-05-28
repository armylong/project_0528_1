"use client";

import Link from "next/link";
import { useAuth } from "@/contexts/auth-context";
import { Button } from "@/components/ui/button";
import { Building2, FileText, ShieldCheck, Users, Settings, LogOut } from "lucide-react";

export function Navbar() {
  const { user, logout } = useAuth();

  const getNavItems = () => {
    if (!user) return [];

    const items = [];

    if (user.role === "supplier") {
      items.push(
        { href: "/dashboard", label: "首页", icon: Building2 },
        { href: "/profile", label: "资料填报", icon: FileText },
        { href: "/qualifications", label: "资质上传", icon: ShieldCheck }
      );
    } else if (user.role === "buyer" || user.role === "auditor") {
      items.push(
        { href: "/dashboard", label: "首页", icon: Building2 },
        { href: "/review", label: "审核工作台", icon: FileText },
        { href: "/suppliers", label: "供应商列表", icon: Users }
      );
    } else if (user.role === "admin") {
      items.push(
        { href: "/dashboard", label: "首页", icon: Building2 },
        { href: "/review", label: "审核工作台", icon: FileText },
        { href: "/suppliers", label: "供应商列表", icon: Users },
        { href: "/admin/blacklist", label: "黑名单管理", icon: ShieldCheck }
      );
    }

    return items;
  };

  const navItems = getNavItems();

  if (!user) {
    return (
      <nav className="border-b bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link href="/" className="flex items-center space-x-2">
                <Building2 className="h-8 w-8 text-blue-600" />
                <span className="text-xl font-bold text-gray-900">供应商门户</span>
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/login">
                <Button variant="outline">登录</Button>
              </Link>
              <Link href="/register">
                <Button>注册</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>
    );
  }

  return (
    <nav className="border-b bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center space-x-8">
            <Link href="/dashboard" className="flex items-center space-x-2">
              <Building2 className="h-8 w-8 text-blue-600" />
              <span className="text-xl font-bold text-gray-900">供应商门户</span>
            </Link>

            <div className="hidden md:flex space-x-1">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100 hover:text-gray-900 transition-colors"
                >
                  <item.icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <span>{user.name}</span>
              <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                {user.role === "supplier"
                  ? "供应商"
                  : user.role === "buyer"
                  ? "采购"
                  : user.role === "admin"
                  ? "管理员"
                  : "审计"}
              </span>
            </div>
            <Button variant="ghost" size="sm" onClick={logout}>
              <LogOut className="h-4 w-4 mr-2" />
              退出
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}
