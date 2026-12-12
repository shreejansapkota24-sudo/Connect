import { requireUser } from "@/lib/auth";
import { getHomeSections, HOME_SECTIONS } from "@/lib/settings";
import { AdminShell } from "@/components/admin/AdminShell";
import { HomeSectionEditor } from "./HomeSectionEditor";
import { saveHomeSectionsAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function AdminHomePage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const user = await requireUser("home");
  const { saved } = await searchParams;
  const state = await getHomeSections();
  const labels = new Map<string, string>(HOME_SECTIONS.map((s) => [s.id, s.label]));
  const initial = state.map((s) => ({ ...s, label: labels.get(s.id) ?? s.id }));

  return (
    <AdminShell user={user} active="/admin/home" title="Home page sections" subtitle="Reorder or hide sections on the Home page without touching code.">
      {saved && <div className="mb-6 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">✓ Home page layout updated.</div>}
      <HomeSectionEditor initial={initial} action={saveHomeSectionsAction} />
    </AdminShell>
  );
}
