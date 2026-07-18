import { z } from "zod";

/* ------------------------------ helpers ------------------------------ */
const optStr = (max = 500) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v && v.length ? v : null));

const optUrl = () =>
  z
    .string()
    .trim()
    .max(300)
    .optional()
    .transform((v) => (v && v.length ? v : null))
    .refine((v) => v === null || /^https?:\/\/.+/i.test(v), "Enter a valid URL (https://…)");

const optEmail = () =>
  z
    .string()
    .trim()
    .max(200)
    .optional()
    .transform((v) => (v && v.length ? v : null))
    .refine((v) => v === null || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v), "Enter a valid email address");

/* ------------------------------ groups ------------------------------- */
export const generalSchema = z.object({
  companyName: z.string().trim().min(1, "Company name is required").max(160),
  legalName: z.string().trim().min(1, "Legal name is required").max(200),
  tagline: z.string().trim().min(1, "Tagline is required").max(300),
  description: z.string().trim().min(1, "Description is required").max(2000),
  email: z.string().trim().email("Enter a valid email").max(200),
  phone: z.string().trim().min(1, "Contact number is required").max(60),
  address: z.string().trim().min(1, "Address is required").max(300),
  websiteUrl: optUrl(),
  businessHours: optStr(300),
  footerTagline: optStr(300),
  copyright: optStr(200),
});

export const socialSchema = z.object({
  linkedin: optUrl(),
  twitter: optUrl(),
  facebook: optUrl(),
  instagram: optUrl(),
  github: optUrl(),
  behance: optUrl(),
  youtube: optUrl(),
});

export const brandingSchema = z.object({
  logoUrl: optStr(400),
  darkLogoUrl: optStr(400),
  faviconUrl: optStr(400),
  appleTouchIconUrl: optStr(400),
  ogImageUrl: optStr(400),
  loginLogoUrl: optStr(400),
});

export const profileSchema = z.object({
  about: optStr(5000),
  mission: optStr(2000),
  vision: optStr(2000),
  coreValues: z.array(z.string().trim().min(1).max(120)).max(20).optional().transform((v) => v ?? []),
  companyStats: z
    .array(z.object({ label: z.string().trim().min(1).max(60), value: z.string().trim().min(1).max(60) }))
    .max(12)
    .optional()
    .transform((v) => v ?? []),
});

export const seoSchema = z.object({
  seoDefaultTitle: optStr(200),
  seoTitleTemplate: optStr(200),
  seoDescription: optStr(500),
  seoKeywords: z.array(z.string().trim().min(1).max(60)).max(30).optional().transform((v) => v ?? []),
  seoCanonicalBase: optUrl(),
  seoTwitterCard: z.enum(["summary", "summary_large_image"]).optional().transform((v) => v ?? null),
  seoRobotsIndex: z.coerce.boolean(),
  googleVerification: optStr(200),
  bingVerification: optStr(200),
});

export const emailSchema = z.object({
  emailSenderName: optStr(120),
  emailSenderAddress: optEmail(),
  emailReplyTo: optEmail(),
});

export const securitySchema = z.object({
  passwordMinLength: z.coerce.number().int().min(6).max(64),
  passwordRequireComplexity: z.coerce.boolean(),
  sessionTimeoutMinutes: z.coerce.number().int().min(0).max(1440),
  maxLoginAttempts: z.coerce.number().int().min(1).max(20),
  lockoutDurationMinutes: z.coerce.number().int().min(1).max(1440),
  twoFactorEnabled: z.coerce.boolean(),
});

export const localizationSchema = z.object({
  defaultLanguage: z.string().trim().min(2).max(10),
  timeZone: z.string().trim().min(1).max(60),
  dateFormat: z.string().trim().min(1).max(40),
  timeFormat: z.string().trim().min(1).max(40),
  currency: z.string().trim().min(1).max(10),
  numberFormat: z.string().trim().min(1).max(20),
});

export const systemSchema = z.object({
  maintenanceMode: z.coerce.boolean(),
  publicRegistration: z.coerce.boolean(),
  debugMode: z.coerce.boolean(),
});

export const integrationsSchema = z.object({
  gaId: optStr(60),
  gtmId: optStr(60),
  recaptchaSiteKey: optStr(120),
  cloudinaryCloudName: optStr(120),
});

export const officeSchema = z.object({
  name: optStr(120),
  city: z.string().trim().min(1, "City is required").max(120),
  country: optStr(120),
  type: z
    .string()
    .trim()
    .max(60)
    .optional()
    .transform((v) => (v && v.length ? v : "Office")),
  address: optStr(300),
  phone: optStr(60),
  email: optEmail(),
  workingHours: optStr(200),
  mapsQuery: optStr(400),
  isPrimary: z.coerce.boolean().optional().transform((v) => !!v),
  isPublished: z.coerce.boolean().optional().transform((v) => (v === undefined ? true : v)),
  displayOrder: z.coerce.number().int().min(0).max(999).optional().transform((v) => v ?? 0),
});

export const testEmailSchema = z.object({ to: z.string().trim().email("Enter a valid email") });

export type GeneralInput = z.infer<typeof generalSchema>;
export type OfficeInput = z.infer<typeof officeSchema>;
