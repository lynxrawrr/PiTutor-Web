import { Tags } from "lucide-react";

import { AdminCategoriesManager } from "@/components/admin/admin-categories-manager";
import { requireRole } from "@/lib/auth";
import { getAllCategories } from "@/lib/queries/category.queries";

export default async function AdminCategoriesPage() {
  await requireRole(["ADMIN"]);
  const categories = await getAllCategories();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-3 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          <Tags
            className="size-7 text-[var(--accent)]"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          Kategori Course &amp; Kuis
        </h1>
        <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
          Kelola daftar kategori terpusat yang digunakan tutor saat membuat
          course dan admin saat menyusun bank soal kuis.
        </p>
      </div>

      <AdminCategoriesManager categories={categories} />
    </div>
  );
}
