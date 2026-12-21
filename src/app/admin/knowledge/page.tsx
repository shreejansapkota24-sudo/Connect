import { requireUser } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { KnowledgeManagerClient } from "@/components/admin/KnowledgeManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminKnowledgePage() {
  const user = await requireUser("knowledge");
  return (
    <AdminShell
      user={user}
      active="/admin/knowledge"
      title="AI Knowledge Base (RAG)"
      subtitle="Manage Connect AI's approved versioned documents, refresh Gemini embeddings, and test retrieval."
    >
      <KnowledgeManagerClient />
    </AdminShell>
  );
}
