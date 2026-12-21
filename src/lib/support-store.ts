/**
 * Genuine Human-Agent Support Storage Layer
 *
 * Uses PostgreSQL via Prisma when DATABASE_URL is configured and tables exist.
 * Falls back cleanly to a server-side in-memory store ONLY when no database is
 * configured or support tables have not been pushed yet (P2021).
 *
 * ZERO fake agents, ZERO fake online availability, ZERO simulated replies.
 */
import crypto from "crypto";
import type { User } from "@prisma/client";
import { hasDb, prisma } from "./db";

export type SupportStatus = "QUEUED" | "ACTIVE" | "ENDED";
export type SenderType = "VISITOR" | "AGENT" | "SYSTEM";

export interface SupportAgentDTO {
  id: string;
  name: string;
  avatarUrl: string;
  isOnline: boolean;
  lastSeenAt: string;
}

export interface SupportMessageDTO {
  id: string;
  conversationId: string;
  senderType: SenderType;
  senderName: string;
  body: string;
  deliveredAt: string;
  createdAt: string;
}

export interface SupportConversationDTO {
  id: string;
  visitorId: string;
  visitorName: string;
  visitorEmail: string;
  locale: string;
  status: SupportStatus;
  assignedAgent: SupportAgentDTO | null;
  rating: number | null;
  feedback: string;
  acceptedAt: string | null;
  endedAt: string | null;
  endedBy: string;
  createdAt: string;
  updatedAt: string;
  queuePosition: number;
  onlineAgentCount: number;
  agentTyping: boolean;
  visitorTyping: boolean;
  messages: SupportMessageDTO[];
}

export interface SupportConversationSummaryDTO {
  id: string;
  status: SupportStatus;
  visitorName: string;
  visitorEmail: string;
  assignedAgentName: string | null;
  lastMessage: string;
  messageCount: number;
  rating: number | null;
  createdAt: string;
  updatedAt: string;
  endedAt: string | null;
}

const ONLINE_WINDOW_MS = 10 * 60 * 1000; // 10 minutes heartbeat window
const TYPING_WINDOW_MS = 4500; // 4.5s typing freshness window

type MemAgent = {
  id: string;
  userId: string;
  name: string;
  email: string;
  avatarUrl: string;
  isOnline: boolean;
  lastSeenAt: Date;
};

type MemMessage = {
  id: string;
  conversationId: string;
  senderType: SenderType;
  senderName: string;
  body: string;
  deliveredAt: Date;
  createdAt: Date;
};

type MemConv = {
  id: string;
  visitorId: string;
  visitorName: string;
  visitorEmail: string;
  locale: string;
  status: SupportStatus;
  assignedAgentId: string | null;
  rating: number | null;
  feedback: string;
  visitorTypingAt: Date | null;
  agentTypingAt: Date | null;
  acceptedAt: Date | null;
  endedAt: Date | null;
  endedBy: string;
  createdAt: Date;
  updatedAt: Date;
};

type MemStore = {
  agents: Map<string, MemAgent>;
  conversations: Map<string, MemConv>;
  messages: MemMessage[];
};

const g = globalThis as unknown as { __connectSupportMem?: MemStore };
function getMem(): MemStore {
  if (!g.__connectSupportMem) {
    g.__connectSupportMem = {
      agents: new Map(),
      conversations: new Map(),
      messages: [],
    };
  }
  return g.__connectSupportMem;
}

function makeId(): string {
  return crypto.randomBytes(10).toString("hex");
}

function isAgentTrulyOnline(agent: { isOnline: boolean; lastSeenAt: Date }): boolean {
  return agent.isOnline && Date.now() - agent.lastSeenAt.getTime() < ONLINE_WINDOW_MS;
}

function isMissingTableError(err: unknown): boolean {
  const code = (err as { code?: string })?.code;
  const msg = String((err as { message?: string })?.message || "");
  return code === "P2021" || /does not exist/i.test(msg);
}

