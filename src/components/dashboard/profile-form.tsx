"use client";

import { Camera, Loader2, Save } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { updateAccountAction, updateAvatarUrl } from "@/lib/actions/user.actions";
import { formatZodError } from "@/lib/utils/error";

type ProfileFormProps = {
  user: {
    name: string;
    email: string;
    avatarUrl?: string | null;
    role?: string;
    headline?: string;
    bio?: string;
  };
};

const inputClassName =
  "mt-1.5 h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-3.5 text-sm text-[var(--text-primary)] outline-none transition-colors placeholder:text-[var(--text-secondary)]/70 focus:border-[var(--accent)] focus:bg-[var(--surface)] focus:ring-2 focus:ring-[var(--accent)]/20";

export function ProfileForm({ user }: ProfileFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isUploading, setIsUploading] = useState(false);

  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [headline, setHeadline] = useState(user.headline || "");
  const [bio, setBio] = useState(user.bio || "");

  async function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      if (!res.ok) throw new Error("Gagal mengupload foto.");

      const { url } = await res.json();
      await updateAvatarUrl(url);
      toast.success("Foto profil diperbarui.");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal upload.");
    } finally {
      setIsUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (password && password !== confirmPassword) {
      toast.error("Konfirmasi password tidak cocok.");
      return;
    }

    startTransition(async () => {
      try {
        await updateAccountAction({
          name,
          email,
          password: password || undefined,
          headline: user.role === "TUTOR" ? headline : undefined,
          bio: user.role === "TUTOR" ? bio : undefined,
        });
        toast.success("Profil berhasil diperbarui.");
        setPassword("");
        setConfirmPassword("");
        router.refresh();
      } catch (error) {
        toast.error(formatZodError(error));
      }
    });
  }

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="flex flex-col items-center gap-5 sm:flex-row">
          <div className="relative">
            <div className="relative size-24 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--accent-subtle)]">
              {user.avatarUrl ? (
                <Image
                  src={user.avatarUrl}
                  alt={user.name}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="flex size-full items-center justify-center text-2xl font-bold text-[var(--accent)]">
                  {user.name.charAt(0).toUpperCase()}
                </div>
              )}
              {isUploading && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                  <Loader2
                    className="size-6 animate-spin text-white"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </div>
              )}
            </div>
            <label
              htmlFor="profile-avatar-upload"
              aria-label="Ubah foto profil"
              className="absolute -bottom-2 -right-2 flex size-9 cursor-pointer items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--accent)] text-[var(--accent-foreground)] transition-colors hover:bg-[var(--accent-hover)]"
            >
              <Camera className="size-4" strokeWidth={1.75} aria-hidden="true" />
              <input
                id="profile-avatar-upload"
                type="file"
                className="sr-only"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleAvatarUpload}
                disabled={isUploading}
              />
            </label>
          </div>
          <div className="text-center sm:text-left">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Foto Profil
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Format PNG, JPEG, atau WEBP (maksimal 5 MB).
            </p>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="profile-name"
                className="block text-sm font-medium text-[var(--text-primary)]"
              >
                Nama Lengkap
              </label>
              <input
                id="profile-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClassName}
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="profile-email"
                className="block text-sm font-medium text-[var(--text-primary)]"
              >
                Alamat Email
              </label>
              <input
                id="profile-email"
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClassName}
              />
            </div>

            {user.role === "TUTOR" && (
              <>
                <div className="sm:col-span-2">
                  <label
                    htmlFor="profile-headline"
                    className="block text-sm font-medium text-[var(--text-primary)]"
                  >
                    Headline Tutor
                  </label>
                  <input
                    id="profile-headline"
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    placeholder="Contoh: Tutor Algoritma & Basis Data"
                    className={inputClassName}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="profile-bio"
                    className="block text-sm font-medium text-[var(--text-primary)]"
                  >
                    Bio / Deskripsi
                  </label>
                  <textarea
                    id="profile-bio"
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Ceritakan pengalaman akademik dan bidang keahlian Anda..."
                    className="mt-1.5 min-h-28 w-full rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-3.5 text-sm text-[var(--text-primary)] outline-none transition-colors placeholder:text-[var(--text-secondary)]/70 focus:border-[var(--accent)] focus:bg-[var(--surface)] focus:ring-2 focus:ring-[var(--accent)]/20"
                  />
                </div>
              </>
            )}

            <div>
              <label
                htmlFor="profile-password"
                className="block text-sm font-medium text-[var(--text-primary)]"
              >
                Password Baru
              </label>
              <input
                id="profile-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputClassName}
                placeholder="Minimal 6 karakter"
              />
            </div>

            <div>
              <label
                htmlFor="profile-confirm-password"
                className="block text-sm font-medium text-[var(--text-primary)]"
              >
                Konfirmasi Password
              </label>
              <input
                id="profile-confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={inputClassName}
                placeholder="Ulangi password baru"
              />
            </div>
          </div>

          <div className="border-t border-[var(--border)] pt-5">
            <Button type="submit" size="lg" className="w-full" disabled={isPending}>
              {isPending ? (
                <Loader2
                  className="size-4 animate-spin"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              ) : (
                <Save className="size-4" strokeWidth={1.75} aria-hidden="true" />
              )}
              Simpan Perubahan
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
