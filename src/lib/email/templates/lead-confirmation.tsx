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

export type LeadConfirmationProps = {
  fullName: string;
  companyName: string;
  serviceInterested?: string | null;
  message: string;
};

const main = { backgroundColor: "#f3f6fa", fontFamily: "Inter, Arial, sans-serif", padding: "24px 0" };
const container = { backgroundColor: "#ffffff", borderRadius: "12px", border: "1px solid #d7dfea", maxWidth: "560px", margin: "0 auto", padding: "32px" };
const h1 = { color: "#101828", fontSize: "22px", fontWeight: 600, margin: "0 0 8px" };
const p = { color: "#17233a", fontSize: "14px", lineHeight: "22px", margin: "0 0 12px" };
const label = { color: "#526176", fontSize: "11px", fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase" as const, margin: "0 0 6px" };
const value = { color: "#101828", fontSize: "14px", lineHeight: "20px", margin: "0 0 10px" };
const hr = { borderColor: "#d7dfea", margin: "20px 0" };
const footer = { color: "#8a96a8", fontSize: "12px", margin: "0" };

export function LeadConfirmationEmail({
  fullName,
  companyName,
  serviceInterested,
  message,
}: LeadConfirmationProps) {
  return (
    <Html>
      <Head />
      <Preview>Thanks for contacting Midvoy — we&apos;ll be in touch shortly</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>Thanks for reaching out</Heading>
          <Text style={p}>Hi {fullName.split(" ")[0]},</Text>
          <Text style={p}>
            We&apos;ve received your inquiry and a member of our team will follow
            up within one business day to schedule your discovery call. Here&apos;s
            a copy of what you sent us.
          </Text>
          <Hr style={hr} />
          <Section>
            <Text style={label}>Company</Text>
            <Text style={value}>{companyName}</Text>
            {serviceInterested ? (
              <>
                <Text style={label}>Service interested in</Text>
                <Text style={value}>{serviceInterested}</Text>
              </>
            ) : null}
            <Text style={label}>Message</Text>
            <Text style={value}>{message}</Text>
          </Section>
          <Hr style={hr} />
          <Text style={footer}>
            Midvoy · Gulshan Avenue, Dhaka 1212, Bangladesh
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

export default LeadConfirmationEmail;
