import { NextResponse } from "next/server";
import { ZodError } from "zod";

import { Prisma } from "@/generated/prisma/client";
import { ApiError } from "@/lib/api-error";
import { logger } from "@/lib/logger";

export function apiSuccess<T>(data: T, init?: { status?: number; meta?: Record<string, unknown> }) {
  return NextResponse.json(
    { success: true, data, ...(init?.meta ? { meta: init.meta } : {}) },
    { status: init?.status ?? 200 }
  );
}

type ApiErrorBody = {
  success: false;
  error: { message: string; code: string; details?: unknown };
};

function errorBody(status: number, message: string, code: string, details?: unknown) {
  const body: ApiErrorBody = { success: false, error: { message, code, details } };
  return NextResponse.json(body, { status });
}

/**
 * Normalizes any error thrown inside a route handler into a consistent
 * { success: false, error } JSON response, and logs server-side failures.
 */
export function handleApiError(error: unknown) {
  if (error instanceof ApiError) {
    if (error.statusCode >= 500) logger.error(error.message, { code: error.code });
    return errorBody(error.statusCode, error.message, error.code, error.details);
  }

  if (error instanceof ZodError) {
    return errorBody(400, "Validation failed", "VALIDATION_ERROR", error.flatten().fieldErrors);
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      return errorBody(409, "A record with this value already exists", "CONFLICT", error.meta);
    }
    if (error.code === "P2025") {
      return errorBody(404, "Record not found", "NOT_FOUND");
    }
    logger.error("Prisma known request error", { code: error.code, meta: error.meta });
    return errorBody(500, "Database error", "DATABASE_ERROR");
  }

  const message = error instanceof Error ? error.message : "Unknown error";
  logger.error("Unhandled API error", { message });
  return errorBody(500, "Something went wrong", "INTERNAL_ERROR");
}

/**
 * Wraps a Route Handler so every thrown error (ApiError, ZodError, Prisma
 * errors, or anything else) is caught and returned as a consistent response,
 * instead of every handler needing its own try/catch.
 */
export function withApiHandler<Args extends unknown[]>(
  handler: (...args: Args) => Promise<Response>
) {
  return async (...args: Args): Promise<Response> => {
    try {
      return await handler(...args);
    } catch (error) {
      return handleApiError(error);
    }
  };
}
