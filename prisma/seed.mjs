import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { hash } from "bcryptjs";
import pg from "pg";

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({
  adapter: new PrismaPg(pool),
});

function futureDate(daysAhead, hour, minute = 0) {
  const date = new Date();
  date.setDate(date.getDate() + daysAhead);
  date.setHours(hour, minute, 0, 0);
  return date;
}

async function main() {
  console.log("Running idempotent Pitutor seed...");
  const passwordHash = await hash("password123", 12);

  // 0. Default Active Course Categories (synced with QuizCategory)
  const defaultCategories = [
    {
      name: "Pemrograman",
      slug: "pemrograman",
      description: "Algoritma, struktur data, pemrograman web, dan rekayasa perangkat lunak.",
    },
    {
      name: "Basis Data",
      slug: "basis-data",
      description: "Perancangan ERD, normalisasi, dan query SQL relasional.",
    },
    {
      name: "Data & AI",
      slug: "data-ai",
      description: "Analisis data, statistika terapan, dan dasar machine learning.",
    },
    {
      name: "Jaringan",
      slug: "jaringan",
      description: "Jaringan komputer, TCP/IP, subnetting CIDR, dan protokol web.",
    },
    {
      name: "Matematika",
      slug: "matematika",
      description: "Kalkulus, aljabar linear, dan matematika diskrit untuk perkuliahan.",
    },
  ];

  for (const cat of defaultCategories) {
    await prisma.courseCategory.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        isActive: true,
      },
      create: {
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        isActive: true,
      },
    });

    await prisma.quizCategory.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
      },
      create: {
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
      },
    });
  }

  // 1. Admin account
  await prisma.user.upsert({
    where: { email: "admin@pitutor.edu" },
    update: {
      name: "Admin Pitutor",
      role: "ADMIN",
      roleSelected: true,
    },
    create: {
      id: "admin-pitutor",
      email: "admin@pitutor.edu",
      passwordHash,
      name: "Admin Pitutor",
      role: "ADMIN",
      roleSelected: true,
      institution: "Admin Platform",
      major: "Operations",
      avatarUrl:
        "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=160&q=80",
    },
  });

  // 2. Verified Tutor accounts + schedules
  const tutorsData = [
    {
      userId: "seed-tutor-raka",
      profileId: "seed-tutor-profile-raka",
      email: "raka.tutor@pitutor.edu",
      name: "Raka Pratama",
      institution: "Institut Teknologi Bandung",
      major: "Teknik Informatika",
      avatarUrl:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=240&q=80",
      headline: "Asisten Lab Algoritma & Struktur Data",
      bio: "Membantu mahasiswa semester 2-4 memahami Struktur Data, kompleksitas algoritma, dan persiapan praktikum C++/TypeScript.",
      expertise: ["Struktur Data", "Algoritma", "Pemrograman Web"],
      hourlyRate: 0,
      schedules: [
        { id: "seed-sched-raka-1", daysAhead: 1, startHour: 19, endHour: 20 },
        { id: "seed-sched-raka-2", daysAhead: 2, startHour: 16, endHour: 17 },
        { id: "seed-sched-raka-3", daysAhead: 3, startHour: 19, endHour: 20 },
      ],
    },
    {
      userId: "seed-tutor-nadia",
      profileId: "seed-tutor-profile-nadia",
      email: "nadia.tutor@pitutor.edu",
      name: "Nadia Kusuma",
      institution: "Universitas Indonesia",
      major: "Sistem Informasi",
      avatarUrl:
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=240&q=80",
      headline: "Tutor Basis Data & SQL PostgreSQL",
      bio: "Fokus pada perancangan ERD, normalisasi 1NF-BCNF, optimasi query SQL, dan proyek web full-stack berbasis PostgreSQL.",
      expertise: ["Basis Data", "PostgreSQL", "Normalisasi ERD"],
      hourlyRate: 0,
      schedules: [
        { id: "seed-sched-nadia-1", daysAhead: 1, startHour: 15, endHour: 16 },
        { id: "seed-sched-nadia-2", daysAhead: 2, startHour: 19, endHour: 20 },
      ],
    },
    {
      userId: "seed-tutor-bima",
      profileId: "seed-tutor-profile-bima",
      email: "bima.tutor@pitutor.edu",
      name: "Bima Santoso",
      institution: "Universitas Gadjah Mada",
      major: "Ilmu Komputer",
      avatarUrl:
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=240&q=80",
      headline: "Tutor Pemrograman Web & Jaringan Komputer",
      bio: "Aktif membimbing praktikum Next.js, REST API, serta dasar subnetting IP dan arsitektur jaringan TCP/IP.",
      expertise: ["Pemrograman Web", "Jaringan Komputer", "Next.js"],
      hourlyRate: 0,
      schedules: [
        { id: "seed-sched-bima-1", daysAhead: 1, startHour: 20, endHour: 21 },
        { id: "seed-sched-bima-2", daysAhead: 4, startHour: 18, endHour: 19 },
      ],
    },
    {
      userId: "seed-tutor-clara",
      profileId: "seed-tutor-profile-clara",
      email: "clara.tutor@pitutor.edu",
      name: "Clara Wijaya",
      institution: "Institut Teknologi Sepuluh Nopember",
      major: "Matematika",
      avatarUrl:
        "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=240&q=80",
      headline: "Tutor Kalkulus, Aljabar Linear & Data",
      bio: "Membahas langkah demi langkah soal Kalkulus 1-2, matriks, probabilitas, dan pengantar analisis data dengan Python.",
      expertise: ["Kalkulus", "Statistika", "Data & AI"],
      hourlyRate: 0,
      schedules: [
        { id: "seed-sched-clara-1", daysAhead: 2, startHour: 14, endHour: 15 },
        { id: "seed-sched-clara-2", daysAhead: 3, startHour: 16, endHour: 17 },
      ],
    },
  ];

  for (const t of tutorsData) {
    await prisma.user.upsert({
      where: { email: t.email },
      update: {
        name: t.name,
        institution: t.institution,
        major: t.major,
        avatarUrl: t.avatarUrl,
        role: "TUTOR",
        roleSelected: true,
      },
      create: {
        id: t.userId,
        email: t.email,
        passwordHash,
        name: t.name,
        role: "TUTOR",
        roleSelected: true,
        institution: t.institution,
        major: t.major,
        avatarUrl: t.avatarUrl,
      },
    });

    await prisma.tutorProfile.upsert({
      where: { userId: t.userId },
      update: {
        headline: t.headline,
        bio: t.bio,
        expertise: t.expertise,
        verified: true,
      },
      create: {
        id: t.profileId,
        userId: t.userId,
        headline: t.headline,
        bio: t.bio,
        expertise: t.expertise,
        hourlyRate: t.hourlyRate,
        verified: true,
      },
    });

    for (const sched of t.schedules) {
      await prisma.mentorSchedule.upsert({
        where: { id: sched.id },
        update: {},
        create: {
          id: sched.id,
          tutorId: t.profileId,
          startsAt: futureDate(sched.daysAhead, sched.startHour),
          endsAt: futureDate(sched.daysAhead, sched.endHour),
          isBooked: false,
        },
      });
    }
  }

  // 3. Published Courses (6 courses, 3-4 lessons each)
  const coursesData = [
    {
      id: "seed-course-struktur-data",
      slug: "struktur-data-dan-algoritma-praktis",
      tutorId: "seed-tutor-profile-raka",
      title: "Struktur Data & Algoritma Praktis",
      description:
        "Pelajari array, linked list, stack, queue, binary tree, hingga analisis Big-O dengan studi kasus praktikum kampus.",
      category: "Pemrograman",
      level: "INTERMEDIATE",
      lessons: [
        {
          id: "seed-lesson-sd-1",
          order: 1,
          title: "Analisis Kompleksitas Waktu & Big-O",
          description:
            "Memahami notasi Big-O, best/worst case, dan cara membandingkan efisiensi algoritma.",
          videoUrl: "https://www.youtube.com/watch?v=Mo4vesaut8g",
          embedUrl: "https://www.youtube.com/embed/Mo4vesaut8g",
          duration: 18,
        },
        {
          id: "seed-lesson-sd-2",
          order: 2,
          title: "Linked List, Stack, dan Queue",
          description:
            "Implementasi pointer dasar dan penerapan stack/queue untuk evaluasi ekspresi dan antrean.",
          videoUrl: "https://www.youtube.com/watch?v=RBSGKlAvoiM",
          embedUrl: "https://www.youtube.com/embed/RBSGKlAvoiM",
          duration: 24,
        },
        {
          id: "seed-lesson-sd-3",
          order: 3,
          title: "Binary Tree & Traversal (Inorder, Preorder, Postorder)",
          description:
            "Pola rekursif pada binary search tree dan latihan soal UTS yang sering keluar.",
          videoUrl: "https://www.youtube.com/watch?v=fAAZixBzIAI",
          embedUrl: "https://www.youtube.com/embed/fAAZixBzIAI",
          duration: 22,
        },
      ],
    },
    {
      id: "seed-course-basis-data",
      slug: "basis-data-relasional-dan-sql-postgresql",
      tutorId: "seed-tutor-profile-nadia",
      title: "Basis Data Relasional & SQL PostgreSQL",
      description:
        "Mulai dari pemodelan ERD, normalisasi 1NF sampai BCNF, hingga penulisan JOIN, CTE, dan indexing di PostgreSQL.",
      category: "Basis Data",
      level: "BEGINNER",
      lessons: [
        {
          id: "seed-lesson-bd-1",
          order: 1,
          title: "Pemodelan ERD & Kardinalitas Relasi",
          description:
            "Menentukan entitas, atribut kunci, dan relasi one-to-many maupun many-to-many.",
          videoUrl: "https://www.youtube.com/watch?v=HXV3zeQKqGY",
          embedUrl: "https://www.youtube.com/embed/HXV3zeQKqGY",
          duration: 20,
        },
        {
          id: "seed-lesson-bd-2",
          order: 2,
          title: "Normalisasi Tabel 1NF, 2NF, dan 3NF",
          description:
            "Menghilangkan anomali insert/update/delete melalui studi kasus sistem akademik.",
          videoUrl: "https://www.youtube.com/watch?v=GFQaEYEc8_8",
          embedUrl: "https://www.youtube.com/embed/GFQaEYEc8_8",
          duration: 19,
        },
        {
          id: "seed-lesson-bd-3",
          order: 3,
          title: "Query JOIN, GROUP BY, dan Indexing",
          description:
            "Menulis query agregasi yang bersih serta membaca EXPLAIN ANALYZE dasar.",
          videoUrl: "https://www.youtube.com/watch?v=qw--VYLpxG4",
          embedUrl: "https://www.youtube.com/embed/qw--VYLpxG4",
          duration: 26,
        },
      ],
    },
    {
      id: "seed-course-web-nextjs",
      slug: "pemrograman-web-modern-nextjs-typescript",
      tutorId: "seed-tutor-profile-bima",
      title: "Pemrograman Web Modern dengan Next.js & TypeScript",
      description:
        "Bangun aplikasi web full-stack dari nol menggunakan App Router, Server Actions, validasi Zod, dan integrasi database.",
      category: "Pemrograman",
      level: "INTERMEDIATE",
      lessons: [
        {
          id: "seed-lesson-web-1",
          order: 1,
          title: "Arsitektur App Router & Server Components",
          description:
            "Membedakan Server Component vs Client Component dan pola fetching data modern.",
          videoUrl: "https://www.youtube.com/watch?v=wm5gMKuwSYk",
          embedUrl: "https://www.youtube.com/embed/wm5gMKuwSYk",
          duration: 25,
        },
        {
          id: "seed-lesson-web-2",
          order: 2,
          title: "Form Handling dengan Server Actions & Zod",
          description:
            "Validasi input aman di sisi server dan penanganan error yang informatif.",
          videoUrl: "https://www.youtube.com/watch?v=ZVnjOPwW4ZA",
          embedUrl: "https://www.youtube.com/embed/ZVnjOPwW4ZA",
          duration: 21,
        },
        {
          id: "seed-lesson-web-3",
          order: 3,
          title: "Autentikasi & Role-Based Access Control",
          description:
            "Melindungi route dashboard berdasarkan peran pengguna secara konsisten.",
          videoUrl: "https://www.youtube.com/watch?v=1MTyCvS05V4",
          embedUrl: "https://www.youtube.com/embed/1MTyCvS05V4",
          duration: 23,
        },
      ],
    },
    {
      id: "seed-course-kalkulus",
      slug: "kalkulus-1-limit-turunan-dan-integral",
      tutorId: "seed-tutor-profile-clara",
      title: "Kalkulus 1: Limit, Turunan, dan Integral",
      description:
        "Rangkuman konsep inti Kalkulus 1 disertai pembahasan soal bertahap untuk persiapan kuis dan UTS teknik/sains.",
      category: "Matematika",
      level: "BEGINNER",
      lessons: [
        {
          id: "seed-lesson-kal-1",
          order: 1,
          title: "Konsep Limit & Kekontinuan Fungsi",
          description:
            "Menghitung limit aljabar, limit tak hingga, dan syarat fungsi kontinu.",
          videoUrl: "https://www.youtube.com/watch?v=WUvTyaaNkzM",
          embedUrl: "https://www.youtube.com/embed/WUvTyaaNkzM",
          duration: 17,
        },
        {
          id: "seed-lesson-kal-2",
          order: 2,
          title: "Aturan Turunan & Aturan Rantai",
          description:
            "Penerapan turunan untuk garis singgung, laju perubahan, dan nilai ekstrem.",
          videoUrl: "https://www.youtube.com/watch?v=9vKqVkMQHKk",
          embedUrl: "https://www.youtube.com/embed/9vKqVkMQHKk",
          duration: 20,
        },
        {
          id: "seed-lesson-kal-3",
          order: 3,
          title: "Integral Tentu & Teorema Dasar Kalkulus",
          description:
            "Menghitung luas daerah di bawah kurva dengan teknik substitusi sederhana.",
          videoUrl: "https://www.youtube.com/watch?v=rfG8ce4nNh0",
          embedUrl: "https://www.youtube.com/embed/rfG8ce4nNh0",
          duration: 22,
        },
      ],
    },
    {
      id: "seed-course-jaringan",
      slug: "jaringan-komputer-tcp-ip-dan-subnetting",
      tutorId: "seed-tutor-profile-bima",
      title: "Jaringan Komputer: TCP/IP, HTTP & Subnetting",
      description:
        "Pahami model OSI/TCP-IP, perhitungan subnet IPv4/CIDR, DNS, dan cara kerja protokol HTTP di aplikasi modern.",
      category: "Jaringan",
      level: "INTERMEDIATE",
      lessons: [
        {
          id: "seed-lesson-jar-1",
          order: 1,
          title: "Layer OSI vs TCP/IP & Enkapsulasi Paket",
          description:
            "Alur pengiriman data dari layer aplikasi sampai frame ethernet.",
          videoUrl: "https://www.youtube.com/watch?v=qiQR5rTSshw",
          embedUrl: "https://www.youtube.com/embed/qiQR5rTSshw",
          duration: 19,
        },
        {
          id: "seed-lesson-jar-2",
          order: 2,
          title: "Subnetting IPv4 & Notasi CIDR Cepat",
          description:
            "Cara menghitung network address, broadcast, dan rentang host tanpa salah.",
          videoUrl: "https://www.youtube.com/watch?v=s_Ntt6eTn94",
          embedUrl: "https://www.youtube.com/embed/s_Ntt6eTn94",
          duration: 24,
        },
        {
          id: "seed-lesson-jar-3",
          order: 3,
          title: "DNS, TCP 3-Way Handshake, dan HTTPS",
          description:
            "Membedah proses koneksi browser ke server hingga pertukaran sertifikat TLS.",
          videoUrl: "https://www.youtube.com/watch?v=3QhU9jd03a0",
          embedUrl: "https://www.youtube.com/embed/3QhU9jd03a0",
          duration: 20,
        },
      ],
    },
    {
      id: "seed-course-data-ai",
      slug: "pengantar-data-science-dan-machine-learning",
      tutorId: "seed-tutor-profile-clara",
      title: "Pengantar Data Science & Machine Learning",
      description:
        "Eksplorasi data dengan Python, regresi linear, klasifikasi dasar, dan evaluasi metrik model untuk proyek akhir.",
      category: "Data & AI",
      level: "ADVANCED",
      lessons: [
        {
          id: "seed-lesson-ai-1",
          order: 1,
          title: "Exploratory Data Analysis & Pembersihan Data",
          description:
            "Menangani missing values, outlier, dan membaca distribusi fitur dataset.",
          videoUrl: "https://www.youtube.com/watch?v=ua-CiDNNj30",
          embedUrl: "https://www.youtube.com/embed/ua-CiDNNj30",
          duration: 23,
        },
        {
          id: "seed-lesson-ai-2",
          order: 2,
          title: "Regresi Linear & Evaluasi MSE/R2",
          description:
            "Intuisi gradient descent dan cara mengukur performa prediksi numerik.",
          videoUrl: "https://www.youtube.com/watch?v=7ArmBVF2dCs",
          embedUrl: "https://www.youtube.com/embed/7ArmBVF2dCs",
          duration: 21,
        },
        {
          id: "seed-lesson-ai-3",
          order: 3,
          title: "Klasifikasi & Confusion Matrix",
          description:
            "Memahami precision, recall, F1-score, dan pencegahan overfitting.",
          videoUrl: "https://www.youtube.com/watch?v=Kdsp6soqA7o",
          embedUrl: "https://www.youtube.com/embed/Kdsp6soqA7o",
          duration: 19,
        },
      ],
    },
  ];

  for (const c of coursesData) {
    await prisma.course.upsert({
      where: { slug: c.slug },
      update: {
        title: c.title,
        description: c.description,
        category: c.category,
        level: c.level,
        status: "PUBLISHED",
      },
      create: {
        id: c.id,
        tutorId: c.tutorId,
        title: c.title,
        slug: c.slug,
        description: c.description,
        category: c.category,
        level: c.level,
        status: "PUBLISHED",
        thumbnailUrl: null,
      },
    });

    for (const lesson of c.lessons) {
      await prisma.lesson.upsert({
        where: { id: lesson.id },
        update: {
          title: lesson.title,
          description: lesson.description,
          videoUrl: lesson.videoUrl,
          embedUrl: lesson.embedUrl,
          duration: lesson.duration,
          order: lesson.order,
        },
        create: {
          id: lesson.id,
          courseId: c.id,
          title: lesson.title,
          description: lesson.description,
          videoUrl: lesson.videoUrl,
          embedUrl: lesson.embedUrl,
          videoProvider: "YOUTUBE",
          order: lesson.order,
          duration: lesson.duration,
        },
      });
    }
  }

  // 4. Campus Quiz Categories & Quizzes
  const quizzesData = [
    {
      categoryId: "seed-qcat-struktur-data",
      categorySlug: "struktur-data",
      categoryName: "Struktur Data",
      categoryDesc: "Latihan soal algoritma, kompleksitas Big-O, dan struktur data.",
      quizId: "seed-quiz-big-o",
      title: "Latihan UTS: Kompleksitas & Struktur Data Dasar",
      description: "Uji pemahaman Big-O, Stack, Queue, dan Binary Tree.",
      timeLimit: 15,
      questions: [
        {
          id: "seed-q-sd-1",
          order: 1,
          prompt:
            "Berapakah kompleksitas waktu pencarian pada Binary Search Tree yang seimbang (balanced)?",
          explanation:
            "Pada BST seimbang, setiap perbandingan memotong ruang pencarian menjadi setengah, sehingga kompleksitasnya O(log n).",
          options: [
            { id: "seed-opt-sd-1a", text: "O(1)", isCorrect: false, order: 1 },
            { id: "seed-opt-sd-1b", text: "O(log n)", isCorrect: true, order: 2 },
            { id: "seed-opt-sd-1c", text: "O(n)", isCorrect: false, order: 3 },
            { id: "seed-opt-sd-1d", text: "O(n log n)", isCorrect: false, order: 4 },
          ],
        },
        {
          id: "seed-q-sd-2",
          order: 2,
          prompt: "Prinsip kerja struktur data Stack adalah?",
          explanation:
            "Stack memakai prinsip LIFO (Last In, First Out): elemen terakhir yang masuk keluar pertama.",
          options: [
            { id: "seed-opt-sd-2a", text: "FIFO (First In, First Out)", isCorrect: false, order: 1 },
            { id: "seed-opt-sd-2b", text: "LIFO (Last In, First Out)", isCorrect: true, order: 2 },
            { id: "seed-opt-sd-2c", text: "Priority Based", isCorrect: false, order: 3 },
            { id: "seed-opt-sd-2d", text: "Random Access Only", isCorrect: false, order: 4 },
          ],
        },
        {
          id: "seed-q-sd-3",
          order: 3,
          prompt:
            "Traversal mana yang menghasilkan urutan terurut menaik pada Binary Search Tree?",
          explanation:
            "Inorder traversal (kiri -> akar -> kanan) mengunjungi node BST dari nilai terkecil hingga terbesar.",
          options: [
            { id: "seed-opt-sd-3a", text: "Preorder", isCorrect: false, order: 1 },
            { id: "seed-opt-sd-3b", text: "Inorder", isCorrect: true, order: 2 },
            { id: "seed-opt-sd-3c", text: "Postorder", isCorrect: false, order: 3 },
            { id: "seed-opt-sd-3d", text: "Level-order", isCorrect: false, order: 4 },
          ],
        },
      ],
    },
    {
      categoryId: "seed-qcat-basis-data",
      categorySlug: "basis-data",
      categoryName: "Basis Data",
      categoryDesc: "Soal normalisasi ERD dan query SQL PostgreSQL.",
      quizId: "seed-quiz-sql-erd",
      title: "Kuis Normalisasi & Query SQL Dasar",
      description: "Evaluasi konsep Primary Key, JOIN, dan 3NF.",
      timeLimit: 10,
      questions: [
        {
          id: "seed-q-bd-1",
          order: 1,
          prompt:
            "Syarat utama agar sebuah tabel memenuhi Bentuk Normal Ketiga (3NF) setelah lolos 2NF adalah?",
          explanation:
            "3NF mensyaratkan tidak ada ketergantungan transitif antara atribut non-kunci.",
          options: [
            { id: "seed-opt-bd-1a", text: "Tidak ada nilai NULL", isCorrect: false, order: 1 },
            { id: "seed-opt-bd-1b", text: "Tidak ada ketergantungan transitif", isCorrect: true, order: 2 },
            { id: "seed-opt-bd-1c", text: "Hanya memiliki satu kolom", isCorrect: false, order: 3 },
            { id: "seed-opt-bd-1d", text: "Semua kolom bertipe TEXT", isCorrect: false, order: 4 },
          ],
        },
        {
          id: "seed-q-bd-2",
          order: 2,
          prompt:
            "Klausa SQL yang digunakan untuk memfilter hasil agregasi setelah GROUP BY adalah?",
          explanation:
            "WHERE memfilter baris sebelum agregasi, sedangkan HAVING memfilter grup setelah GROUP BY.",
          options: [
            { id: "seed-opt-bd-2a", text: "WHERE", isCorrect: false, order: 1 },
            { id: "seed-opt-bd-2b", text: "HAVING", isCorrect: true, order: 2 },
            { id: "seed-opt-bd-2c", text: "ORDER BY", isCorrect: false, order: 3 },
            { id: "seed-opt-bd-2d", text: "DISTINCT", isCorrect: false, order: 4 },
          ],
        },
      ],
    },
    {
      categoryId: "seed-qcat-jaringan",
      categorySlug: "jaringan-komputer",
      categoryName: "Jaringan Komputer",
      categoryDesc: "Latihan TCP/IP, subnetting CIDR, dan protokol web.",
      quizId: "seed-quiz-tcp-ip",
      title: "Kuis Cepat: Subnetting & Protokol TCP/IP",
      description: "Uji perhitungan CIDR dan mekanisme handshake jaringan.",
      timeLimit: 12,
      questions: [
        {
          id: "seed-q-jar-1",
          order: 1,
          prompt: "Berapa jumlah host yang dapat dipakai pada subnet IPv4 /26?",
          explanation:
            "Prefix /26 menyisakan 6 bit host (2^6 = 64 alamat), dikurangi 2 (network & broadcast) = 62 host.",
          options: [
            { id: "seed-opt-jar-1a", text: "30 host", isCorrect: false, order: 1 },
            { id: "seed-opt-jar-1b", text: "62 host", isCorrect: true, order: 2 },
            { id: "seed-opt-jar-1c", text: "64 host", isCorrect: false, order: 3 },
            { id: "seed-opt-jar-1d", text: "126 host", isCorrect: false, order: 4 },
          ],
        },
        {
          id: "seed-q-jar-2",
          order: 2,
          prompt: "Urutan paket pada TCP Three-Way Handshake adalah?",
          explanation:
            "Client mengirim SYN, server membalas SYN-ACK, lalu client mengonfirmasi dengan ACK.",
          options: [
            { id: "seed-opt-jar-2a", text: "SYN -> SYN-ACK -> ACK", isCorrect: true, order: 1 },
            { id: "seed-opt-jar-2b", text: "ACK -> SYN -> FIN", isCorrect: false, order: 2 },
            { id: "seed-opt-jar-2c", text: "GET -> POST -> OK", isCorrect: false, order: 3 },
            { id: "seed-opt-jar-2d", text: "SYN -> FIN -> ACK", isCorrect: false, order: 4 },
          ],
        },
      ],
    },
  ];

  for (const qz of quizzesData) {
    await prisma.quizCategory.upsert({
      where: { slug: qz.categorySlug },
      update: {
        name: qz.categoryName,
        description: qz.categoryDesc,
      },
      create: {
        id: qz.categoryId,
        slug: qz.categorySlug,
        name: qz.categoryName,
        description: qz.categoryDesc,
      },
    });

    await prisma.quiz.upsert({
      where: { id: qz.quizId },
      update: {
        title: qz.title,
        description: qz.description,
        timeLimit: qz.timeLimit,
      },
      create: {
        id: qz.quizId,
        categoryId: qz.categoryId,
        title: qz.title,
        description: qz.description,
        timeLimit: qz.timeLimit,
      },
    });

    for (const question of qz.questions) {
      await prisma.question.upsert({
        where: { id: question.id },
        update: {
          prompt: question.prompt,
          explanation: question.explanation,
          order: question.order,
        },
        create: {
          id: question.id,
          quizId: qz.quizId,
          prompt: question.prompt,
          explanation: question.explanation,
          order: question.order,
        },
      });

      for (const opt of question.options) {
        await prisma.questionOption.upsert({
          where: { id: opt.id },
          update: {
            text: opt.text,
            isCorrect: opt.isCorrect,
            order: opt.order,
          },
          create: {
            id: opt.id,
            questionId: question.id,
            text: opt.text,
            isCorrect: opt.isCorrect,
            order: opt.order,
          },
        });
      }
    }
  }

  console.log("Pitutor idempotent seed completed successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
