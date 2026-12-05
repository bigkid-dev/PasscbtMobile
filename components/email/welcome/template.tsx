// app/emails/WelcomeEmail.tsx
import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Img,
  Link,
  Preview,
  Section,
  Text,
} from "@react-email/components";

interface WelcomeEmailProps {
  firstName: string;
}

export const WelcomeEmail = ({ firstName }: WelcomeEmailProps) => {
  return (
    <Html>
      <Head />
      <Preview>PassCBT — The future of exam preparation starts now</Preview>
      <Body style={main}>
        <Container style={container}>
          {/* Dark gradient hero section */}
          <Section style={heroGradient}>
            <Text style={logo}>PASSCBT</Text>
            <Heading style={heroTitle}>Welcome to the</Heading>
            <Heading style={heroTitleAccent}>Next Generation</Heading>
            <Text style={heroSubtitle}>of Exam Preparation</Text>
          </Section>

          {/* Main content */}
          <Section style={contentSection}>
            <Text style={greeting}>Dear {firstName},</Text>

            <Text style={paragraph}>
              You've just unlocked access to the most intelligent learning
              ecosystem built for the modern scholar. PassCBT doesn't just
              prepare you for exams — it transforms how you learn, retain, and
              perform under pressure.
            </Text>

            <Text style={paragraph}>
              Your personalized dashboard is now live. Inside, you'll discover:
            </Text>

            <Section style={featureGrid}>
              <div style={featureCard}>
                <Text style={featureNumber}>01</Text>
                <Text style={featureTitle}>Adaptive Intelligence</Text>
                <Text style={featureDesc}>
                  AI-powered lessons that evolve with your pace
                </Text>
              </div>
              <div style={featureCard}>
                <Text style={featureNumber}>02</Text>
                <Text style={featureTitle}>Performance Analytics</Text>
                <Text style={featureDesc}>
                  Real-time insights into your strengths and gaps
                </Text>
              </div>
              <div style={featureCard}>
                <Text style={featureNumber}>03</Text>
                <Text style={featureTitle}>Simulation Suite</Text>
                <Text style={featureDesc}>
                  Full exam environments with timed precision
                </Text>
              </div>
            </Section>

            <Section style={quoteSection}>
              <Text style={quoteText}>
                "Success is not accidental. It is the result of deliberate
                preparation, consistent effort, and the right tools."
              </Text>
              <Text style={quoteAuthor}>— PassCBT Philosophy</Text>
            </Section>

            <Section style={buttonContainer}>
              <Button style={button} href="https://passcbt.com/dashboard">
                Enter Your Dashboard
              </Button>
            </Section>

            <Hr style={divider} />

            <Section style={footerSection}>
              <Text style={footerText}>
                PassCBT by Logizon — Precision learning for exceptional results
              </Text>
              <Text style={footerLinks}>
                <Link href="https://passcbt.com/about-us" style={link}>
                  Learn more
                </Link>
                {" • "}
              </Text>
              <Text style={copyright}>
                © 2026 PassCBT by Logizon. All rights reserved.
              </Text>
            </Section>
          </Section>
        </Container>
      </Body>
    </Html>
  );
};

// Modern, premium typography with dark gradient statement
const main = {
  backgroundColor: "#0a0a0a",
  fontFamily:
    '"Inter", -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  padding: "0",
  margin: "0",
};

const container = {
  margin: "0 auto",
  maxWidth: "600px",
  backgroundColor: "#0a0a0a",
  overflow: "hidden" as const,
};

const heroGradient = {
  background: "linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #0a0a0a 100%)",
  padding: "64px 40px 72px 40px",
  textAlign: "center" as const,
  borderBottom: "1px solid rgba(255,255,255,0.05)",
};

const logo = {
  fontSize: "12px",
  fontWeight: "500",
  letterSpacing: "4px",
  color: "#ffffff",
  opacity: 0.6,
  margin: "0 0 32px 0",
  textTransform: "uppercase" as const,
};

const heroTitle = {
  fontSize: "44px",
  fontWeight: "400",
  letterSpacing: "-0.02em",
  color: "#ffffff",
  margin: "0",
  lineHeight: "1.1",
};

