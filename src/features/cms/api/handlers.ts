import type { NextRequest } from "next/server";

import { apiSuccess, withApiHandler } from "@/lib/api-response";
import { ApiError } from "@/lib/api-error";
import { checkPermission } from "@/lib/auth-guard";
import { PERMISSIONS, type Permission } from "@/lib/permissions";
import { pageService } from "@/features/cms/services/page-service";
import { settingsService } from "@/features/cms/services/settings-service";
import {
  createPageSchema,
  updatePageSchema,
  pageFilterSchema,
  addSectionSchema,
  updateSectionSchema,
  seoSchema,
  settingsSchema,
} from "@/features/cms/validation/schemas";

async function requirePermission(permission: Permission) {
  const { user, authorized } = await checkPermission(permission);
  if (!user) throw ApiError.unauthorized();
  if (!authorized) throw ApiError.forbidden();
  return user;
}

async function readJson(req: NextRequest): Promise<Record<string, unknown>> {
  try {
    const body = await req.json();
    return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

/* ------------------------------- Pages ------------------------------- */

export const listPagesHandler = withApiHandler(async (req: NextRequest) => {
  await requirePermission(PERMISSIONS.MANAGE_PAGES);
  const params = Object.fromEntries(req.nextUrl.searchParams.entries());
  const filter = pageFilterSchema.parse(params);
  const result = await pageService.listPages(filter);
  return apiSuccess(result);
});

export const createPageHandler = withApiHandler(async (req: NextRequest) => {
  const user = await requirePermission(PERMISSIONS.MANAGE_PAGES);
  const input = createPageSchema.parse(await readJson(req));
  const page = await pageService.createPage(input, user.id);
  return apiSuccess(page, { status: 201 });
});

export const getPageHandler = withApiHandler(async (_req: NextRequest, id: string) => {
  await requirePermission(PERMISSIONS.MANAGE_PAGES);
  const page = await pageService.getPage(id);
  if (!page) throw ApiError.notFound("Page not found");
  return apiSuccess(page);
});

export const patchPageHandler = withApiHandler(async (req: NextRequest, id: string) => {
  const user = await requirePermission(PERMISSIONS.MANAGE_PAGES);
  const body = await readJson(req);

  if (typeof body.action === "string") {
    switch (body.action) {
      case "publish":
        await pageService.setStatus(id, "PUBLISHED", user.id);
        break;
      case "unpublish":
        await pageService.setStatus(id, "DRAFT", user.id);
        break;
      case "archive":
        await pageService.setStatus(id, "ARCHIVED", user.id);
        break;
      case "restore":
        await pageService.setStatus(id, "DRAFT", user.id);
        break;
      case "duplicate": {
        const dup = await pageService.duplicatePage(id, user.id);
        return apiSuccess(dup, { status: 201 });
      }
      default:
        throw ApiError.badRequest("Unknown action");
    }
    return apiSuccess({ id });
  }

  const input = updatePageSchema.parse(body);
  await pageService.updatePage(id, input, user.id);
  return apiSuccess({ id });
});

export const deletePageHandler = withApiHandler(async (_req: NextRequest, id: string) => {
  const user = await requirePermission(PERMISSIONS.MANAGE_PAGES);
  await pageService.deletePage(id, user.id);
  return apiSuccess({ id });
});

/* ------------------------------- SEO -------------------------------- */

export const putSeoHandler = withApiHandler(async (req: NextRequest, id: string) => {
  const user = await requirePermission(PERMISSIONS.MANAGE_SEO);
  const input = seoSchema.parse(await readJson(req));
  await pageService.updateSeo(id, input, user.id);
  return apiSuccess({ id });
});

/* ----------------------------- Sections ----------------------------- */

export const addSectionHandler = withApiHandler(async (req: NextRequest, pageId: string) => {
  const user = await requirePermission(PERMISSIONS.MANAGE_PAGES);
  const input = addSectionSchema.parse(await readJson(req));
  const section = await pageService.addSection(pageId, input.type, user.id);
  return apiSuccess(section, { status: 201 });
});

export const reorderSectionsHandler = withApiHandler(async (req: NextRequest, pageId: string) => {
  const user = await requirePermission(PERMISSIONS.MANAGE_PAGES);
  const body = await readJson(req);
  const ids = Array.isArray(body.orderedIds) ? (body.orderedIds as unknown[]).map(String) : [];
  await pageService.reorderSections(pageId, ids, user.id);
  return apiSuccess({ id: pageId });
});

export const patchSectionHandler = withApiHandler(async (req: NextRequest, sectionId: string) => {
  const user = await requirePermission(PERMISSIONS.MANAGE_PAGES);
  const body = await readJson(req);

  if (typeof body.action === "string") {
    switch (body.action) {
      case "publish":
        await pageService.setSectionPublished(sectionId, true, user.id);
        break;
      case "unpublish":
        await pageService.setSectionPublished(sectionId, false, user.id);
        break;
      case "duplicate": {
        const dup = await pageService.duplicateSection(sectionId, user.id);
        return apiSuccess(dup, { status: 201 });
      }
      default:
        throw ApiError.badRequest("Unknown action");
    }
    return apiSuccess({ id: sectionId });
  }

  const input = updateSectionSchema.parse(body);
  await pageService.updateSection(sectionId, input.content, user.id);
  return apiSuccess({ id: sectionId });
});

export const deleteSectionHandler = withApiHandler(async (_req: NextRequest, sectionId: string) => {
  const user = await requirePermission(PERMISSIONS.MANAGE_PAGES);
  await pageService.deleteSection(sectionId, user.id);
  return apiSuccess({ id: sectionId });
});

/* ----------------------------- Settings ----------------------------- */

export const getSettingsHandler = withApiHandler(async () => {
  await requirePermission(PERMISSIONS.MANAGE_SETTINGS);
  const settings = await settingsService.getSettings();
  return apiSuccess(settings);
});

export const putSettingsHandler = withApiHandler(async (req: NextRequest) => {
  const user = await requirePermission(PERMISSIONS.MANAGE_SETTINGS);
  const input = settingsSchema.parse(await readJson(req));
  await settingsService.updateSettings(input, user.id);
  return apiSuccess({ ok: true });
});