function toAgentDTO(a: { id: string; name: string; avatarUrl: string; isOnline: boolean; lastSeenAt: Date }): SupportAgentDTO {
  return {
    id: a.id,
    name: a.name,
    avatarUrl: a.avatarUrl,
    isOnline: isAgentTrulyOnline(a),
    lastSeenAt: a.lastSeenAt.toISOString(),
  };
}

function toMsgDTO(m: { id: string; conversationId: string; senderType: string; senderName: string; body: string; deliveredAt: Date; createdAt: Date }): SupportMessageDTO {
  return {
    id: m.id,
    conversationId: m.conversationId,
    senderType: m.senderType as SenderType,
    senderName: m.senderName,
    body: m.body,
    deliveredAt: m.deliveredAt.toISOString(),
    createdAt: m.createdAt.toISOString(),
  };
}

export async function getOnlineAgentCount(): Promise<number> {
  const cutoff = new Date(Date.now() - ONLINE_WINDOW_MS);
  if (hasDb) {
    try {
      return await prisma.supportAgent.count({
        where: { isOnline: true, lastSeenAt: { gte: cutoff } },
      });
    } catch (err) {
      if (!isMissingTableError(err)) return 0;
    }
  }
  let count = 0;
  for (const a of getMem().agents.values()) {
    if (isAgentTrulyOnline(a)) count += 1;
  }
  return count;
}

export async function getAgentStatus(user: Pick<User, "id" | "name" | "email">): Promise<SupportAgentDTO> {
  if (hasDb) {
    try {
      const existing = await prisma.supportAgent.findUnique({ where: { email: user.email } });
      if (existing) return toAgentDTO(existing);
      const created = await prisma.supportAgent.create({
        data: { userId: user.id, name: user.name, email: user.email, isOnline: false, lastSeenAt: new Date() },
      });
      return toAgentDTO(created);
    } catch (err) {
      if (!isMissingTableError(err)) throw err;
    }
  }
  const mem = getMem();
  let agent = Array.from(mem.agents.values()).find((a) => a.email === user.email);
  if (!agent) {
    agent = { id: makeId(), userId: user.id, name: user.name, email: user.email, avatarUrl: "", isOnline: false, lastSeenAt: new Date() };
    mem.agents.set(agent.id, agent);
  }
  return toAgentDTO(agent);
}

export async function setAgentPresence(
  user: Pick<User, "id" | "name" | "email">,
  isOnline: boolean,
  avatarUrl?: string,
): Promise<SupportAgentDTO> {
  const now = new Date();
  if (hasDb) {
    try {
      const updated = await prisma.supportAgent.upsert({
        where: { email: user.email },
        update: {
          name: user.name,
          isOnline,
          lastSeenAt: now,
          ...(typeof avatarUrl === "string" ? { avatarUrl: avatarUrl.slice(0, 500) } : {}),
        },
        create: {
          userId: user.id,
          name: user.name,
          email: user.email,
          avatarUrl: typeof avatarUrl === "string" ? avatarUrl.slice(0, 500) : "",
          isOnline,
          lastSeenAt: now,
        },
      });
      return toAgentDTO(updated);
    } catch (err) {
      if (!isMissingTableError(err)) throw err;
    }
  }
  const mem = getMem();
  let agent = Array.from(mem.agents.values()).find((a) => a.email === user.email);
  if (!agent) {
    agent = { id: makeId(), userId: user.id, name: user.name, email: user.email, avatarUrl: "", isOnline, lastSeenAt: now };
    mem.agents.set(agent.id, agent);
  } else {
    agent.name = user.name;
    agent.isOnline = isOnline;
    agent.lastSeenAt = now;
    if (typeof avatarUrl === "string") agent.avatarUrl = avatarUrl.slice(0, 500);
  }
  return toAgentDTO(agent);
}

