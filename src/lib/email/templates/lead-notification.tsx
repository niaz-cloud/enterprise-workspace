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
  Link,
} from "@react-email/components";

export type LeadNotificationProps = {
  fullName: string;
  companyName: string;
  email: string;
  phone?: string | null;
  country?: string | null;
  industry?: string | null;
  serviceInterested?: string | null;
  estimatedBudget?: string | null;
  projectTimeline?: string | null;
  message: string;
  adminUrl: string;
};

const main = { backgroundColor: "#f8fafc", fontFamily: "Inter, Arial, sans-serif", padding: "24px 0" };
const container = { backgroundColor: "#ffffff", borderRadius: "12px", border: "1px solid #e2e8f0", maxWidth: "560px", margin: "0 auto", padding: "32px" };
const h1 = { color: "#0f172a", fontSize: "20px", fontWeight: 600, margin: "0 0 4px" };
const sub = { color: "#64748b", fontSize: "13px", margin: "0 0 16px" };
const label = { color: "#64748b", fontSize: "11px", fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase" as const, margin: "0 0 4px" };
const value = { color: "#0f172a", fontSize: "14px", lineHeight: "20px", margin: "0 0 12px" };
const hr = { borderColor: "#e2e8f0", margin: "20px 0" };
const button = { display: "inline-block", backgroundColor: "#2563eb", color: "#ffffff", fontSize: "14px", fontWeight: 600, textDecoration: "none", padding: "10px 20px", borderRadius: "8px" };
const footer = { color: "#94a3b8", fontSize: "12px", margin: "16px 0 0" };

function Field({ label: l, children }: { label: string; children: React.ReactNode }) {
  if (!children) return null;
  return (
    <>
      <Text style={label}>{l}</Text>
      <Text style={value}>{children}</Text>
    </>
  );
}

export function LeadNotificationEmail(props: LeadNotificationProps) {
  return (
    <Html>
      <Head />
      <Preview>
        New lead: {props.companyName} — {props.fullName}
      </Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>New lead received</Heading>
          <Text style={sub}>
            {props.companyName} · {props.fullName}
          </Text>
          <Section>
            <Field label="Contact">{props.fullName}</Field>
            <Field label="Company">{props.companyName}</Field>
            <Field label="Email">{props.email}</Field>
            <Field label="Phone">{props.phone}</Field>
            <Field label="Country">{props.country}</Field>
            <Field label="Industry">{props.industry}</Field>
            <Field label="Service interested in">{props.serviceInterested}</Field>
            <Field label="Estimated budget">{props.estimatedBudget}</Field>
            <Field label="Project timeline">{props.projectTimeline}</Field>
            <Field label="Message">{props.message}</Field>
          </Section>
          <Hr style={hr} />
          <Link href={props.adminUrl} style={button}>
            Open in admin
          </Link>
          <Text style={footer}>Nexora Tech · Lead Management</Text>
        </Container>
      </Body>
    </Html>
  );
}

export default LeadNotificationEmail;
