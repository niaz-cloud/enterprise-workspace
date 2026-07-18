import { db } from "@/lib/db";
import { ApiError } from "@/lib/api-error";
import { folderRepository } from "@/features/media/repository/folder-repository";
import { slugify } from "@/features/media/lib/slug";
import { logActivity, MEDIA_ENTITY, MEDIA_ACTION } from "@/features/media/lib/activity";

async function uniqueSlug(base: string, exceptId?: string): Promise<string> {
  const root = base || "folder";
  let slug = root;
  let n = 1;
  while (await folderRepository.slugExists(slug, exceptId)) {
    n += 1;
    slug = `${root}-${n}`;
  }
  return slug;
}

export const folderService = {
  list() {
    return folderRepository.list();
  },

  async create(name: string, parentId: string | null, userId: string) {
    const slug = await uniqueSlug(slugify(name));
    const created = await db.$transaction(async (tx) => {
      const folder = await folderRepository.create(tx, {
        name,
        slug,
        ...(parentId ? { parent: { connect: { id: parentId } } } : {}),
      });
      await logActivity(tx, {
        entity: MEDIA_ENTITY.FOLDER,
        entityId: folder.id,
        action: MEDIA_ACTION.FOLDER_CREATED,
        userId,
        metadata: { name },
      });
      return folder;
    });
    return created;
  },

  async rename(id: string, name: string, userId: string) {
    const existing = await folderRepository.findById(id);
    if (!existing) throw ApiError.notFound("Folder not found");
    await db.$transaction(async (tx) => {
      await folderRepository.update(tx, id, { name });
      await logActivity(tx, {
        entity: MEDIA_ENTITY.FOLDER,
        entityId: id,
        action: MEDIA_ACTION.FOLDER_RENAMED,
        userId,
        metadata: { name },
      });
    });
  },

  async delete(id: string, userId: string) {
    const existing = await folderRepository.findById(id);
    if (!existing) throw ApiError.notFound("Folder not found");
    // Media in the folder is detached (folderId → null) via SET NULL FK.
    await db.$transaction(async (tx) => {
      await logActivity(tx, {
        entity: MEDIA_ENTITY.FOLDER,
        entityId: id,
        action: MEDIA_ACTION.FOLDER_DELETED,
        userId,
        metadata: { name: existing.name },
      });
      await folderRepository.delete(tx, id);
    });
  },
};
