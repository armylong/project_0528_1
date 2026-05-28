"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { useAuth } from "@/contexts/auth-context";
import { api } from "@/lib/api-client";
import { getFileTypeName, formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Upload, Trash2, FileText, AlertCircle } from "lucide-react";
import Link from "next/link";

interface QualificationFile {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number | null;
  mockFilePath: string;
  uploadedAt: string;
}

interface UploadForm {
  fileName: string;
  fileType: string;
}

export default function QualificationsPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [files, setFiles] = useState<QualificationFile[]>([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UploadForm>();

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
      loadFiles();
    }
  }, [user, isLoading, router]);

  const loadFiles = async () => {
    try {
      const data = await api.supplier.getQualifications();
      setFiles(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load files:", err);
    }
  };

  const onSubmit = async (data: UploadForm) => {
    setError("");
    setSuccess("");
    setIsUploading(true);

    try {
      const result = await api.supplier.uploadQualification({
        fileName: data.fileName,
        fileType: data.fileType,
        fileSize: Math.floor(Math.random() * 1000000) + 100000,
      });

      const resultData = result as { qualificationFile: QualificationFile };
      setFiles([...files, resultData.qualificationFile]);
      reset();
      setSuccess("资质文件上传成功（Mock）");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "上传失败");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (fileId: string) => {
    setError("");
    setSuccess("");
    setIsDeleting(fileId);

    try {
      await api.supplier.deleteQualification(fileId);
      setFiles(files.filter((f) => f.id !== fileId));
      setSuccess("文件删除成功");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "删除失败");
    } finally {
      setIsDeleting(null);
    }
  };

  if (isLoading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const fileTypeOptions = [
    { value: "BUSINESS_LICENSE", label: "营业执照" },
    { value: "TAX_REGISTRATION", label: "税务登记证" },
    { value: "BANK_ACCOUNT_PROOF", label: "开户证明" },
    { value: "OTHER", label: "其他" },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-900">资质文件上传</h1>
        <Link href="/profile">
          <Button variant="outline">返回资料填报</Button>
        </Link>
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

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>上传资质文件（Mock）</CardTitle>
          <CardDescription>
            模拟上传资质文件，当前仅保存元数据
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-wrap gap-4 items-end">
            <div className="flex-1 min-w-[200px] space-y-2">
              <Label htmlFor="fileName">文件名 *</Label>
              <Input
                id="fileName"
                placeholder="请输入文件名，如：营业执照.jpg"
                {...register("fileName", {
                  required: "请输入文件名",
                })}
              />
              {errors.fileName && (
                <p className="text-sm text-red-600">{errors.fileName.message}</p>
              )}
            </div>

            <div className="w-48 space-y-2">
              <Label htmlFor="fileType">文件类型 *</Label>
              <Select
                id="fileType"
                {...register("fileType", {
                  required: "请选择文件类型",
                })}
              >
                <option value="">请选择类型</option>
                {fileTypeOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </Select>
              {errors.fileType && (
                <p className="text-sm text-red-600">{errors.fileType.message}</p>
              )}
            </div>

            <Button type="submit" disabled={isUploading}>
              <Upload className="h-4 w-4 mr-2" />
              {isUploading ? "上传中..." : "模拟上传"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>已上传的资质文件</CardTitle>
          <CardDescription>
            共 {files.length} 个文件
          </CardDescription>
        </CardHeader>
        <CardContent>
          {files.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <FileText className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>暂无已上传的资质文件</p>
            </div>
          ) : (
            <div className="space-y-3">
              {files.map((file) => (
                <div
                  key={file.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
                      <FileText className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{file.fileName}</p>
                      <div className="flex items-center gap-3 text-sm text-gray-500">
                        <span className="px-2 py-0.5 bg-gray-200 rounded text-xs">
                          {getFileTypeName(file.fileType)}
                        </span>
                        <span>{formatDate(file.uploadedAt)}</span>
                        {file.fileSize && (
                          <span>{(file.fileSize / 1024).toFixed(1)} KB</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(file.id)}
                    disabled={isDeleting === file.id}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    {isDeleting === file.id ? (
                      "删除中..."
                    ) : (
                      <>
                        <Trash2 className="h-4 w-4 mr-1" />
                        删除
                      </>
                    )}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
