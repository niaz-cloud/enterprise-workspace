import { db } from "@/lib/db";
import { ApiError } from "@/lib/api-error";
import { clientRepository } from "@/features/projects/repository/client-repository";
import { logPmActivity, PM_ENTITY } from "@/features/projects/lib/activity";
import type { ClientInput, ClientFilterInput } from "@/features/projects/validation/schemas";

export const clientService = {
  list(filter: ClientFilterInput) {
    return clientRepository.list(filter);
  },
  get(id: string) {
    return clientRepository.findById(id);
  },
  listSelectable() {
    return clientRepository.listSelectable();
  },
  /** Published clients for the public homepage "Trusted by" showcase. */
  listForHomepage() {
    return clientRepository.listForHomepage();
  },
  forUser(userId: string) {
    return clientRepository.forUser(userId);
  },

  async create(input: ClientInput, userId: string) {
    const client = await clientRepository.create({
      ...input,
      ...(userId ? { createdBy: { connect: { id: userId } } } : {}),
    });
    await logPmActivity(db, {
      entity: PM_ENTITY.CLIENT,
      entityId: client.id,
      action: "client.created",
      userId,
      metadata: { name: input.companyName },
    });
    return client;
  },

  async update(id: string, input: ClientInput, userId: string) {
    const existing = await clientRepository.findById(id);
    if (!existing) throw ApiError.notFound("Client not found");
    await clientRepository.update(id, { ...input });
    await logPmActivity(db, { entity: PM_ENTITY.CLIENT, entityId: id, action: "client.updated", userId });
  },

  async setArchived(id: string, archived: boolean, userId: string) {
    const existing = await clientRepository.findById(id);
    if (!existing) throw ApiError.notFound("Client not found");
    await clientRepository.setArchived(id, archived);
    await logPmActivity(db, {
      entity: PM_ENTITY.CLIENT,
      entityId: id,
      action: archived ? "client.archived" : "client.restored",
      userId,
    });
  },
};
