import {
  Html,
  Head,
  Preview,
  Body,
  Container,
  Section,
  Heading,
  Text,
  Hr,
} from "@react-email/components";

const main = { backgroundColor: "#f8fafc", fontFamily: "Inter, Arial, sans-serif", padding: "24px 0" };
const container = { backgroundColor: "#ffffff", borderRadius: "12px", border: "1px solid #e2e8f0", maxWidth: "560px", margin: "0 auto", padding: "32px" };
const h1 = { color: "#0f172a", fontSize: "20px", fontWeight: 600, margin: "0 0 8px" };
const p = { color: "#334155", fontSize: "14px", lineHeight: "22px", margin: "0 0 12px" };
const label = { color: "#64748b", fontSize: "11px", fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase" as const, margin: "0 0 4px" };
const value = { color: "#0f172a", fontSize: "14px", lineHeight: "20px", margin: "0 0 10px" };
const hr = { borderColor: "#e2e8f0", margin: "20px 0" };
const footer = { color: "#94a3b8", fontSize: "12px", margin: "0" };

function Shell({ preview, children }: { preview: string; children: React.ReactNode }) {
  return (
    <Html>
      <Head />
      <Preview>{preview}</Preview>
      <Body style={main}>
        <Container style={container}>
          {children}
          <Hr style={hr} />
          <Text style={footer}>Nexora Technologies Ltd. · Talent Team</Text>
        </Container>
      </Body>
    </Html>
  );
}

export function ApplicationConfirmationEmail({
  firstName,
  jobTitle,
}: {
  firstName: string;
  jobTitle: string;
}) {
  return (
    <Shell preview={`We've received your application for ${jobTitle}`}>
      <Heading style={h1}>Application received</Heading>
      <Text style={p}>Hi {firstName},</Text>
      <Text style={p}>
        Thank you for applying for the <strong>{jobTitle}</strong> role at Nexora
        Tech. We&apos;ve received your application and our talent team will review
        it shortly. If your background is a good match, we&apos;ll be in touch to
        arrange the next steps.
      </Text>
    </Shell>
  );
}

export function InterviewInvitationEmail({
  firstName,
  jobTitle,
  interviewType,
  scheduledAt,
  location,
}: {
  firstName: string;
  jobTitle: string;
  interviewType: string;
  scheduledAt: string;
  location?: string | null;
}) {
  return (
    <Shell preview={`Interview invitation — ${jobTitle}`}>
      <Heading style={h1}>You&apos;re invited to interview</Heading>
      <Text style={p}>Hi {firstName},</Text>
      <Text style={p}>
        We&apos;d like to invite you to interview for the{" "}
        <strong>{jobTitle}</strong> role. Here are the details:
      </Text>
      <Section>
        <Text style={label}>Type</Text>
        <Text style={value}>{interviewType}</Text>
        <Text style={label}>When</Text>
        <Text style={value}>{scheduledAt}</Text>
        {location ? (
          <>
            <Text style={label}>Where / link</Text>
            <Text style={value}>{location}</Text>
          </>
        ) : null}
      </Section>
      <Text style={p}>Please reply to confirm the time works for you.</Text>
    </Shell>
  );
}

export function InterviewReminderEmail({
  firstName,
  jobTitle,
  scheduledAt,
  location,
}: {
  firstName: string;
  jobTitle: string;
  scheduledAt: string;
  location?: string | null;
}) {
  return (
    <Shell preview={`Reminder: your ${jobTitle} interview`}>
      <Heading style={h1}>Interview reminder</Heading>
      <Text style={p}>Hi {firstName},</Text>
      <Text style={p}>
        A quick reminder about your upcoming interview for the{" "}
        <strong>{jobTitle}</strong> role, scheduled for{" "}
        <strong>{scheduledAt}</strong>
        {location ? ` (${location})` : ""}. We look forward to speaking with you.
      </Text>
    </Shell>
  );
}

export function OfferEmail({
  firstName,
  jobTitle,
}: {
  firstName: string;
  jobTitle: string;
}) {
  return (
    <Shell preview={`An offer for the ${jobTitle} role`}>
      <Heading style={h1}>We&apos;d love for you to join us</Heading>
      <Text style={p}>Hi {firstName},</Text>
      <Text style={p}>
        We&apos;re delighted to move forward with an offer for the{" "}
        <strong>{jobTitle}</strong> role at Nexora Tech. A member of our team
        will follow up with the formal offer details and next steps. Congratulations!
      </Text>
    </Shell>
  );
}

export function RejectionEmail({
  firstName,
  jobTitle,
}: {
  firstName: string;
  jobTitle: string;
}) {
  return (
    <Shell preview={`Update on your ${jobTitle} application`}>
      <Heading style={h1}>Update on your application</Heading>
      <Text style={p}>Hi {firstName},</Text>
      <Text style={p}>
        Thank you for your interest in the <strong>{jobTitle}</strong> role and
        for the time you invested in our process. After careful consideration, we
        won&apos;t be moving forward at this time. We were genuinely impressed by
        many aspects of your background and encourage you to apply for future
        roles that match your experience.
      </Text>
    </Shell>
  );
}
