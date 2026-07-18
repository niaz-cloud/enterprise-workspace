import { sendEmail } from "@/lib/email/client";
import { logger } from "@/lib/logger";
import type { Application } from "@/generated/prisma/client";
import { formatDateTime } from "@/features/careers/lib/format";
import { labelEnum, INTERVIEW_TYPE_LABELS } from "@/features/careers/lib/constants";
import {
  ApplicationConfirmationEmail,
  InterviewInvitationEmail,
  InterviewReminderEmail,
  OfferEmail,
  RejectionEmail,
} from "@/features/careers/emails/templates";

/** All senders swallow failures — an email problem must never fail the action. */

export async function sendApplicationConfirmation(
  application: Pick<Application, "email" | "firstName">,
  jobTitle: string
): Promise<void> {
  const res = await sendEmail({
    to: application.email,
    subject: `We've received your application — ${jobTitle}`,
    react: (
      <ApplicationConfirmationEmail
        firstName={application.firstName}
        jobTitle={jobTitle}
      />
    ),
  });
  if (!res.ok) logger.error("Application confirmation email failed", { to: application.email });
}

export async function sendInterviewInvitation(
  application: Pick<Application, "email" | "firstName">,
  jobTitle: string,
  interview: { type: string; scheduledAt: Date; location?: string | null }
): Promise<void> {
  await sendEmail({
    to: application.email,
    subject: `Interview invitation — ${jobTitle}`,
    react: (
      <InterviewInvitationEmail
        firstName={application.firstName}
        jobTitle={jobTitle}
        interviewType={labelEnum(INTERVIEW_TYPE_LABELS, interview.type)}
        scheduledAt={formatDateTime(interview.scheduledAt)}
        location={interview.location}
      />
    ),
  });
}

export async function sendInterviewReminder(
  application: Pick<Application, "email" | "firstName">,
  jobTitle: string,
  interview: { scheduledAt: Date; location?: string | null }
): Promise<void> {
  await sendEmail({
    to: application.email,
    subject: `Reminder: your ${jobTitle} interview`,
    react: (
      <InterviewReminderEmail
        firstName={application.firstName}
        jobTitle={jobTitle}
        scheduledAt={formatDateTime(interview.scheduledAt)}
        location={interview.location}
      />
    ),
  });
}

export async function sendOfferEmail(
  application: Pick<Application, "email" | "firstName">,
  jobTitle: string
): Promise<void> {
  await sendEmail({
    to: application.email,
    subject: `An offer for the ${jobTitle} role`,
    react: <OfferEmail firstName={application.firstName} jobTitle={jobTitle} />,
  });
}

export async function sendRejectionEmail(
  application: Pick<Application, "email" | "firstName">,
  jobTitle: string
): Promise<void> {
  await sendEmail({
    to: application.email,
    subject: `Update on your ${jobTitle} application`,
    react: <RejectionEmail firstName={application.firstName} jobTitle={jobTitle} />,
  });
}