const heroTitleAccent = {
  fontSize: "52px",
  fontWeight: "700",
  letterSpacing: "-0.02em",
  background: "linear-gradient(120deg, #ffffff, #a0a0ff)",
  backgroundClip: "text",
  WebkitBackgroundClip: "text",
  color: "transparent",
  margin: "8px 0 0 0",
  lineHeight: "1.1",
};

const heroSubtitle = {
  fontSize: "18px",
  fontWeight: "400",
  color: "rgba(255,255,255,0.6)",
  margin: "24px 0 0 0",
  letterSpacing: "0.3px",
};

const contentSection = {
  padding: "48px 40px 56px 40px",
  backgroundColor: "#0a0a0a",
};

const greeting = {
  fontSize: "18px",
  fontWeight: "500",
  color: "#ffffff",
  margin: "0 0 24px 0",
  letterSpacing: "-0.2px",
};

const paragraph = {
  fontSize: "16px",
  lineHeight: "1.6",
  color: "rgba(255,255,255,0.75)",
  margin: "0 0 20px 0",
  fontWeight: "400",
};

const featureGrid = {
  margin: "40px 0 48px 0",
};

const featureCard = {
  margin: "0 0 32px 0",
  padding: "0",
  borderBottom: "1px solid rgba(255,255,255,0.08)",
  paddingBottom: "24px",
};

const featureNumber = {
  fontSize: "13px",
  fontWeight: "500",
  letterSpacing: "1px",
  color: "rgba(255,255,255,0.4)",
  margin: "0 0 12px 0",
  textTransform: "uppercase" as const,
};

const featureTitle = {
  fontSize: "20px",
  fontWeight: "600",
  color: "#ffffff",
  margin: "0 0 8px 0",
  letterSpacing: "-0.3px",
};

const featureDesc = {
  fontSize: "15px",
  lineHeight: "1.5",
  color: "rgba(255,255,255,0.6)",
  margin: "0",
};

const quoteSection = {
  margin: "40px 0 48px 0",
  padding: "32px",
  borderLeft: "3px solid rgba(255,255,255,0.2)",
  backgroundColor: "rgba(255,255,255,0.02)",
};

const quoteText = {
  fontSize: "18px",
  lineHeight: "1.5",
  fontWeight: "400",
  fontStyle: "italic" as const,
  color: "rgba(255,255,255,0.85)",
  margin: "0 0 16px 0",
  letterSpacing: "-0.2px",
};

const quoteAuthor = {
  fontSize: "13px",
  fontWeight: "400",
  letterSpacing: "0.5px",
  color: "rgba(255,255,255,0.5)",
  margin: "0",
  textTransform: "uppercase" as const,
};

const buttonContainer = {
  textAlign: "center" as const,
  margin: "32px 0 48px 0",
};

const button = {
  backgroundColor: "transparent",
  border: "1px solid rgba(255,255,255,0.2)",
  borderRadius: "0",
  color: "#ffffff",
  fontSize: "14px",
  fontWeight: "500",
  letterSpacing: "1px",
  textDecoration: "none",
  textAlign: "center" as const,
  display: "inline-block",
  padding: "14px 36px",
  textTransform: "uppercase" as const,
  transition: "all 0.2s ease",
};

const divider = {
  borderColor: "rgba(255,255,255,0.08)",
  margin: "0 0 32px 0",
};

const footerSection = {
  textAlign: "center" as const,
};

const footerText = {
  fontSize: "12px",
  color: "rgba(255,255,255,0.4)",
  margin: "0 0 16px 0",
  letterSpacing: "0.3px",
};

const footerLinks = {
  fontSize: "11px",
  color: "rgba(255,255,255,0.3)",
  margin: "0 0 20px 0",
};

const link = {
  color: "rgba(255,255,255,0.4)",
  textDecoration: "underline",
  textUnderlineOffset: "3px",
};

const copyright = {
  fontSize: "11px",
  color: "rgba(255,255,255,0.25)",
  margin: "0",
};

export default WelcomeEmail;
