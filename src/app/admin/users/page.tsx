import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { createUserAction, updateUserAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage({ searchParams }: { searchParams: Promise<{ saved?: string; err?: string }> }) {
  const actor = await requireUser("users");
  const { saved, err } = await searchParams;
  const users = await prisma.user.findMany({ orderBy: { createdAt: "asc" } });

  return (
    <AdminShell
      user={actor}
      active="/admin/users"
      title="Users & roles"
      subtitle="Admin = full access · Editor = content, pages, blog, FAQ & leads · Release Manager = builds & Test/Live switch."
    >
      {saved && <div className="mb-5 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">✓ Updated.</div>}
      {err && <div className="mb-5 rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{err}</div>}

      <section className="mb-8 max-w-3xl rounded-3xl border border-slate-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-bold">Add team member</h2>
        <form action={createUserAction} className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="u-name" className="label">
              Name *
            </label>
            <input id="u-name" name="name" required className="field text-sm" />
          </div>
          <div>
            <label htmlFor="u-email" className="label">
              Email *
            </label>
            <input id="u-email" name="email" type="email" required className="field text-sm" />
          </div>
          <div>
            <label htmlFor="u-pass" className="label">
              Temporary password *
            </label>
            <input id="u-pass" name="password" type="password" required minLength={10} placeholder="Min 10 chars, A-z + 0-9" className="field text-sm" />
          </div>
          <div>
            <label htmlFor="u-role" className="label">
              Role *
            </label>
            <select id="u-role" name="role" className="field text-sm">
              <option value="EDITOR">Editor</option>
              <option value="RELEASE_MANAGER">Release Manager</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <button className="btn btn-primary">Create user</button>
          </div>
        </form>
      </section>

      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">2FA</th>
                <th className="px-4 py-3">Last login</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id} className={u.active ? "" : "opacity-50"}>
                  <td className="px-4 py-3">
                    <p className="font-bold text-slate-900">
                      {u.name} {u.id === actor.id && <span className="text-xs font-normal text-brand">(you)</span>}
                    </p>
                    <p className="text-xs text-slate-500">{u.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <form action={updateUserAction} className="flex items-center gap-2">
                      <input type="hidden" name="id" value={u.id} />
                      <input type="hidden" name="op" value="role" />
                      <select name="role" defaultValue={u.role} className="rounded-lg border border-slate-200 px-2 py-1 text-xs font-semibold">
                        <option value="ADMIN">Admin</option>
                        <option value="EDITOR">Editor</option>
                        <option value="RELEASE_MANAGER">Release Manager</option>
                      </select>
                      <button className="rounded-lg border border-slate-200 px-2 py-1 text-xs font-semibold hover:bg-slate-50">Set</button>
                    </form>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${u.totpSecret ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>{u.totpSecret ? "On" : "Off"}</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">{u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString() : "Never"}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex flex-wrap items-center justify-end gap-2">
                      <form action={updateUserAction} className="inline-flex items-center gap-1">
                        <input type="hidden" name="id" value={u.id} />
                        <input type="hidden" name="op" value="reset_password" />
                        <input name="password" type="password" placeholder="New password" minLength={10} required className="w-32 rounded-lg border border-slate-200 px-2 py-1 text-xs" />
                        <button className="rounded-lg border border-slate-200 px-2 py-1 text-xs font-semibold hover:bg-slate-50">Reset</button>
                      </form>
                      {u.id !== actor.id && (
                        <form action={updateUserAction}>
                          <input type="hidden" name="id" value={u.id} />
                          <input type="hidden" name="op" value="toggle" />
                          <button className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold hover:bg-slate-50">{u.active ? "Deactivate" : "Activate"}</button>
                        </form>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AdminShell>
  );
}
