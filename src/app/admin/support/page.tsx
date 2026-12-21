import { requireUser } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { SupportDeskClient } from "@/components/admin/SupportDeskClient";

export const dynamic = "force-dynamic";

export default async function AdminSupportPage() {
  const user = await requireUser("support");
  return (
    <AdminShell
      user={user}
      active="/admin/support"
      title="Live Support Desk"
      subtitle="Manage your real-time availability, accept waiting visitor chats, and reply directly."
    >
      <SupportDeskClient agentName={user.name} />
    </AdminShell>
  );
}
