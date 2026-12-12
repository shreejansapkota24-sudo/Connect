import { requireUser } from "@/lib/auth";
import { newTotpSecret, otpauthUrl } from "@/lib/totp";
import { AdminShell } from "@/components/admin/AdminShell";
import { QrCode } from "@/components/QrCode";
import { changePasswordAction, disable2faAction, enable2faAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function AdminAccountPage({ searchParams }: { searchParams: Promise<{ saved?: string; err?: string }> }) {
  const user = await requireUser("dashboard");
  const { saved, err } = await searchParams;
  const pendingSecret = user.totpSecret ? "" : newTotpSecret();

  return (
    <AdminShell user={user} active="/admin/account" title="My account & 2FA" subtitle={`${user.email} · ${user.role.replace("_", " ")}`}>
      {saved && <div className="mb-5 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">✓ Saved.</div>}
      {err && <div className="mb-5 rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{err}</div>}

      <div className="grid max-w-4xl gap-6 md:grid-cols-2">
        <section className="rounded-3xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold">Change password</h2>
          <form action={changePasswordAction} className="mt-4 space-y-4">
            <div>
              <label htmlFor="p-cur" className="label">
                Current password
              </label>
              <input id="p-cur" name="current" type="password" required className="field text-sm" />
            </div>
            <div>
              <label htmlFor="p-new" className="label">
                New password
              </label>
              <input id="p-new" name="next" type="password" required minLength={10} placeholder="Min 10 chars, upper, lower & number" className="field text-sm" />
            </div>
            <button className="btn btn-primary">Update password</button>
          </form>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold">Two-factor authentication (optional)</h2>
          {user.totpSecret ? (
            <div className="mt-4 space-y-4">
              <p className="rounded-2xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">✓ 2FA is active on your account.</p>
              <form action={disable2faAction}>
                <button className="btn btn-outline !border-red-200 !text-red-600">Disable 2FA</button>
              </form>
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              <p className="text-sm text-slate-600">Scan this QR code with Google Authenticator, Authy or 1Password, then enter the 6-digit code to enable 2FA.</p>
              <QrCode url={otpauthUrl(pendingSecret, user.email)} label="2FA QR code" size={160} />
              <p className="font-mono text-xs text-slate-500">Manual key: {pendingSecret}</p>
              <form action={enable2faAction} className="space-y-3">
                <input type="hidden" name="secret" value={pendingSecret} />
                <div>
                  <label htmlFor="t-code" className="label">
                    6-digit verification code
                  </label>
                  <input id="t-code" name="code" required inputMode="numeric" placeholder="123456" className="field text-sm tracking-widest" />
                </div>
                <button className="btn btn-primary">Enable 2FA</button>
              </form>
            </div>
          )}
        </section>
      </div>
    </AdminShell>
  );
}