export async function createConversation(input: {
  visitorId: string;
  visitorName?: string;
  visitorEmail?: string;
  locale?: string;
  initialMessage?: string;
}): Promise<SupportConversationDTO> {
  const visitorId = input.visitorId.trim().slice(0, 80);
  const visitorName = (input.visitorName || "").trim().slice(0, 120);
  const visitorEmail = (input.visitorEmail || "").trim().slice(0, 160);
  const locale = input.locale === "ne" ? "ne" : "en";
  const initial = (input.initialMessage || "").trim().slice(0, 1500);

  if (hasDb) {
    try {
      const conv = await prisma.supportConversation.create({
        data: {
          visitorId,
          visitorName,
          visitorEmail,
          locale,
          status: "QUEUED",
          ...(initial
            ? {
                messages: {
                  create: {
                    senderType: "VISITOR",
                    senderName: visitorName || "Visitor",
                    body: initial,
                  },
                },
              }
            : {}),
        },
      });
      const full = await getConversation(conv.id);
      if (full) return full;
    } catch (err) {
      if (!isMissingTableError(err)) throw err;
    }
  }

  const mem = getMem();
  const now = new Date();
  const conv: MemConv = {
    id: makeId(),
    visitorId,
    visitorName,
    visitorEmail,
    locale,
    status: "QUEUED",
    assignedAgentId: null,
    rating: null,
    feedback: "",
    visitorTypingAt: null,
    agentTypingAt: null,
    acceptedAt: null,
    endedAt: null,
    endedBy: "",
    createdAt: now,
    updatedAt: now,
  };
  mem.conversations.set(conv.id, conv);
  if (initial) {
    mem.messages.push({
      id: makeId(),
      conversationId: conv.id,
      senderType: "VISITOR",
      senderName: visitorName || "Visitor",
      body: initial,
      deliveredAt: now,
      createdAt: now,
    });
  }
  const full = await getConversation(conv.id);
  return full!;
}

export async function getConversation(id: string): Promise<SupportConversationDTO | null> {
  const now = Date.now();
  const onlineAgentCount = await getOnlineAgentCount();

  if (hasDb) {
    try {
      const conv = await prisma.supportConversation.findUnique({
        where: { id },
        include: {
          assignedAgent: true,
          messages: { orderBy: { createdAt: "asc" } },
        },
      });
      if (conv) {
        let queuePosition = 0;
        if (conv.status === "QUEUED") {
          const ahead = await prisma.supportConversation.count({
            where: { status: "QUEUED", createdAt: { lt: conv.createdAt } },
          });
          queuePosition = ahead + 1;
        }
        return {
          id: conv.id,
          visitorId: conv.visitorId,
          visitorName: conv.visitorName,
          visitorEmail: conv.visitorEmail,
          locale: conv.locale,
          status: conv.status as SupportStatus,
          assignedAgent: conv.assignedAgent ? toAgentDTO(conv.assignedAgent) : null,
          rating: conv.rating,
          feedback: conv.feedback,
          acceptedAt: conv.acceptedAt ? conv.acceptedAt.toISOString() : null,
          endedAt: conv.endedAt ? conv.endedAt.toISOString() : null,
          endedBy: conv.endedBy,
          createdAt: conv.createdAt.toISOString(),
          updatedAt: conv.updatedAt.toISOString(),
          queuePosition,
          onlineAgentCount,
          agentTyping: Boolean(conv.agentTypingAt && now - conv.agentTypingAt.getTime() < TYPING_WINDOW_MS),
          visitorTyping: Boolean(conv.visitorTypingAt && now - conv.visitorTypingAt.getTime() < TYPING_WINDOW_MS),
          messages: conv.messages.map(toMsgDTO),
        };
      }
      return null;
    } catch (err) {
      if (!isMissingTableError(err)) throw err;
    }
  }

  const mem = getMem();
  const conv = mem.conversations.get(id);
  if (!conv) return null;
  let queuePosition = 0;
  if (conv.status === "QUEUED") {
    let ahead = 0;
    for (const c of mem.conversations.values()) {
      if (c.status === "QUEUED" && c.createdAt.getTime() < conv.createdAt.getTime()) ahead += 1;
    }
    queuePosition = ahead + 1;
  }
  const agent = conv.assignedAgentId ? mem.agents.get(conv.assignedAgentId) ?? null : null;
  const msgs = mem.messages
    .filter((m) => m.conversationId === id)
    .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());

  return {
    id: conv.id,
    visitorId: conv.visitorId,
    visitorName: conv.visitorName,
    visitorEmail: conv.visitorEmail,
    locale: conv.locale,
    status: conv.status,
    assignedAgent: agent ? toAgentDTO(agent) : null,
    rating: conv.rating,
    feedback: conv.feedback,
    acceptedAt: conv.acceptedAt ? conv.acceptedAt.toISOString() : null,
    endedAt: conv.endedAt ? conv.endedAt.toISOString() : null,
    endedBy: conv.endedBy,
    createdAt: conv.createdAt.toISOString(),
    updatedAt: conv.updatedAt.toISOString(),
    queuePosition,
    onlineAgentCount,
    agentTyping: Boolean(conv.agentTypingAt && now - conv.agentTypingAt.getTime() < TYPING_WINDOW_MS),
    visitorTyping: Boolean(conv.visitorTypingAt && now - conv.visitorTypingAt.getTime() < TYPING_WINDOW_MS),
    messages: msgs.map(toMsgDTO),
  };
}

