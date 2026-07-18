"use server";

import { headers } from "next/headers";

import {
  processPublicLead,
  clientIpFromHeaders,
} from "@/features/leads/services/public-submission";

export type SubmitLeadState = {
  ok: boolean;
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
};

export async function submitLeadAction(input: unknown): Promise<SubmitLeadState> {
  const hdrs = await headers();
  const ip = clientIpFromHeaders(hdrs);

  const result = await processPublicLead(input, ip);
  if (result.ok) return { ok: true };

  return { ok: false, error: result.error, fieldErrors: result.fieldErrors };
}
