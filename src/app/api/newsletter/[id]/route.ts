import type { NextRequest } from "next/server";
import { deleteNewsletterHandler, patchNewsletterHandler } from "@/features/newsletter/api/handlers";

type Context = { params: Promise<{ id: string }> };
export async function PATCH(req: NextRequest, { params }: Context) { return patchNewsletterHandler(req, (await params).id); }
export async function DELETE(req: NextRequest, { params }: Context) { return deleteNewsletterHandler(req, (await params).id); }
