import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { jobService } from "@/features/careers/services/job-service";
import { ApplyForm } from "@/features/careers/components/apply-form";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const job = await jobService.getPublishedBySlug(slug);
  return { title: job ? `Apply — ${job.title}` : "Apply" };
}

export default async function ApplyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const job = await jobService.getPublishedBySlug(slug);
  if (!job) notFound();

  return (
    <section className="bg-section py-14">
      <div className="mx-auto max-w-3xl px-5 sm:px-6 lg:px-8">
        <Link
          href={`/careers/${job.slug}`}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          Back to role
        </Link>
        <h1 className="mt-5 font-heading text-3xl font-semibold tracking-tight text-foreground">
          Apply — {job.title}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {job.location} · Takes about five minutes.
        </p>
        <div className="mt-8">
          <ApplyForm jobId={job.id} />
        </div>
      </div>
    </section>
  );
}