export async function listVisitorConversations(visitorId: string): Promise<SupportConversationSummaryDTO[]> {
  if (!visitorId) return [];
  if (hasDb) {
    try {
      const list = await prisma.supportConversation.findMany({
        where: { visitorId },
        orderBy: { createdAt: "desc" },
        take: 15,
        include: {
          assignedAgent: true,
          messages: { orderBy: { createdAt: "desc" }, take: 1 },
          _count: { select: { messages: true } },
        },
      });
      return list.map((c) => ({
        id: c.id,
        status: c.status as SupportStatus,
        visitorName: c.visitorName,
        visitorEmail: c.visitorEmail,
        assignedAgentName: c.assignedAgent?.name ?? null,
        lastMessage: c.messages[0]?.body ?? "",
        messageCount: c._count.messages,
        rating: c.rating,
        createdAt: c.createdAt.toISOString(),
        updatedAt: c.updatedAt.toISOString(),
        endedAt: c.endedAt ? c.endedAt.toISOString() : null,
      }));
    } catch (err) {
      if (!isMissingTableError(err)) throw err;
    }
  }

  const mem = getMem();
  return Array.from(mem.conversations.values())
    .filter((c) => c.visitorId === visitorId)
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, 15)
    .map((c) => {
      const msgs = mem.messages.filter((m) => m.conversationId === c.id).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      const agent = c.assignedAgentId ? mem.agents.get(c.assignedAgentId) : null;
      return {
        id: c.id,
        status: c.status,
        visitorName: c.visitorName,
        visitorEmail: c.visitorEmail,
        assignedAgentName: agent?.name ?? null,
        lastMessage: msgs[0]?.body ?? "",
        messageCount: msgs.length,
        rating: c.rating,
        createdAt: c.createdAt.toISOString(),
        updatedAt: c.updatedAt.toISOString(),
        endedAt: c.endedAt ? c.endedAt.toISOString() : null,
      };
    });
}

