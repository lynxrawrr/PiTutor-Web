import { Users } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { requireRole } from "@/lib/auth";
import { getAdminOverview } from "@/lib/queries/admin.queries";
import { formatStatus } from "@/lib/utils";

export default async function AdminUsersPage() {
  await requireRole(["ADMIN"]);
  const { users } = await getAdminOverview();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            User Management
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            Pantau seluruh akun learner, tutor, dan admin yang terdaftar.
          </p>
        </div>
        <p className="text-xs text-[var(--text-secondary)] tabular-nums">
          Total {users.length} pengguna
        </p>
      </div>

      <Card className="overflow-hidden">
        {users.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="border-b border-[var(--border)] bg-[var(--surface-subtle)] text-xs font-semibold text-[var(--text-secondary)]">
                <tr>
                  <th className="px-5 py-3">Pengguna</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Institusi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {users.map((user) => (
                  <tr
                    key={user.id}
                    className="transition-colors hover:bg-[var(--surface-subtle)]/60"
                  >
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-[var(--text-primary)]">
                        {user.name}
                      </p>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {user.email}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge
                        variant={
                          user.role === "ADMIN"
                            ? "orange"
                            : user.role === "TUTOR"
                              ? "blue"
                              : "green"
                        }
                      >
                        {formatStatus(user.role)}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-sm text-[var(--text-secondary)]">
                      {user.institution || "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-10 text-center">
            <Users
              className="mx-auto size-8 text-[var(--text-secondary)]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <p className="mt-3 text-sm font-semibold text-[var(--text-primary)]">
              Belum ada pengguna terdaftar
            </p>
          </div>
        )}
      </Card>
    </div>
  );
}
