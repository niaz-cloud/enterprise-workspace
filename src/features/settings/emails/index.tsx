import {
  Html,
  Head,
  Preview,
  Body,
  Container,
  Heading,
  Text,
} from "@react-email/components";

import { sendEmail, isEmailConfigured } from "@/lib/email/client";

const main = { backgroundColor: "#f8fafc", fontFamily: "Inter, Arial, sans-serif", padding: "24px 0" };
const container = { backgroundColor: "#ffffff", borderRadius: "12px", border: "1px solid #e2e8f0", maxWidth: "520px", margin: "0 auto", padding: "32px" };
const h1 = { color: "#0f172a", fontSize: "20px", fontWeight: 600, margin: "0 0 8px" };
const body = { color: "#334155", fontSize: "14px", lineHeight: "22px", margin: "0" };

function TestEmail({ senderName }: { senderName: string }) {
  return (
    <Html>
      <Head />
      <Preview>Nexora Tech email configuration test</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>Email configuration works ✅</Heading>
          <Text style={body}>
            This is a test message from {senderName}. If you received it, your platform’s email delivery is configured
            correctly.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

/** Sends a configuration test email. Never throws. */
export async function sendTestEmail(to: string, senderName: string): Promise<{ ok: boolean; skipped: boolean }> {
  if (!isEmailConfigured()) return { ok: false, skipped: true };
  const result = await sendEmail({
    to,
    subject: "Nexora Tech — email configuration test",
    react: <TestEmail senderName={senderName} />,
  });
  return { ok: result.ok, skipped: false };
}
