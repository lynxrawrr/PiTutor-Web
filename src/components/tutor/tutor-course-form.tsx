"use client";

import { Loader2, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  createCourse,
  createLesson,
  updateCourse,
  updateLesson,
} from "@/lib/actions/course.actions";
import { formatZodError } from "@/lib/utils/error";

type TutorCourseFormProps = {
  mode: "course" | "lesson";
  courseId?: string;
  categories?: string[];
  initialData?: {
    id: string;
    title: string;
    description: string;
    category?: string;
    level?: string;
    thumbnailUrl?: string | null;
    videoUrl?: string;
    moduleUrl?: string | null;
    order?: number;
    duration?: number | null;
    courseId?: string;
  };
};

const inputClassName =
  "mt-1.5 h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-3.5 text-sm text-[var(--text-primary)] outline-none transition-colors placeholder:text-[var(--text-secondary)]/70 focus:border-[var(--accent)] focus:bg-[var(--surface)] focus:ring-2 focus:ring-[var(--accent)]/20";

export function TutorCourseForm({
  mode,
  courseId,
  categories = [],
  initialData,
}: TutorCourseFormProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isInitialCategoryInactive =
    Boolean(initialData?.category) &&
    !categories.includes(initialData?.category ?? "");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaving(true);

    const formData = new FormData(event.currentTarget);
    const data = {
      title: String(formData.get("title") ?? ""),
      description: String(formData.get("description") ?? ""),
    };

    try {
      let uploadedThumbnailUrl = String(formData.get("thumbnailUrl") ?? "");
      const thumbnailFile = formData.get("thumbnailFile") as File;
      if (thumbnailFile && thumbnailFile.size > 0) {
        const uploadData = new FormData();
        uploadData.append("file", thumbnailFile);
        const res = await fetch("/api/upload", {
          method: "POST",
          body: uploadData,
        });
        if (res.ok) {
          const { url } = await res.json();
          uploadedThumbnailUrl = url;
        } else {
          throw new Error("Gagal mengupload thumbnail.");
        }
      }

      let uploadedModuleUrl = String(formData.get("moduleUrl") ?? "");
      const moduleFile = formData.get("moduleFile") as File;
      if (moduleFile && moduleFile.size > 0) {
        const uploadData = new FormData();
        uploadData.append("file", moduleFile);
        const res = await fetch("/api/upload", {
          method: "POST",
          body: uploadData,
        });
        if (res.ok) {
          const { url } = await res.json();
          uploadedModuleUrl = url;
        } else {
          throw new Error("Gagal mengupload file modul.");
        }
      }

      if (mode === "course") {
        const courseData = {
          ...data,
          category: String(formData.get("category") ?? ""),
          level:
            (formData.get("level") as
              | "BEGINNER"
              | "INTERMEDIATE"
              | "ADVANCED") ?? "BEGINNER",
          thumbnailUrl: uploadedThumbnailUrl,
        };

        if (initialData?.id) {
          await updateCourse({ ...courseData, courseId: initialData.id });
          toast.success("Course berhasil diperbarui.");
          router.push(`/dashboard/tutor/courses/${initialData.id}`);
        } else {
          const course = await createCourse(courseData);
          toast.success("Course berhasil dibuat.");
          router.push(`/dashboard/tutor/courses/${course.id}`);
        }
      } else {
        const lessonData = {
          ...data,
          videoUrl: String(formData.get("videoUrl") ?? ""),
          moduleUrl: uploadedModuleUrl,
          order: Number(formData.get("order") ?? 1),
          duration: Number(formData.get("duration") ?? 10),
        };

        if (initialData?.id) {
          await updateLesson({ ...lessonData, lessonId: initialData.id });
          toast.success("Materi berhasil diperbarui.");
          router.push(`/dashboard/tutor/courses/${initialData.courseId}`);
        } else {
          if (!courseId) throw new Error("Course tidak ditemukan.");
          await createLesson(courseId, lessonData);
          toast.success("Materi berhasil ditambahkan.");
          router.push(`/dashboard/tutor/courses/${courseId}`);
        }
      }

      router.refresh();
    } catch (caughtError) {
      setSaving(false);
      const msg = formatZodError(caughtError);
      setError(msg);
      toast.error(msg);
    }
  }

  return (
    <Card className="mx-auto max-w-3xl p-6 sm:p-8">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <p className="text-xs font-semibold text-[var(--accent)]">
            {mode === "course" ? "Master Course" : "Lesson Module"}
          </p>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            {initialData ? "Edit" : mode === "course" ? "Rancang" : "Tambah"}{" "}
            {mode === "course" ? "Course" : "Materi"}
          </h1>
        </div>

        <div className="space-y-4">
          <div>
            <label
              htmlFor="tutor-form-title"
              className="block text-sm font-medium text-[var(--text-primary)]"
            >
              {mode === "course" ? "Judul Course" : "Judul Materi"}
            </label>
            <input
              id="tutor-form-title"
              name="title"
              required
              defaultValue={initialData?.title}
              className={inputClassName}
              placeholder={
                mode === "course"
                  ? "Contoh: Struktur Data Dasar"
                  : "Contoh: Pengenalan Array"
              }
            />
          </div>

          <div>
            <label
              htmlFor="tutor-form-description"
              className="block text-sm font-medium text-[var(--text-primary)]"
            >
              Deskripsi Singkat
            </label>
            <textarea
              id="tutor-form-description"
              name="description"
              required
              defaultValue={initialData?.description}
              className="mt-1.5 min-h-28 w-full rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-3.5 text-sm text-[var(--text-primary)] outline-none transition-colors placeholder:text-[var(--text-secondary)]/70 focus:border-[var(--accent)] focus:bg-[var(--surface)] focus:ring-2 focus:ring-[var(--accent)]/20"
              placeholder="Tuliskan ringkasan materi dan target pembelajaran."
            />
          </div>

          {mode === "course" ? (
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label
                  htmlFor="tutor-form-category"
                  className="block text-sm font-medium text-[var(--text-primary)]"
                >
                  Kategori
                </label>
                <select
                  id="tutor-form-category"
                  name="category"
                  required
                  defaultValue={initialData?.category ?? ""}
                  className={inputClassName}
                >
                  <option value="">Pilih Kategori</option>
                  {isInitialCategoryInactive && initialData?.category ? (
                    <option value={initialData.category}>
                      {initialData.category} (Nonaktif)
                    </option>
                  ) : null}
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="tutor-form-level"
                  className="block text-sm font-medium text-[var(--text-primary)]"
                >
                  Tingkat Kesulitan
                </label>
                <select
                  id="tutor-form-level"
                  name="level"
                  defaultValue={initialData?.level}
                  className={inputClassName}
                >
                  <option value="BEGINNER">Pemula (Beginner)</option>
                  <option value="INTERMEDIATE">Menengah (Intermediate)</option>
                  <option value="ADVANCED">Mahir (Advanced)</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label
                  htmlFor="tutor-form-thumbnail"
                  className="block text-sm font-medium text-[var(--text-primary)]"
                >
                  Thumbnail Course (PNG, JPEG, WEBP maks. 5 MB)
                </label>
                <input
                  id="tutor-form-thumbnail"
                  name="thumbnailFile"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="mt-1.5 block w-full text-sm text-[var(--text-secondary)] file:mr-4 file:rounded-lg file:border-0 file:bg-[var(--accent-subtle)] file:px-4 file:py-2 file:text-xs file:font-semibold file:text-[var(--accent)] hover:file:opacity-90"
                />
                <input
                  name="thumbnailUrl"
                  type="hidden"
                  defaultValue={initialData?.thumbnailUrl ?? ""}
                />
              </div>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                <label
                  htmlFor="tutor-form-video-url"
                  className="block text-sm font-medium text-[var(--text-primary)]"
                >
                  URL Video Embed (YouTube, Vimeo, Google Drive, atau Embed)
                </label>
                <input
                  id="tutor-form-video-url"
                  name="videoUrl"
                  required
                  type="url"
                  defaultValue={initialData?.videoUrl}
                  className={inputClassName}
                  placeholder="https://www.youtube.com/watch?v=... atau https://drive.google.com/file/d/.../view"
                />
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Jika memakai Google Drive, pastikan akses file diatur ke
                  &quot;Anyone with the link&quot;.
                </p>
              </div>
              <div>
                <label
                  htmlFor="tutor-form-order"
                  className="block text-sm font-medium text-[var(--text-primary)]"
                >
                  Urutan Tampil
                </label>
                <input
                  id="tutor-form-order"
                  name="order"
                  required
                  type="number"
                  min={1}
                  defaultValue={initialData?.order ?? 1}
                  className={`${inputClassName} tabular-nums`}
                />
              </div>
              <div>
                <label
                  htmlFor="tutor-form-duration"
                  className="block text-sm font-medium text-[var(--text-primary)]"
                >
                  Durasi (Menit)
                </label>
                <input
                  id="tutor-form-duration"
                  name="duration"
                  required
                  type="number"
                  min={1}
                  defaultValue={initialData?.duration ?? 15}
                  className={`${inputClassName} tabular-nums`}
                />
              </div>
              <div className="md:col-span-2">
                <label
                  htmlFor="tutor-form-module-file"
                  className="block text-sm font-medium text-[var(--text-primary)]"
                >
                  File Modul (PDF, maks. 10 MB)
                </label>
                <input
                  id="tutor-form-module-file"
                  name="moduleFile"
                  type="file"
                  accept="application/pdf,.pdf"
                  className="mt-1.5 block w-full text-sm text-[var(--text-secondary)] file:mr-4 file:rounded-lg file:border-0 file:bg-[var(--accent-subtle)] file:px-4 file:py-2 file:text-xs file:font-semibold file:text-[var(--accent)] hover:file:opacity-90"
                />
                <input
                  name="moduleUrl"
                  type="hidden"
                  defaultValue={initialData?.moduleUrl ?? ""}
                />
              </div>
            </div>
          )}
        </div>

        {error ? (
          <div
            role="alert"
            className="rounded-lg border border-[var(--danger)]/30 bg-[var(--danger-subtle)] p-3.5 text-xs font-medium text-[var(--danger)]"
          >
            {error}
          </div>
        ) : null}

        <Button type="submit" size="lg" className="w-full" disabled={saving}>
          {saving ? (
            <Loader2
              className="size-4 animate-spin"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          ) : (
            <Plus className="size-4" strokeWidth={1.75} aria-hidden="true" />
          )}
          {initialData
            ? "Simpan Perubahan"
            : mode === "course"
              ? "Simpan Course"
              : "Simpan Materi"}
        </Button>
      </form>
    </Card>
  );
}
