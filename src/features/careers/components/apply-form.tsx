"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, Send, LoaderCircle, AlertCircle, Paperclip } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { countryOptions } from "@/lib/contact-data";
import { applyToJobAction } from "@/features/careers/actions/apply-action";
import { RESUME_ALLOWED_MIME, RESUME_MAX_BYTES } from "@/features/careers/lib/constants";

const formSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required"),
  lastName: z.string().trim().min(1, "Last name is required"),
  email: z.string().trim().email("Enter a valid email address"),
  phone: z.string().optional(),
  country: z.string().optional(),
  yearsOfExperience: z.string().optional(),
  expectedSalary: z.string().optional(),
  noticePeriod: z.string().optional(),
  education: z.string().optional(),
  portfolio: z.string().optional(),
  github: z.string().optional(),
  linkedin: z.string().optional(),
  coverLetter: z.string().optional(),
  consent: z.literal(true, { message: "You must accept the Privacy Policy" }),
});

type FormValues = z.infer<typeof formSchema>;

export function ApplyForm({ jobId }: { jobId: string }) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [resumeError, setResumeError] = useState<string | null>(null);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      consent: undefined as unknown as true,
    },
  });

  function validateResume(): boolean {
    if (!resumeFile) {
      setResumeError("Please attach your resume.");
      return false;
    }
    if (!RESUME_ALLOWED_MIME.includes(resumeFile.type)) {
      setResumeError("Resume must be a PDF or Word document.");
      return false;
    }
    if (resumeFile.size > RESUME_MAX_BYTES) {
      setResumeError("Resume must be 5 MB or smaller.");
      return false;
    }
    setResumeError(null);
    return true;
  }

  function onSubmit(values: FormValues) {
    setServerError(null);
    if (!validateResume() || !resumeFile) return;

    const fd = new FormData();
    fd.set("jobId", jobId);
    fd.set("website", ""); // honeypot
    fd.set("consent", "true");
    fd.set("resume", resumeFile);
    for (const [key, val] of Object.entries(values)) {
      if (key === "consent") continue;
      fd.set(key, typeof val === "string" ? val : "");
    }

    startTransition(async () => {
      const result = await applyToJobAction(fd);
      if (result.ok) setSubmitted(true);
      else setServerError(result.error ?? "Something went wrong. Please try again.");
    });
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-center rounded-xl border border-border bg-card p-12 text-center">
        <div className="flex size-14 items-center justify-center rounded-full bg-success/10 text-success">
          <CheckCircle2 className="size-7" strokeWidth={1.75} />
        </div>
        <h3 className="mt-5 text-xl font-semibold text-foreground">Application received</h3>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
          Thanks for applying. We&apos;ve emailed you a confirmation and our team
          will review your application shortly.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="rounded-xl border border-border bg-card p-6 sm:p-8" noValidate>
      {serverError && (
        <div role="alert" className="mb-6 flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive">
          <AlertCircle className="size-4 shrink-0" />
          {serverError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field label="First Name" error={errors.firstName?.message}>
          <Input id="firstName" placeholder="Jane" aria-invalid={!!errors.firstName} {...register("firstName")} />
        </Field>
        <Field label="Last Name" error={errors.lastName?.message}>
          <Input id="lastName" placeholder="Doe" aria-invalid={!!errors.lastName} {...register("lastName")} />
        </Field>
        <Field label="Email" error={errors.email?.message}>
          <Input id="email" type="email" placeholder="jane@example.com" aria-invalid={!!errors.email} {...register("email")} />
        </Field>
        <Field label="Phone">
          <Input id="phone" type="tel" placeholder="+49 30 1234 5678" {...register("phone")} />
        </Field>
        <Field label="Country">
          <Controller
            control={control}
            name="country"
            render={({ field }) => (
              <Select value={field.value ?? ""} onValueChange={(v) => field.onChange(v ?? "")}>
                <SelectTrigger id="country" className="w-full">
                  <SelectValue placeholder="Select country" />
                </SelectTrigger>
                <SelectContent>
                  {countryOptions.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </Field>
        <Field label="Years of Experience">
          <Input id="yearsOfExperience" placeholder="e.g. 5" {...register("yearsOfExperience")} />
        </Field>
        <Field label="Expected Salary">
          <Input id="expectedSalary" placeholder="e.g. €65,000" {...register("expectedSalary")} />
        </Field>
        <Field label="Notice Period">
          <Input id="noticePeriod" placeholder="e.g. 1 month" {...register("noticePeriod")} />
        </Field>
      </div>

      <div className="mt-5">
        <Field label="Education">
          <Input id="education" placeholder="e.g. BSc Computer Science, TU Berlin" {...register("education")} />
        </Field>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field label="Portfolio">
          <Input id="portfolio" placeholder="https://…" {...register("portfolio")} />
        </Field>
        <Field label="GitHub">
          <Input id="github" placeholder="https://github.com/…" {...register("github")} />
        </Field>
        <Field label="LinkedIn">
          <Input id="linkedin" placeholder="https://linkedin.com/in/…" {...register("linkedin")} />
        </Field>
      </div>

      <div className="mt-5 space-y-2">
        <Label htmlFor="resume">Resume (PDF or Word, max 5 MB)</Label>
        <label
          htmlFor="resume"
          className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-border bg-background px-3 py-2.5 text-sm text-muted-foreground hover:border-primary/40"
        >
          <Paperclip className="size-4 shrink-0" />
          {resumeFile ? (
            <span className="truncate text-foreground">{resumeFile.name}</span>
          ) : (
            "Choose a file…"
          )}
          <input
            id="resume"
            name="resume"
            type="file"
            accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            className="sr-only"
            onChange={(e) => {
              setResumeFile(e.target.files?.[0] ?? null);
              setResumeError(null);
            }}
          />
        </label>
        {resumeError && <p className="text-xs text-destructive">{resumeError}</p>}
      </div>

      <div className="mt-5 space-y-2">
        <Label htmlFor="coverLetter">Cover Letter</Label>
        <Textarea id="coverLetter" rows={5} placeholder="Tell us why you're a great fit for this role." {...register("coverLetter")} />
      </div>

      <div className="mt-5">
        <Controller
          control={control}
          name="consent"
          render={({ field }) => (
            <label className="flex items-start gap-2.5 text-sm text-muted-foreground">
              <Checkbox
                checked={field.value === true}
                onCheckedChange={(checked) => field.onChange(checked === true ? true : undefined)}
                className="mt-0.5"
              />
              I agree to the{" "}
              <Link href="/privacy" className="text-primary hover:underline">
                Privacy Policy
              </Link>
              .
            </label>
          )}
        />
        {errors.consent && <p className="mt-1 text-xs text-destructive">{errors.consent.message}</p>}
      </div>

      <Button type="submit" size="lg" disabled={isPending} className="group mt-7 h-12 w-full text-[0.95rem] sm:w-auto">
        {isPending ? (
          <>
            <LoaderCircle className="size-4 animate-spin" />
            Submitting…
          </>
        ) : (
          <>
            Submit Application
            <Send className="size-4 transition-transform group-hover:translate-x-0.5" />
          </>
        )}
      </Button>
    </form>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
