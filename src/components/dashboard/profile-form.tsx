"use client";

import { Camera, Loader2, Plus, Save, X } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { type KeyboardEvent, useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  updateAccountAction,
  updateAvatarUrl,
  updateTutorProfile,
} from "@/lib/actions/user.actions";
import { formatZodError } from "@/lib/utils/error";

const MAX_EXPERTISE_TAGS = 8;
const MAX_EXPERTISE_TAG_LENGTH = 40;

type ProfileFormProps = {
  user: {
    name: string;
    email: string;
    avatarUrl?: string | null;
    role?: string;
    headline?: string;
    bio?: string;
    expertise?: string[];
    verified?: boolean;
  };
  suggestedCategories?: string[];
};

const inputClassName =
  "mt-1.5 h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-3.5 text-sm text-[var(--text-primary)] outline-none transition-colors placeholder:text-[var(--text-secondary)]/70 focus:border-[var(--accent)] focus:bg-[var(--surface)] focus:ring-2 focus:ring-[var(--accent)]/20";

export function ProfileForm({
  user,
  suggestedCategories = [],
}: ProfileFormProps) {
  const router = useRouter();
  const [isAccountPending, startAccountTransition] = useTransition();
  const [isTutorPending, startTutorTransition] = useTransition();
  const [isUploading, setIsUploading] = useState(false);

  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Tutor profile state
  const [headline, setHeadline] = useState(user.headline || "");
  const [bio, setBio] = useState(user.bio || "");
  const [expertise, setExpertise] = useState<string[]>(user.expertise ?? []);
  const [skillInput, setSkillInput] = useState("");
  const [skillHint, setSkillHint] = useState<string | null>(null);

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

  function addExpertiseTag(rawValue: string) {
    setSkillHint(null);
    const trimmed = rawValue.trim();
    if (!trimmed) return;

    if (trimmed.length > MAX_EXPERTISE_TAG_LENGTH) {
      setSkillHint(
        `Setiap tag keahlian maksimal ${MAX_EXPERTISE_TAG_LENGTH} karakter.`,
      );
      return;
    }

    if (expertise.length >= MAX_EXPERTISE_TAGS) {
      setSkillHint(`Maksimal ${MAX_EXPERTISE_TAGS} tag keahlian.`);
      return;
    }

    const exists = expertise.some(
      (item) => item.toLowerCase() === trimmed.toLowerCase(),
    );
    if (exists) {
      setSkillHint(`Keahlian "${trimmed}" sudah ditambahkan.`);
      return;
    }

    setExpertise((prev) => [...prev, trimmed]);
    setSkillInput("");
  }

  function removeExpertiseTag(target: string) {
    setSkillHint(null);
    setExpertise((prev) => prev.filter((item) => item !== target));
  }

  function handleSkillKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      addExpertiseTag(skillInput);
    }
  }

  async function handleAccountSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (password && password !== confirmPassword) {
      toast.error("Konfirmasi password tidak cocok.");
      return;
    }

    startAccountTransition(async () => {
      try {
        await updateAccountAction({
          name,
          email,
          password: password || undefined,
          headline: user.role === "TUTOR" ? headline : undefined,
          bio: user.role === "TUTOR" ? bio : undefined,
          expertise: user.role === "TUTOR" ? expertise : undefined,
        });
        toast.success("Informasi akun berhasil diperbarui.");
        setPassword("");
        setConfirmPassword("");
        router.refresh();
      } catch (error) {
        toast.error(formatZodError(error));
      }
    });
  }

  async function handleTutorProfileSubmit(e: React.FormEvent) {
    e.preventDefault();

    startTutorTransition(async () => {
      try {
        await updateTutorProfile({
          headline,
          bio,
          expertise,
        });
        toast.success("Profil tutor dan daftar keahlian berhasil disimpan.");
        router.refresh();
      } catch (error) {
        toast.error(formatZodError(error));
      }
    });
  }

  const remainingSuggestions = suggestedCategories.filter(
    (cat) => !expertise.some((item) => item.toLowerCase() === cat.toLowerCase()),
  );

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

      {user.role === "TUTOR" ? (
        <Card className="p-6">
          <form onSubmit={handleTutorProfileSubmit} className="space-y-5">
            <div>
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Profil Tutor
              </h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                {user.verified === false
                  ? "Lengkapi headline, bio, dan keahlian Anda agar Admin dapat meninjau dan memverifikasi akun tutor Anda."
                  : "Informasi ini tampil pada profil mentor dan hasil pencarian learner."}
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="profile-headline"
                  className="block text-sm font-medium text-[var(--text-primary)]"
                >
                  Headline Tutor
                </label>
                <input
                  id="profile-headline"
                  maxLength={120}
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  placeholder="Contoh: Asisten Lab Algoritma & Basis Data"
                  className={inputClassName}
                />
              </div>

              <div>
                <label
                  htmlFor="profile-bio"
                  className="block text-sm font-medium text-[var(--text-primary)]"
                >
                  Bio / Deskripsi
                </label>
                <textarea
                  id="profile-bio"
                  maxLength={1000}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Ceritakan pengalaman akademik dan mata kuliah yang Anda kuasai..."
                  className="mt-1.5 min-h-28 w-full rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-3.5 text-sm text-[var(--text-primary)] outline-none transition-colors placeholder:text-[var(--text-secondary)]/70 focus:border-[var(--accent)] focus:bg-[var(--surface)] focus:ring-2 focus:ring-[var(--accent)]/20"
                />
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="profile-expertise-input"
                    className="block text-sm font-medium text-[var(--text-primary)]"
                  >
                    Keahlian
                  </label>
                  <span className="text-xs font-medium text-[var(--text-secondary)] tabular-nums">
                    {expertise.length}/{MAX_EXPERTISE_TAGS} keahlian
                  </span>
                </div>

                <div className="mt-1.5 flex gap-2">
                  <input
                    id="profile-expertise-input"
                    type="text"
                    maxLength={MAX_EXPERTISE_TAG_LENGTH}
                    value={skillInput}
                    onChange={(e) => {
                      setSkillInput(e.target.value);
                      if (skillHint) setSkillHint(null);
                    }}
                    onKeyDown={handleSkillKeyDown}
                    disabled={expertise.length >= MAX_EXPERTISE_TAGS}
                    placeholder="Ketik topik lalu tekan Enter (mis. Struktur Data)"
                    className="h-11 min-w-0 flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-3.5 text-sm text-[var(--text-primary)] outline-none transition-colors placeholder:text-[var(--text-secondary)]/70 focus:border-[var(--accent)] focus:bg-[var(--surface)] focus:ring-2 focus:ring-[var(--accent)]/20 disabled:opacity-60"
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => addExpertiseTag(skillInput)}
                    disabled={
                      !skillInput.trim() ||
                      expertise.length >= MAX_EXPERTISE_TAGS
                    }
                    className="h-11 shrink-0"
                  >
                    <Plus
                      className="size-4"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    Tambah
                  </Button>
                </div>

                {skillHint ? (
                  <p
                    role="alert"
                    className="mt-1.5 text-xs font-medium text-[var(--danger)]"
                  >
                    {skillHint}
                  </p>
                ) : null}

                {expertise.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {expertise.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--accent)]/30 bg-[var(--accent-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--accent)]"
                      >
                        <span>{tag}</span>
                        <button
                          type="button"
                          aria-label={`Hapus keahlian ${tag}`}
                          onClick={() => removeExpertiseTag(tag)}
                          className="rounded p-0.5 text-[var(--accent)] transition-colors hover:bg-[var(--accent)]/15"
                        >
                          <X
                            className="size-3.5"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                        </button>
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-[var(--text-secondary)]">
                    Belum ada keahlian ditambahkan. Ketik manual atau pilih dari
                    saran di bawah.
                  </p>
                )}

                {remainingSuggestions.length > 0 &&
                expertise.length < MAX_EXPERTISE_TAGS ? (
                  <div className="mt-3">
                    <p className="text-xs font-medium text-[var(--text-secondary)]">
                      Saran cepat dari kategori aktif:
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {remainingSuggestions.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => addExpertiseTag(cat)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                        >
                          <Plus
                            className="size-3"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            </div>

            <div className="border-t border-[var(--border)] pt-5">
              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={isTutorPending}
              >
                {isTutorPending ? (
                  <Loader2
                    className="size-4 animate-spin"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                ) : (
                  <Save className="size-4" strokeWidth={1.75} aria-hidden="true" />
                )}
                Simpan Profil Tutor
              </Button>
            </div>
          </form>
        </Card>
      ) : null}

      <Card className="p-6">
        <form onSubmit={handleAccountSubmit} className="space-y-5">
          <div>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Informasi Akun
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Perbarui nama, email, atau ganti password login Anda.
            </p>
          </div>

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
            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={isAccountPending}
            >
              {isAccountPending ? (
                <Loader2
                  className="size-4 animate-spin"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              ) : (
                <Save className="size-4" strokeWidth={1.75} aria-hidden="true" />
              )}
              Simpan Perubahan Akun
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
