import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getFileTypeName(type: string): string {
  const typeMap: Record<string, string> = {
    BUSINESS_LICENSE: "营业执照",
    TAX_REGISTRATION: "税务登记证",
    BANK_ACCOUNT_PROOF: "开户证明",
    OTHER: "其他",
  };
  return typeMap[type] || "未知";
}

export function getStatusName(status: string): string {
  const statusMap: Record<string, string> = {
    DRAFT: "草稿",
    SUBMITTED: "已提交",
    APPROVED: "已通过",
    REJECTED: "已驳回",
    BLACKLISTED: "已拉黑",
  };
  return statusMap[status] || "未知";
}

export function getStatusColor(status: string): string {
  const colorMap: Record<string, string> = {
    DRAFT: "bg-gray-100 text-gray-800",
    SUBMITTED: "bg-blue-100 text-blue-800",
    APPROVED: "bg-green-100 text-green-800",
    REJECTED: "bg-red-100 text-red-800",
    BLACKLISTED: "bg-red-100 text-red-800",
  };
  return colorMap[status] || "bg-gray-100 text-gray-800";
}

export function formatDate(date: string | Date | null): string {
  if (!date) return "-";
  const d = new Date(date);
  return d.toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}
