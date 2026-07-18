"use server";

import { headers } from "next/headers";

import {
  processPublicApplication,
  clientIpFromHeaders,
} from "@/features/careers/services/public-application";
import type { ResumeUpload } from "@/features/careers/services/application-service";

export type ApplyState = {
  ok: boolean;
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
};

export async function applyToJobAction(formData: FormData): Promise<ApplyState> {
  const hdrs = await headers();
  const ip = clientIpFromHeaders(hdrs);

  let resume: ResumeUpload | null = null;
  const file = formData.get("resume");
  if (file instanceof File && file.size > 0) {
    const buffer = Buffer.from(await file.arrayBuffer());
    resume = { buffer, filename: file.name, mimeType: file.type, size: file.size };
  }

  const str = (key: string) => String(formData.get(key) ?? "");
  const consentRaw = formData.get("consent");

  const input = {
    jobId: str("jobId"),
    firstName: str("firstName"),
    lastName: str("lastName"),
    email: str("email"),
    phone: str("phone"),
    country: str("country"),
    coverLetter: str("coverLetter"),
    portfolio: str("portfolio"),
    github: str("github"),
    linkedin: str("linkedin"),
    expectedSalary: str("expectedSalary"),
    noticePeriod: str("noticePeriod"),
    yearsOfExperience: str("yearsOfExperience"),
    education: str("education"),
    consent: consentRaw === "true" || consentRaw === "on",
    website: str("website"),
  };

  const result = await processPublicApplication(input, resume, ip);
  if (result.ok) return { ok: true };
  return { ok: false, error: result.error, fieldErrors: result.fieldErrors };
}
