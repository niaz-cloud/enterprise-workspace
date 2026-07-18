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

export type NotificationEmailProps = {
  recipientName: string;
  title: string;
  body: string;
  moduleLabel: string;
  priority: string;
  actionUrl: string;
};

const main = { backgroundColor: "#f8fafc", fontFamily: "Inter, Arial, sans-serif", padding: "24px 0" };
const container = { backgroundColor: "#ffffff", borderRadius: "12px", border: "1px solid #e2e8f0", maxWidth: "560px", margin: "0 auto", padding: "32px" };
const tag = { color: "#2563eb", fontSize: "11px", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase" as const, margin: "0 0 8px" };
const h1 = { color: "#0f172a", fontSize: "20px", fontWeight: 600, margin: "0 0 8px" };
const value = { color: "#334155", fontSize: "14px", lineHeight: "22px", margin: "0 0 8px" };
const hr = { borderColor: "#e2e8f0", margin: "20px 0" };
const button = { display: "inline-block", backgroundColor: "#2563eb", color: "#ffffff", fontSize: "14px", fontWeight: 600, textDecoration: "none", padding: "10px 20px", borderRadius: "8px" };
const footer = { color: "#94a3b8", fontSize: "12px", margin: "16px 0 0" };

export function NotificationEmail(props: NotificationEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>{props.title}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Text style={tag}>
            {props.moduleLabel} · {props.priority}
          </Text>
          <Heading style={h1}>{props.title}</Heading>
          <Section>
            <Text style={value}>Hi {props.recipientName},</Text>
            <Text style={value}>{props.body}</Text>
          </Section>
          <Hr style={hr} />
          <Link href={props.actionUrl} style={button}>
            View in Nexora Tech
          </Link>
          <Text style={footer}>
            You’re receiving this because email notifications are enabled. Manage them in your notification preferences.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

export default NotificationEmail;
