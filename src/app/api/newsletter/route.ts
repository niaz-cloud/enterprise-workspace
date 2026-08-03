import type { NextRequest } from "next/server";
import { newsletterCollectionHandler } from "@/features/newsletter/api/handlers";

export function GET(req: NextRequest) { return newsletterCollectionHandler(req); }
export function POST(req: NextRequest) { return newsletterCollectionHandler(req); }
