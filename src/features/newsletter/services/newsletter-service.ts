import { db } from "@/lib/db";
import { ApiError } from "@/lib/api-error";
import { buildPaginationMeta, resolvePagination } from "@/lib/pagination";
import { rateLimit } from "@/features/leads/lib/rate-limit";
import { subscribeSchema, type NewsletterFilterInput } from "@/features/newsletter/validation/schemas";

export const newsletterService = {
  async subscribe(input: unknown, ip: string) {
    const parsed = subscribeSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false as const, status: 400, error: "Enter a valid email address.", fieldErrors: parsed.error.flatten().fieldErrors };
    }

    const limit = rateLimit(`newsletter:${ip}`, { limit: 5, windowMs: 10 * 60 * 1000 });
    if (!limit.allowed) {
      return { ok: false as const, status: 429, error: "Too many subscription attempts. Please try again later." };
    }

    const existing = await db.newsletterSubscriber.findUnique({ where: { email: parsed.data.email } });
    const subscriber = await db.newsletterSubscriber.upsert({
      where: { email: parsed.data.email },
      create: parsed.data,
      update: existing?.status === "UNSUBSCRIBED"
        ? { status: "ACTIVE", source: parsed.data.source, subscribedAt: new Date(), unsubscribedAt: null }
        : { source: parsed.data.source },
    });
    return { ok: true as const, subscriber, alreadySubscribed: existing?.status === "ACTIVE" };
  },

  async list(filter: NewsletterFilterInput) {
    const { page, pageSize, skip, take } = resolvePagination(filter, { defaultPageSize: 25, maxPageSize: 100 });
    const where = {
      ...(filter.status ? { status: filter.status } : {}),
      ...(filter.search ? { email: { contains: filter.search, mode: "insensitive" as const } } : {}),
    };
    const [items, total] = await Promise.all([
      db.newsletterSubscriber.findMany({ where, skip, take, orderBy: { subscribedAt: "desc" } }),
      db.newsletterSubscriber.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(total, page, pageSize) };
  },

  async setStatus(id: string, status: "ACTIVE" | "UNSUBSCRIBED") {
    const existing = await db.newsletterSubscriber.findUnique({ where: { id }, select: { id: true } });
    if (!existing) throw ApiError.notFound("Subscriber not found");
    return db.newsletterSubscriber.update({
      where: { id },
      data: { status, unsubscribedAt: status === "UNSUBSCRIBED" ? new Date() : null, ...(status === "ACTIVE" ? { subscribedAt: new Date() } : {}) },
    });
  },

  async delete(id: string) {
    const existing = await db.newsletterSubscriber.findUnique({ where: { id }, select: { id: true } });
    if (!existing) throw ApiError.notFound("Subscriber not found");
    await db.newsletterSubscriber.delete({ where: { id } });
  },
};
