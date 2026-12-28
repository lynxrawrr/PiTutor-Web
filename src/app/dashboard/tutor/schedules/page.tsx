import { CalendarDays } from "lucide-react";

import { ScheduleForm } from "@/components/mentoring/schedule-form";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { requireRole } from "@/lib/auth";
import { getTutorSchedules } from "@/lib/queries/mentoring.queries";

export default async function TutorSchedulesPage() {
  await requireRole(["TUTOR", "ADMIN"]);
  const schedules = await getTutorSchedules();

  const availableCount = schedules.filter((s) => !s.isBooked).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Jadwal Mentoring
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            Tambahkan dan kelola slot waktu ketersediaan yang dapat dipesan
            learner.
          </p>
        </div>
        <p className="text-xs text-[var(--text-secondary)] tabular-nums">
          {availableCount} tersedia dari {schedules.length} slot
        </p>
      </div>

      <Card className="p-5 sm:p-6">
        <h2 className="mb-4 text-sm font-semibold text-[var(--text-primary)]">
          Tambah Slot Ketersediaan
        </h2>
        <ScheduleForm />
      </Card>

      <Card className="overflow-hidden">
        <div className="border-b border-[var(--border)] px-5 py-4">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Daftar Slot Terjadwal
          </h2>
        </div>

        {schedules.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[580px] text-left text-sm">
              <thead className="border-b border-[var(--border)] bg-[var(--surface-subtle)] text-xs font-semibold text-[var(--text-secondary)]">
                <tr>
                  <th className="px-5 py-3">Hari & Tanggal</th>
                  <th className="px-5 py-3">Jam Sesi</th>
                  <th className="px-5 py-3">Durasi</th>
                  <th className="px-5 py-3">Tutor</th>
                  <th className="px-5 py-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {schedules.map((schedule) => (
                  <tr
                    key={schedule.id}
                    className="transition-colors hover:bg-[var(--surface-subtle)]/60"
                  >
                    <td className="px-5 py-3.5">
                      <span className="font-semibold text-[var(--text-primary)]">
                        {schedule.day}
                      </span>
                      <span className="ml-2 text-xs text-[var(--text-secondary)] tabular-nums">
                        {schedule.date}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs font-medium text-[var(--text-primary)] tabular-nums">
                      {schedule.time}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[var(--text-secondary)] tabular-nums">
                      {schedule.durationMinutes} menit
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[var(--text-secondary)]">
                      {schedule.mentorName}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Badge variant={schedule.isBooked ? "orange" : "green"}>
                        {schedule.isBooked ? "Booked" : "Available"}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-10 text-center">
            <CalendarDays
              className="mx-auto size-8 text-[var(--text-secondary)]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <p className="mt-3 text-sm font-semibold text-[var(--text-primary)]">
              Belum ada slot jadwal
            </p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Pilih waktu mulai dan selesai pada form di atas untuk membuka
              jadwal mentoring pertama Anda.
            </p>
          </div>
        )}
      </Card>
    </div>
  );
}
