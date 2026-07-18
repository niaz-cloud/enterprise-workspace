"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller, type Control } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { LoaderCircle, AlertCircle, Save } from "lucide-react";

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
import {
  EMPLOYMENT_TYPE_LABELS,
  EMPLOYMENT_TYPE_ORDER,
  EXPERIENCE_LEVEL_LABELS,
  EXPERIENCE_LEVEL_ORDER,
  WORK_MODE_LABELS,
  WORK_MODE_ORDER,
  labelEnum,
} from "@/features/careers/lib/constants";
import {
  createJobAction,
  updateJobAction,
} from "@/features/careers/actions/job-actions";

const jobFormSchema = z.object({
  title: z.string().trim().min(3, "Title is required"),
  slug: z.string().trim().optional(),
  department: z.string().trim().optional(),
  employmentType: z.string().min(1, "Required"),
  experienceLevel: z.string().min(1, "Required"),
  workMode: z.string().min(1, "Required"),
  location: z.string().trim().min(1, "Location is required"),
  salaryRange: z.string().trim().optional(),
  technologyStack: z.string().optional(),
  description: z.string().trim().min(10, "Description is too short"),
  responsibilities: z.string().optional(),
  requirements: z.string().optional(),
  benefits: z.string().optional(),
  isPublished: z.boolean().optional(),
});

export type JobFormValues = z.infer<typeof jobFormSchema>;

const toList = (s?: string) =>
  (s ?? "").split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
const toTech = (s?: string) =>
  (s ?? "").split(/[\n,]/).map((x) => x.trim()).filter(Boolean);

function EnumSelect({
  control,
  name,
  options,
  labels,
  placeholder,
}: {
  control: Control<JobFormValues>;
  name: "employmentType" | "experienceLevel" | "workMode";
  options: string[];
  labels: Record<string, string>;
  placeholder: string;
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <Select value={field.value ?? ""} onValueChange={(v) => field.onChange(v ?? "")}>
          <SelectTrigger id={name} className="w-full">
            <SelectValue placeholder={placeholder}>
              {(v: string | null) => (v ? labelEnum(labels, v) : placeholder)}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {options.map((o) => (
              <SelectItem key={o} value={o}>
                {labelEnum(labels, o)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    />
  );
}

export function JobForm({
  mode,
  jobId,
  initial,
}: {
  mode: "create" | "edit";
  jobId?: string;
  initial?: Partial<JobFormValues>;
}) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [savedNote, setSavedNote] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<JobFormValues>({
    resolver: zodResolver(jobFormSchema),
    defaultValues: {
      title: "",
      employmentType: "FULL_TIME",
      experienceLevel: "MID",
      workMode: "HYBRID",
      location: "",
      description: "",
      isPublished: false,
      ...initial,
    },
  });

  function onSubmit(values: JobFormValues) {
    setServerError(null);
    setSavedNote(null);

    const input = {
      title: values.title,
      slug: values.slug || undefined,
      department: values.department || undefined,
      employmentType: values.employmentType,
      experienceLevel: values.experienceLevel,
      workMode: values.workMode,
      location: values.location,
      salaryRange: values.salaryRange || undefined,
      technologyStack: toTech(values.technologyStack),
      description: values.description,
      responsibilities: toList(values.responsibilities),
      requirements: toList(values.requirements),
      benefits: toList(values.benefits),
      isPublished: !!values.isPublished,
    };

    startTransition(async () => {
      const result =
        mode === "create"
          ? await createJobAction(input)
          : await updateJobAction(jobId!, input);

      if (result.ok) {
        if (mode === "create" && result.id) {
          router.push(`/admin/jobs/${result.id}`);
        } else {
          setSavedNote("Changes saved.");
          router.refresh();
        }
      } else {
        setServerError(result.error);
      }
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
      {serverError && (
        <div role="alert" className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive">
          <AlertCircle className="size-4 shrink-0" />
          {serverError}
        </div>
      )}
      {savedNote && (
        <div className="rounded-lg border border-success/30 bg-success/10 px-3 py-2.5 text-sm text-success">
          {savedNote}
        </div>
      )}

      <div className="rounded-xl border border-border bg-card p-6">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="title">Title</Label>
            <Input id="title" placeholder="Senior Full-Stack Engineer" aria-invalid={!!errors.title} {...register("title")} />
            {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="department">Department</Label>
            <Input id="department" placeholder="Engineering" {...register("department")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="slug">Slug (optional)</Label>
            <Input id="slug" placeholder="auto-generated from title" {...register("slug")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="employmentType">Employment type</Label>
            <EnumSelect control={control} name="employmentType" options={EMPLOYMENT_TYPE_ORDER} labels={EMPLOYMENT_TYPE_LABELS} placeholder="Select" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="experienceLevel">Experience level</Label>
            <EnumSelect control={control} name="experienceLevel" options={EXPERIENCE_LEVEL_ORDER} labels={EXPERIENCE_LEVEL_LABELS} placeholder="Select" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="workMode">Work mode</Label>
            <EnumSelect control={control} name="workMode" options={WORK_MODE_ORDER} labels={WORK_MODE_LABELS} placeholder="Select" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="location">Location</Label>
            <Input id="location" placeholder="Dhaka, Bangladesh" aria-invalid={!!errors.location} {...register("location")} />
            {errors.location && <p className="text-xs text-destructive">{errors.location.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="salaryRange">Salary range (optional)</Label>
            <Input id="salaryRange" placeholder="€60,000 – €85,000" {...register("salaryRange")} />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="technologyStack">Technology stack (comma or line separated)</Label>
            <Textarea id="technologyStack" rows={2} placeholder="React, Node.js, TypeScript, PostgreSQL" {...register("technologyStack")} />
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-6 space-y-5">
        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <Textarea id="description" rows={5} placeholder="Summarize the role and team…" aria-invalid={!!errors.description} {...register("description")} />
          {errors.description && <p className="text-xs text-destructive">{errors.description.message}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="responsibilities">Responsibilities (one per line)</Label>
          <Textarea id="responsibilities" rows={4} {...register("responsibilities")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="requirements">Requirements (one per line)</Label>
          <Textarea id="requirements" rows={4} {...register("requirements")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="benefits">Benefits (one per line)</Label>
          <Textarea id="benefits" rows={3} {...register("benefits")} />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-card p-6">
        <Controller
          control={control}
          name="isPublished"
          render={({ field }) => (
            <label className="flex items-center gap-2.5 text-sm text-foreground">
              <Checkbox checked={field.value === true} onCheckedChange={(c) => field.onChange(c === true)} />
              Published (visible on the public careers page)
            </label>
          )}
        />
        <Button type="submit" disabled={isPending} className="group">
          {isPending ? <LoaderCircle className="size-4 animate-spin" /> : <Save className="size-4" />}
          {mode === "create" ? "Create job" : "Save changes"}
        </Button>
      </div>
    </form>
  );
}
