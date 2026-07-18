"use client";

import { useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { CheckCircle2, Send, LoaderCircle, AlertCircle } from "lucide-react";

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
  countryOptions,
  companySizeOptions,
  industryOptions,
  serviceInterestOptions,
  budgetRangeOptions,
  timelineOptions,
} from "@/lib/contact-data";
import { submitLeadAction } from "@/features/leads/actions/submit-lead";

type SelectFieldKey =
  | "country"
  | "companySize"
  | "industry"
  | "serviceInterest"
  | "budgetRange"
  | "timeline";

const selectFields: {
  key: SelectFieldKey;
  label: string;
  placeholder: string;
  options: string[];
}[] = [
  { key: "country", label: "Country", placeholder: "Select country", options: countryOptions },
  {
    key: "companySize",
    label: "Company Size",
    placeholder: "Select company size",
    options: companySizeOptions,
  },
  {
    key: "industry",
    label: "Industry",
    placeholder: "Select industry",
    options: industryOptions,
  },
  {
    key: "serviceInterest",
    label: "Service Interested In",
    placeholder: "Select a service",
    options: serviceInterestOptions,
  },
  {
    key: "budgetRange",
    label: "Budget Range",
    placeholder: "Select budget range",
    options: budgetRangeOptions,
  },
  {
    key: "timeline",
    label: "Project Timeline",
    placeholder: "Select timeline",
    options: timelineOptions,
  },
];

export function ContactForm() {
  const [selectValues, setSelectValues] = useState<Record<SelectFieldKey, string>>({
    country: "",
    companySize: "",
    industry: "",
    serviceInterest: "",
    budgetRange: "",
    timeline: "",
  });
  const [agreed, setAgreed] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!agreed) {
      setError("Please accept the Privacy Policy to continue.");
      return;
    }

    const fd = new FormData(e.currentTarget);
    const payload = {
      fullName: String(fd.get("fullName") ?? ""),
      companyName: String(fd.get("companyName") ?? ""),
      email: String(fd.get("workEmail") ?? ""),
      phone: String(fd.get("phone") ?? ""),
      message: String(fd.get("message") ?? ""),
      website: String(fd.get("website") ?? ""), // honeypot
      country: selectValues.country,
      companySize: selectValues.companySize,
      industry: selectValues.industry,
      serviceInterested: selectValues.serviceInterest,
      estimatedBudget: selectValues.budgetRange,
      projectTimeline: selectValues.timeline,
      consent: agreed,
    };

    startTransition(async () => {
      const result = await submitLeadAction(payload);
      if (result.ok) {
        setSubmitted(true);
      } else {
        setError(result.error ?? "Something went wrong. Please try again.");
      }
    });
  }

  if (submitted) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col items-center rounded-xl border border-border bg-card p-12 text-center"
      >
        <div className="flex size-14 items-center justify-center rounded-full bg-success/10 text-success">
          <CheckCircle2 className="size-7" strokeWidth={1.75} />
        </div>
        <h3 className="mt-5 text-xl font-semibold text-foreground">
          Thanks — we&apos;ve got it
        </h3>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
          A member of our team will follow up within one business day to
          schedule your discovery call.
        </p>
      </motion.div>
    );
  }

  return (
    <form
      id="contact-form"
      onSubmit={handleSubmit}
      className="scroll-mt-24 rounded-xl border border-border bg-card p-6 sm:p-8"
    >
      {/* Honeypot — hidden from humans, tempting to bots. */}
      <div aria-hidden="true" className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="website">Leave this field empty</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {error && (
        <div
          role="alert"
          className="mb-6 flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
        >
          <AlertCircle className="size-4 shrink-0" />
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="fullName">Full Name</Label>
          <Input id="fullName" name="fullName" required placeholder="Jane Doe" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="companyName">Company Name</Label>
          <Input id="companyName" name="companyName" required placeholder="Acme GmbH" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="workEmail">Work Email</Label>
          <Input
            id="workEmail"
            name="workEmail"
            type="email"
            required
            placeholder="jane@acme.com"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" name="phone" type="tel" placeholder="+49 30 1234 5678" />
        </div>

        {selectFields.map((field) => (
          <div key={field.key} className="space-y-2">
            <Label htmlFor={field.key}>{field.label}</Label>
            <Select
              value={selectValues[field.key]}
              onValueChange={(value) =>
                setSelectValues((prev) => ({ ...prev, [field.key]: value as string }))
              }
            >
              <SelectTrigger id={field.key} className="w-full">
                <SelectValue placeholder={field.placeholder} />
              </SelectTrigger>
              <SelectContent>
                {field.options.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ))}
      </div>

      <div className="mt-5 space-y-2">
        <Label htmlFor="message">Message</Label>
        <Textarea
          id="message"
          name="message"
          required
          rows={5}
          placeholder="Tell us about your project, your current team, and what you're trying to solve."
        />
      </div>

      <label className="mt-5 flex items-start gap-2.5 text-sm text-muted-foreground">
        <Checkbox
          checked={agreed}
          onCheckedChange={(checked) => setAgreed(checked === true)}
          required
          className="mt-0.5"
        />
        I agree to the{" "}
        <Link href="/privacy" className="text-primary hover:underline">
          Privacy Policy
        </Link>
        .
      </label>

      <Button
        type="submit"
        size="lg"
        disabled={isPending}
        className="group mt-7 h-12 w-full text-[0.95rem] sm:w-auto"
      >
        {isPending ? (
          <>
            <LoaderCircle className="size-4 animate-spin" />
            Sending…
          </>
        ) : (
          <>
            Send Message
            <Send className="size-4 transition-transform group-hover:translate-x-0.5" />
          </>
        )}
      </Button>
    </form>
  );
}
