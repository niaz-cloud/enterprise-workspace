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

const main = { backgroundColor: "#f3f6fa", fontFamily: "Inter, Arial, sans-serif", padding: "24px 0" };
const container = { backgroundColor: "#ffffff", borderRadius: "12px", border: "1px solid #d7dfea", maxWidth: "560px", margin: "0 auto", padding: "32px" };
const tag = { color: "#1d4ed8", fontSize: "11px", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase" as const, margin: "0 0 8px" };
const h1 = { color: "#101828", fontSize: "20px", fontWeight: 600, margin: "0 0 8px" };
const value = { color: "#17233a", fontSize: "14px", lineHeight: "22px", margin: "0 0 8px" };
const hr = { borderColor: "#d7dfea", margin: "20px 0" };
const button = { display: "inline-block", backgroundColor: "#1d4ed8", color: "#ffffff", fontSize: "14px", fontWeight: 600, textDecoration: "none", padding: "10px 20px", borderRadius: "8px" };
const footer = { color: "#8a96a8", fontSize: "12px", margin: "16px 0 0" };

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
            View in Midvoy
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
