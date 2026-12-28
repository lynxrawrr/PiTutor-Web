import { z } from "zod";

export const createCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama kategori minimal 2 karakter.")
    .max(50, "Nama kategori maksimal 50 karakter."),
  description: z
    .string()
    .trim()
    .max(200, "Deskripsi kategori maksimal 200 karakter.")
    .optional()
    .or(z.literal("")),
});

export const updateCategorySchema = z.object({
  id: z.string().min(1, "ID kategori wajib diisi."),
  name: z
    .string()
    .trim()
    .min(2, "Nama kategori minimal 2 karakter.")
    .max(50, "Nama kategori maksimal 50 karakter."),
  description: z
    .string()
    .trim()
    .max(200, "Deskripsi kategori maksimal 200 karakter.")
    .optional()
    .or(z.literal("")),
  isActive: z.boolean(),
});

export const toggleCategoryStatusSchema = z.object({
  id: z.string().min(1, "ID kategori wajib diisi."),
  isActive: z.boolean(),
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
export type ToggleCategoryStatusInput = z.infer<
  typeof toggleCategoryStatusSchema
>;
