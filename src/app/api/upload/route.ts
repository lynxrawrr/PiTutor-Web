import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";

const ALLOWED_FILE_TYPES: Record<
  string,
  { canonicalExt: string; allowedExts: string[]; maxBytes: number }
> = {
  "image/png": {
    canonicalExt: ".png",
    allowedExts: [".png"],
    maxBytes: 5 * 1024 * 1024,
  },
  "image/jpeg": {
    canonicalExt: ".jpg",
    allowedExts: [".jpg", ".jpeg"],
    maxBytes: 5 * 1024 * 1024,
  },
  "image/webp": {
    canonicalExt: ".webp",
    allowedExts: [".webp"],
    maxBytes: 5 * 1024 * 1024,
  },
  "application/pdf": {
    canonicalExt: ".pdf",
    allowedExts: [".pdf"],
    maxBytes: 10 * 1024 * 1024,
  },
};

function createSafeFilename(canonicalExt: string) {
  return `${Date.now()}_${randomUUID()}${canonicalExt}`;
}

function getSupabaseStorageConfig() {
  const url = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const bucket = process.env.SUPABASE_STORAGE_BUCKET;

  if (!url || !serviceRoleKey || !bucket) {
    return null;
  }

  return { url, serviceRoleKey, bucket };
}

async function uploadToSupabaseStorage(
  filename: string,
  contentType: string,
  buffer: Buffer,
) {
  const config = getSupabaseStorageConfig();

  if (!config) {
    return null;
  }

  const supabase = createClient(config.url, config.serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
  const objectPath = `uploads/${filename}`;

  const { error } = await supabase.storage
    .from(config.bucket)
    .upload(objectPath, buffer, {
      contentType,
      upsert: false,
    });

  if (error) {
    throw new Error(error.message);
  }

  const { data } = supabase.storage
    .from(config.bucket)
    .getPublicUrl(objectPath);

  return data.publicUrl;
}

async function uploadToLocalPublic(filename: string, buffer: Buffer) {
  const uploadDir = path.resolve(process.cwd(), "public/uploads");
  const targetPath = path.resolve(uploadDir, filename);

  if (!targetPath.startsWith(`${uploadDir}${path.sep}`)) {
    throw new Error("Invalid upload path.");
  }

  await mkdir(uploadDir, { recursive: true });
  await writeFile(targetPath, buffer);

  return `/uploads/${filename}`;
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const fileRule = ALLOWED_FILE_TYPES[file.type];
    if (!fileRule) {
      return NextResponse.json(
        {
          error:
            "Tipe file tidak didukung. Gunakan PNG, JPEG, WEBP, atau PDF.",
        },
        { status: 400 },
      );
    }

    const originalExt = path.extname(file.name).toLowerCase();
    if (originalExt && !fileRule.allowedExts.includes(originalExt)) {
      return NextResponse.json(
        { error: "Ekstensi file tidak sesuai dengan tipe MIME." },
        { status: 400 },
      );
    }

    if (file.size <= 0) {
      return NextResponse.json(
        { error: "File tidak boleh kosong." },
        { status: 400 },
      );
    }

    if (file.size > fileRule.maxBytes) {
      const maxMb = Math.round(fileRule.maxBytes / (1024 * 1024));
      return NextResponse.json(
        { error: `Ukuran file melebihi batas maksimal ${maxMb} MB.` },
        { status: 413 },
      );
    }

    const filename = createSafeFilename(fileRule.canonicalExt);
    const buffer = Buffer.from(await file.arrayBuffer());
    const supabaseUrl = await uploadToSupabaseStorage(
      filename,
      file.type,
      buffer,
    );

    if (!supabaseUrl && process.env.NODE_ENV === "production") {
      return NextResponse.json(
        { error: "Supabase Storage environment variables are not configured." },
        { status: 500 },
      );
    }

    const url = supabaseUrl ?? (await uploadToLocalPublic(filename, buffer));

    return NextResponse.json({
      url,
      storage: supabaseUrl ? "supabase" : "local",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Upload failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