export async function listAdminQueue(): Promise<SupportConversationDTO[]> {
  if (hasDb) {
    try {
      const rows = await prisma.supportConversation.findMany({
        orderBy: [{ status: "asc" }, { updatedAt: "desc" }],
        take: 40,
        include: {
          assignedAgent: true,
          messages: { orderBy: { createdAt: "asc" } },
        },
      });
      const onlineAgentCount = await getOnlineAgentCount();
      const queuedIds = rows
        .filter((r) => r.status === "QUEUED")
        .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
        .map((r) => r.id);
      const now = Date.now();
      return rows.map((conv) => ({
        id: conv.id,
        visitorId: conv.visitorId,
        visitorName: conv.visitorName,
        visitorEmail: conv.visitorEmail,
        locale: conv.locale,
        status: conv.status as SupportStatus,
        assignedAgent: conv.assignedAgent ? toAgentDTO(conv.assignedAgent) : null,
        rating: conv.rating,
        feedback: conv.feedback,
        acceptedAt: conv.acceptedAt ? conv.acceptedAt.toISOString() : null,
        endedAt: conv.endedAt ? conv.endedAt.toISOString() : null,
        endedBy: conv.endedBy,
        createdAt: conv.createdAt.toISOString(),
        updatedAt: conv.updatedAt.toISOString(),
        queuePosition: conv.status === "QUEUED" ? queuedIds.indexOf(conv.id) + 1 : 0,
        onlineAgentCount,
        agentTyping: Boolean(conv.agentTypingAt && now - conv.agentTypingAt.getTime() < TYPING_WINDOW_MS),
        visitorTyping: Boolean(conv.visitorTypingAt && now - conv.visitorTypingAt.getTime() < TYPING_WINDOW_MS),
        messages: conv.messages.map(toMsgDTO),
      }));
    } catch (err) {
      if (!isMissingTableError(err)) throw err;
    }
  }

  const mem = getMem();
  const ids = Array.from(mem.conversations.values())
    .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
    .slice(0, 40)
    .map((c) => c.id);
  const results = await Promise.all(ids.map((id) => getConversation(id)));
  return results.filter((c): c is SupportConversationDTO => c !== null);
}

export async function acceptConversation(
  conversationId: string,
  user: Pick<User, "id" | "name" | "email">,
): Promise<SupportConversationDTO | null> {
  const agent = await setAgentPresence(user, true);
  const now = new Date();
  const joinMessage = `You're now connected with ${agent.name}. How can I help you today?`;

  if (hasDb) {
    try {
      const existing = await prisma.supportConversation.findUnique({ where: { id: conversationId } });
      if (!existing) return null;
      if (existing.status === "ENDED") return await getConversation(conversationId);
      if (existing.status === "ACTIVE" && existing.assignedAgentId) {
        return await getConversation(conversationId);
      }

      await prisma.$transaction([
        prisma.supportConversation.update({
          where: { id: conversationId },
          data: {
            status: "ACTIVE",
            assignedAgentId: agent.id,
            acceptedAt: now,
            updatedAt: now,
          },
        }),
        prisma.supportMessage.create({
          data: {
            conversationId,
            senderType: "SYSTEM",
            senderName: agent.name,
            body: joinMessage,
            deliveredAt: now,
          },
        }),
      ]);
      return await getConversation(conversationId);
    } catch (err) {
      if (!isMissingTableError(err)) throw err;
    }
  }

  const mem = getMem();
  const conv = mem.conversations.get(conversationId);
  if (!conv) return null;
  if (conv.status === "QUEUED") {
    conv.status = "ACTIVE";
    conv.assignedAgentId = agent.id;
    conv.acceptedAt = now;
    conv.updatedAt = now;
    mem.messages.push({
      id: makeId(),
      conversationId,
      senderType: "SYSTEM",
      senderName: agent.name,
      body: joinMessage,
      deliveredAt: now,
      createdAt: now,
    });
  }
  return await getConversation(conversationId);
}

export async function addMessage(
  conversationId: string,
  input: { senderType: SenderType; senderName: string; body: string },
): Promise<SupportMessageDTO | null> {
  const body = input.body.trim().slice(0, 2000);
  if (!body) return null;
  const now = new Date();

  if (hasDb) {
    try {
      const conv = await prisma.supportConversation.findUnique({ where: { id: conversationId } });
      if (!conv || conv.status === "ENDED") return null;

      const [msg] = await prisma.$transaction([
        prisma.supportMessage.create({
          data: {
            conversationId,
            senderType: input.senderType,
            senderName: input.senderName.slice(0, 120),
            body,
            deliveredAt: now,
          },
        }),
        prisma.supportConversation.update({
          where: { id: conversationId },
          data: {
            updatedAt: now,
            ...(input.senderType === "VISITOR" ? { visitorTypingAt: null } : {}),
            ...(input.senderType === "AGENT" ? { agentTypingAt: null } : {}),
          },
        }),
      ]);
      return toMsgDTO(msg);
    } catch (err) {
      if (!isMissingTableError(err)) throw err;
    }
  }

  const mem = getMem();
  const conv = mem.conversations.get(conversationId);
  if (!conv || conv.status === "ENDED") return null;
  const msg: MemMessage = {
    id: makeId(),
    conversationId,
    senderType: input.senderType,
    senderName: input.senderName.slice(0, 120),
    body,
    deliveredAt: now,
    createdAt: now,
  };
  mem.messages.push(msg);
  conv.updatedAt = now;
  if (input.senderType === "VISITOR") conv.visitorTypingAt = null;
  if (input.senderType === "AGENT") conv.agentTypingAt = null;
  return toMsgDTO(msg);
}

