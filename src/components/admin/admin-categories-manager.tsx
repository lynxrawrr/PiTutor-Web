"use client";

import {
  AlertCircle,
  Loader2,
  Pencil,
  Plus,
  Power,
  Tags,
  Trash2,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useState, useTransition } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  createCategory,
  deleteCategory,
  toggleCategoryStatus,
  updateCategory,
} from "@/lib/actions/category.actions";
import type { CategoryListItem } from "@/lib/queries/category.queries";
import { formatZodError } from "@/lib/utils/error";

type AdminCategoriesManagerProps = {
  categories: CategoryListItem[];
};

const inputClassName =
  "mt-1.5 h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-3.5 text-sm text-[var(--text-primary)] outline-none transition-colors placeholder:text-[var(--text-secondary)]/70 focus:border-[var(--accent)] focus:bg-[var(--surface)] focus:ring-2 focus:ring-[var(--accent)]/20";

export function AdminCategoriesManager({
  categories,
}: AdminCategoriesManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [busyId, setBusyId] = useState<string | null>(null);

  // Add / Edit modal state
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<CategoryListItem | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);

  // Delete confirmation modal state
  const [deleting, setDeleting] = useState<CategoryListItem | null>(null);

  useEffect(() => {
    if (!formOpen && !deleting) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setFormOpen(false);
        setDeleting(null);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [formOpen, deleting]);

  function openCreateModal() {
    setEditing(null);
    setName("");
    setDescription("");
    setIsActive(true);
    setFormError(null);
    setFormOpen(true);
  }

  function openEditModal(category: CategoryListItem) {
    setEditing(category);
    setName(category.name);
    setDescription(category.description ?? "");
    setIsActive(category.isActive);
    setFormError(null);
    setFormOpen(true);
  }

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    startTransition(async () => {
      try {
        if (editing) {
          await updateCategory({
            id: editing.id,
            name,
            description,
            isActive,
          });
          toast.success("Kategori berhasil diperbarui.");
        } else {
          await createCategory({
            name,
            description,
          });
          toast.success("Kategori baru berhasil ditambahkan.");
        }
        setFormOpen(false);
        router.refresh();
      } catch (error) {
        const message = formatZodError(error);
        setFormError(message);
        toast.error(message);
      }
    });
  }

  function handleToggleStatus(category: CategoryListItem) {
    setBusyId(category.id);
    startTransition(async () => {
      try {
        await toggleCategoryStatus({
          id: category.id,
          isActive: !category.isActive,
        });
        toast.success(
          category.isActive
            ? `Kategori "${category.name}" dinonaktifkan.`
            : `Kategori "${category.name}" diaktifkan kembali.`,
        );
        router.refresh();
      } catch (error) {
        toast.error(formatZodError(error));
      } finally {
        setBusyId(null);
      }
    });
  }

  function handleConfirmDelete() {
    if (!deleting) return;
    const target = deleting;
    setBusyId(target.id);
    startTransition(async () => {
      try {
        await deleteCategory(target.id);
        toast.success(`Kategori "${target.name}" berhasil dihapus.`);
        setDeleting(null);
        router.refresh();
      } catch (error) {
        toast.error(formatZodError(error));
      } finally {
        setBusyId(null);
      }
    });
  }

  const activeCount = categories.filter((c) => c.isActive).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-[var(--text-secondary)] tabular-nums">
          Total {categories.length} kategori ({activeCount} aktif)
        </p>
        <Button type="button" onClick={openCreateModal}>
          <Plus className="size-4" strokeWidth={1.75} aria-hidden="true" />
          Tambah Kategori
        </Button>
      </div>

      <Card className="overflow-hidden">
        {categories.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
            <Tags
              className="size-8 text-[var(--text-secondary)]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <p className="mt-3 text-base font-semibold text-[var(--text-primary)]">
              Belum ada kategori
            </p>
            <p className="mt-1 max-w-md text-sm text-[var(--text-secondary)]">
              Tambahkan kategori mata kuliah pertama agar tutor dapat memilih
              kategori saat membuat course.
            </p>
            <Button
              type="button"
              size="sm"
              className="mt-5"
              onClick={openCreateModal}
            >
              <Plus className="size-4" strokeWidth={1.75} aria-hidden="true" />
              Tambah Kategori
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--surface-subtle)] text-xs font-semibold text-[var(--text-secondary)]">
                  <th className="px-4 py-3">Kategori</th>
                  <th className="px-4 py-3">Slug</th>
                  <th className="px-4 py-3">Penggunaan</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {categories.map((category) => {
                  const totalUsage = category.courseCount + category.quizCount;
                  const isRowBusy = isPending && busyId === category.id;

                  return (
                    <tr
                      key={category.id}
                      className="transition-colors hover:bg-[var(--surface-subtle)]/60"
                    >
                      <td className="px-4 py-3.5 align-top">
                        <p className="font-semibold text-[var(--text-primary)]">
                          {category.name}
                        </p>
                        {category.description ? (
                          <p className="mt-0.5 line-clamp-2 max-w-sm text-xs leading-relaxed text-[var(--text-secondary)]">
                            {category.description}
                          </p>
                        ) : (
                          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                            Tidak ada deskripsi
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 align-top text-xs text-[var(--text-secondary)]">
                        {category.slug}
                      </td>
                      <td className="px-4 py-3.5 align-top text-xs text-[var(--text-secondary)] tabular-nums">
                        <div className="space-y-0.5">
                          <p>
                            <span className="font-semibold text-[var(--text-primary)]">
                              {category.courseCount}
                            </span>{" "}
                            course
                          </p>
                          <p>
                            <span className="font-semibold text-[var(--text-primary)]">
                              {category.quizCount}
                            </span>{" "}
                            kuis
                          </p>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        {category.isActive ? (
                          <Badge variant="green">Aktif</Badge>
                        ) : (
                          <Badge variant="slate">Nonaktif</Badge>
                        )}
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            disabled={isRowBusy}
                            onClick={() => openEditModal(category)}
                          >
                            <Pencil
                              className="size-3.5"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                            Edit
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={isRowBusy}
                            onClick={() => handleToggleStatus(category)}
                            title={
                              category.isActive
                                ? "Nonaktifkan kategori"
                                : "Aktifkan kategori"
                            }
                          >
                            {isRowBusy ? (
                              <Loader2
                                className="size-3.5 animate-spin"
                                strokeWidth={1.75}
                                aria-hidden="true"
                              />
                            ) : (
                              <Power
                                className="size-3.5"
                                strokeWidth={1.75}
                                aria-hidden="true"
                              />
                            )}
                            {category.isActive ? "Nonaktifkan" : "Aktifkan"}
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            disabled={isRowBusy || totalUsage > 0}
                            aria-label={`Hapus kategori ${category.name}`}
                            title={
                              totalUsage > 0
                                ? `Tidak bisa dihapus: dipakai ${category.courseCount} course dan ${category.quizCount} kuis. Nonaktifkan saja.`
                                : `Hapus kategori ${category.name}`
                            }
                            onClick={() => setDeleting(category)}
                            className="size-9 text-[var(--danger)] hover:bg-[var(--danger-subtle)] disabled:text-[var(--text-secondary)]/50"
                          >
                            <Trash2
                              className="size-4"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Add / Edit Category Modal */}
      {formOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="category-modal-title"
        >
          <button
            type="button"
            className="absolute inset-0 bg-black/50"
            aria-label="Tutup dialog kategori"
            onClick={() => setFormOpen(false)}
          />
          <div className="relative z-10 w-full max-w-md rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-md">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="category-modal-title"
                  className="text-lg font-semibold text-[var(--text-primary)]"
                >
                  {editing ? "Edit Kategori" : "Tambah Kategori Baru"}
                </h2>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  {editing
                    ? "Mengubah nama kategori akan otomatis memperbarui course yang terkait."
                    : "Kategori baru langsung tersedia untuk course dan bank soal kuis."}
                </p>
              </div>
              <button
                type="button"
                aria-label="Tutup dialog"
                onClick={() => setFormOpen(false)}
                className="rounded-lg p-1.5 text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)]"
              >
                <X className="size-4" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="category-name"
                  className="block text-sm font-medium text-[var(--text-primary)]"
                >
                  Nama Kategori
                </label>
                <input
                  id="category-name"
                  required
                  minLength={2}
                  maxLength={50}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Keamanan Siber"
                  className={inputClassName}
                />
              </div>

              <div>
                <label
                  htmlFor="category-description"
                  className="block text-sm font-medium text-[var(--text-primary)]"
                >
                  Deskripsi Singkat (Opsional)
                </label>
                <textarea
                  id="category-description"
                  maxLength={200}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ringkasan topik mata kuliah dalam kategori ini..."
                  className="mt-1.5 min-h-24 w-full rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-3.5 text-sm text-[var(--text-primary)] outline-none transition-colors placeholder:text-[var(--text-secondary)]/70 focus:border-[var(--accent)] focus:bg-[var(--surface)] focus:ring-2 focus:ring-[var(--accent)]/20"
                />
              </div>

              {editing ? (
                <label
                  htmlFor="category-active"
                  className="flex items-center gap-2.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
                >
                  <input
                    id="category-active"
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="size-4 accent-[var(--accent)]"
                  />
                  <span>Kategori aktif (ditampilkan di katalog &amp; form tutor)</span>
                </label>
              ) : null}

              {formError ? (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-[var(--danger)]/30 bg-[var(--danger-subtle)] p-3 text-xs font-medium text-[var(--danger)]"
                >
                  <AlertCircle
                    className="mt-0.5 size-4 shrink-0"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>{formError}</span>
                </div>
              ) : null}

              <div className="flex items-center justify-end gap-2 border-t border-[var(--border)] pt-4">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setFormOpen(false)}
                  disabled={isPending}
                >
                  Batal
                </Button>
                <Button type="submit" disabled={isPending}>
                  {isPending ? (
                    <Loader2
                      className="size-4 animate-spin"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  ) : null}
                  {editing ? "Simpan Perubahan" : "Tambah Kategori"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {/* Delete Confirmation Modal */}
      {deleting ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-category-title"
        >
          <button
            type="button"
            className="absolute inset-0 bg-black/50"
            aria-label="Tutup konfirmasi hapus"
            onClick={() => setDeleting(null)}
          />
          <div className="relative z-10 w-full max-w-md rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-md">
            <h2
              id="delete-category-title"
              className="text-lg font-semibold text-[var(--text-primary)]"
            >
              Hapus kategori &ldquo;{deleting.name}&rdquo;?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              Tindakan ini akan menghapus kategori secara permanen dari daftar
              course dan kuis.
            </p>
            <div className="mt-6 flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setDeleting(null)}
                disabled={isPending}
              >
                Batal
              </Button>
              <Button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isPending}
                className="bg-[var(--danger)] text-white hover:opacity-90 dark:text-[#111315]"
              >
                {isPending ? (
                  <Loader2
                    className="size-4 animate-spin"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                ) : null}
                Ya, Hapus
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
