import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, can } from "@/lib/auth";
import { prisma } from "@/lib/db";
import type { LeadType } from "@prisma/client";

export const dynamic = "force-dynamic";

const TYPES: LeadType[] = ["CONTACT", "BETA_FEEDBACK", "GUIDE_PREREG", "SPONSOR", "NEWSLETTER", "DELETE_ACCOUNT", "IOS_INVITE"];

function csvCell(v: unknown): string {
  let s = String(v ?? "");
  // Prevent spreadsheet formula injection
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || !can(user.role, "leads")) return new NextResponse("Unauthorized", { status: 401 });

  const typeParam = req.nextUrl.searchParams.get("type") || "";
  const q = (req.nextUrl.searchParams.get("q") || "").trim();
  const type = TYPES.includes(typeParam as LeadType) ? (typeParam as LeadType) : undefined;

  const rows = await prisma.lead.findMany({
    where: {
      ...(type ? { type } : {}),
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { email: { contains: q, mode: "insensitive" } },
              { phone: { contains: q, mode: "insensitive" } },
              { message: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 5000,
  });

  const header = ["Date", "Type", "Handled", "Name", "Email", "Phone", "Message", "Extra", "Attachment"];
  const lines = [
    header.map(csvCell).join(","),
    ...rows.map((r) => [r.createdAt.toISOString(), r.type, r.handled ? "Yes" : "No", r.name, r.email, r.phone, r.message, r.data, r.fileUrl].map(csvCell).join(",")),
  ];

  return new NextResponse("\uFEFF" + lines.join("\r\n"), {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="connect-leads-${type?.toLowerCase() || "all"}.csv"`,
    },
  });
}