export async function setTyping(conversationId: string, who: "visitor" | "agent", isTyping: boolean): Promise<void> {
  const ts = isTyping ? new Date() : null;
  if (hasDb) {
    try {
      await prisma.supportConversation.update({
        where: { id: conversationId },
        data: who === "visitor" ? { visitorTypingAt: ts } : { agentTypingAt: ts },
      });
      return;
    } catch (err) {
      if (!isMissingTableError(err)) return;
    }
  }
  const conv = getMem().conversations.get(conversationId);
  if (!conv) return;
  if (who === "visitor") conv.visitorTypingAt = ts;
  else conv.agentTypingAt = ts;
}

export async function endConversation(
  conversationId: string,
  endedBy: "visitor" | "agent",
  actorName?: string,
): Promise<SupportConversationDTO | null> {
  const now = new Date();
  const note =
    endedBy === "agent"
      ? `${actorName || "The support agent"} has ended this conversation.`
      : "You ended this conversation.";

  if (hasDb) {
    try {
      const conv = await prisma.supportConversation.findUnique({ where: { id: conversationId } });
      if (!conv) return null;
      if (conv.status === "ENDED") return await getConversation(conversationId);

      await prisma.$transaction([
        prisma.supportConversation.update({
          where: { id: conversationId },
          data: {
            status: "ENDED",
            endedAt: now,
            endedBy,
            updatedAt: now,
            visitorTypingAt: null,
            agentTypingAt: null,
          },
        }),
        prisma.supportMessage.create({
          data: {
            conversationId,
            senderType: "SYSTEM",
            senderName: actorName || "System",
            body: note,
            deliveredAt: now,
          },
        }),
      ]);
      return await getConversation(conversationId);
    } catch (err) {
      if (!isMissingTableError(err)) throw err;
    }
  }

  const mem = getMem();
  const conv = mem.conversations.get(conversationId);
  if (!conv) return null;
  if (conv.status !== "ENDED") {
    conv.status = "ENDED";
    conv.endedAt = now;
    conv.endedBy = endedBy;
    conv.updatedAt = now;
    conv.visitorTypingAt = null;
    conv.agentTypingAt = null;
    mem.messages.push({
      id: makeId(),
      conversationId,
      senderType: "SYSTEM",
      senderName: actorName || "System",
      body: note,
      deliveredAt: now,
      createdAt: now,
    });
  }
  return await getConversation(conversationId);
}

export async function rateConversation(
  conversationId: string,
  visitorId: string,
  rating: number,
  feedback: string,
): Promise<SupportConversationDTO | null> {
  const clamped = Math.max(1, Math.min(5, Math.round(rating)));
  const cleanFeedback = feedback.trim().slice(0, 1000);

  if (hasDb) {
    try {
      const conv = await prisma.supportConversation.findUnique({ where: { id: conversationId } });
      if (!conv || conv.visitorId !== visitorId) return null;
      await prisma.supportConversation.update({
        where: { id: conversationId },
        data: { rating: clamped, feedback: cleanFeedback, updatedAt: new Date() },
      });
      return await getConversation(conversationId);
    } catch (err) {
      if (!isMissingTableError(err)) throw err;
    }
  }

  const conv = getMem().conversations.get(conversationId);
  if (!conv || conv.visitorId !== visitorId) return null;
  conv.rating = clamped;
  conv.feedback = cleanFeedback;
  conv.updatedAt = new Date();
  return await getConversation(conversationId);
}
