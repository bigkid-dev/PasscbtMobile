import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from "@react-email/components";

interface ExamOutreachEmailProps {
  studentName?: string;
  studentEmail?: string;
  examDate?: string;
  paymentLink?: string;
}

export const ExamOutreachEmail = ({
  studentName = "Student",
  studentEmail = "student@example.com",
  examDate = "in 1-3 days",
  paymentLink = "https://passcbt.com/pricing",
}: ExamOutreachEmailProps) => {
  const previewText = `Your exam is ${examDate}. Strategic preparation starts now.`;

  return (
    <Html>
      <Head />
      <Preview>{previewText}</Preview>
      <Body style={main}>
        <Container style={container}>
          {/* Dark gradient hero section */}
          <Section style={heroGradient}>
            <Text style={logo}>PASSCBT</Text>
            <Heading style={heroTitle}>Your Exam is</Heading>
            <Heading style={heroTitleAccent}>Approaching Fast</Heading>
            <Text style={heroSubtitle}>
              Strategic preparation for optimal results
            </Text>
          </Section>

          {/* Main content */}
          <Section style={contentSection}>
            <Text style={greeting}>Dear {studentName},</Text>

            <Text style={paragraph}>
              With approximately {examDate.replace("in ", "")} remaining until
              your examination, the window for strategic preparation is
              narrowing. Research consistently shows that candidates who
              dedicate these final days to targeted question practice
              significantly outperform those who don't.
            </Text>

            <Text style={paragraph}>
              That's why we've curated something exceptional for you — the
              PassCBT Exam Success Bundle.
            </Text>

            {/* Features - Premium style */}
            <Section style={featureGrid}>
              <div style={featureCard}>
                <Text style={featureNumber}>01</Text>
                <Text style={featureTitle}>12,000+ Past Questions</Text>
                <Text style={featureDesc}>
                  Comprehensive database spanning WAEC, JAMB, and Post-UTME
                  examinations
                </Text>
              </div>
              <div style={featureCard}>
                <Text style={featureNumber}>02</Text>
                <Text style={featureTitle}>Adaptive Simulation</Text>
                <Text style={featureDesc}>
                  Timed environments that replicate actual exam conditions with
                  precision
                </Text>
              </div>
              <div style={featureCard}>
                <Text style={featureNumber}>03</Text>
                <Text style={featureTitle}>Intelligent Analytics</Text>
                <Text style={featureDesc}>
                  Real-time performance tracking identifying your strengths and
                  improvement areas
                </Text>
              </div>
              <div style={featureCard}>
                <Text style={featureNumber}>04</Text>
                <Text style={featureTitle}>Expert Explanations</Text>
                <Text style={featureDesc}>
                  Detailed rationales for every question — understanding the
                  "why" behind each answer
                </Text>
              </div>
            </Section>

            {/* Pricing Section - Clean and premium */}
            <Section style={pricingSection}>
              <Text style={pricingLabel}>Limited Offer</Text>
              <div style={priceContainer}>
                <Text style={currencySymbol}>₦</Text>
                <Text style={priceAmount}>2,000</Text>
              </div>
              <Text style={priceDuration}>Full access · 3 months</Text>
              <Text style={priceNote}>
                Bank transfer only · Instant activation
              </Text>
            </Section>

            {/* Primary CTA Button */}
            <Section style={buttonContainer}>
              <Button style={buttonPrimary} href={paymentLink}>
                Subscribe Now — ₦2,000
              </Button>
            </Section>

            {/* Value proposition */}
            <Section style={valueSection}>
              <Text style={valueTitle}>What this unlocks for you:</Text>
              <Text style={valueItem}>✓ WAEC preparation mastery</Text>
              <Text style={valueItem}>✓ Post-UTME readiness</Text>
              <Text style={valueItem}>✓ JAMB practice simulations</Text>
              <Text style={valueItem}>
                ✓ Access across all your devices
              </Text>
            </Section>

            <Section style={quoteSection}>
              <Text style={quoteText}>
                "Preparation is not about how much time you have — it's about
                how strategically you use it."
              </Text>
              <Text style={quoteAuthor}>— PassCBT Philosophy</Text>
            </Section>

            {/* Secondary CTA */}
            <Section style={secondaryButtonContainer}>
              <Button style={buttonSecondary} href={paymentLink}>
                Secure Your Access →
              </Button>
            </Section>

            <Hr style={divider} />

            <Section style={footerSection}>
              <Text style={footerText}>
                PassCBT by Logizon — Precision learning for exceptional results
              </Text>
              <Text style={footerLinks}>
                <Link href="https://passcbt.com" style={link}>
                  About PassCBT
                </Link>
             </Text>
              <Text style={copyright}>
                © 2026 PassCBT by Logizon. All rights reserved.
              </Text>
              <Text style={disclaimer}>
                You received this email because you registered for an exam on
                our platform.
              </Text>
            </Section>
          </Section>
        </Container>
      </Body>
    </Html>
  );
};

export default ExamOutreachEmail;

// Premium dark theme styling - consistent with Welcome Email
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
  background: "#ffffff",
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
  margin: "40px 0 32px 0",
};

const featureCard = {
  margin: "0 0 28px 0",
  padding: "0",
  borderBottom: "1px solid rgba(255,255,255,0.08)",
  paddingBottom: "20px",
};

const featureNumber = {
  fontSize: "12px",
  fontWeight: "500",
  letterSpacing: "1px",
  color: "rgba(255,255,255,0.35)",
  margin: "0 0 10px 0",
  textTransform: "uppercase" as const,
};

const featureTitle = {
  fontSize: "18px",
  fontWeight: "600",
  color: "#ffffff",
  margin: "0 0 6px 0",
  letterSpacing: "-0.3px",
};

const featureDesc = {
  fontSize: "14px",
  lineHeight: "1.5",
  color: "rgba(255,255,255,0.55)",
  margin: "0",
};

const pricingSection = {
  textAlign: "center" as const,
  margin: "40px 0 32px 0",
  padding: "32px",
  backgroundColor: "rgba(255,255,255,0.02)",
  border: "1px solid rgba(255,255,255,0.05)",
};

const pricingLabel = {
  fontSize: "11px",
  fontWeight: "500",
  letterSpacing: "3px",
  color: "rgba(255,255,255,0.45)",
  margin: "0 0 20px 0",
  textTransform: "uppercase" as const,
};

const priceContainer = {
  display: "flex" as const,
  alignItems: "baseline" as const,
  justifyContent: "center" as const,
  margin: "0 0 12px 0",
};

const currencySymbol = {
  fontSize: "28px",
  fontWeight: "500",
  color: "#ffffff",
  margin: "0 4px 0 0",
};

const priceAmount = {
  fontSize: "64px",
  fontWeight: "700",
  letterSpacing: "-0.02em",
  color: "#ffffff",
  margin: "0",
  lineHeight: "1",
};

const priceDuration = {
  fontSize: "13px",
  color: "rgba(255,255,255,0.5)",
  margin: "0 0 16px 0",
  letterSpacing: "0.3px",
};

const priceNote = {
  fontSize: "11px",
  color: "rgba(255,255,255,0.35)",
  margin: "0",
};

const buttonContainer = {
  textAlign: "center" as const,
  margin: "16px 0 32px 0",
};

const buttonPrimary = {
  backgroundColor: "#ffffff",
  borderRadius: "0",
  color: "#0a0a0a",
  fontSize: "14px",
  fontWeight: "600",
  letterSpacing: "1px",
  textDecoration: "none",
  textAlign: "center" as const,
  display: "inline-block",
  padding: "16px 40px",
  textTransform: "uppercase" as const,
};

const valueSection = {
  margin: "32px 0 24px 0",
  padding: "24px",
  backgroundColor: "rgba(255,255,255,0.02)",
};

const valueTitle = {
  fontSize: "14px",
  fontWeight: "600",
  color: "rgba(255,255,255,0.7)",
  margin: "0 0 16px 0",
  letterSpacing: "0.5px",
  textTransform: "uppercase" as const,
};

const valueItem = {
  fontSize: "14px",
  color: "rgba(255,255,255,0.6)",
  margin: "0 0 10px 0",
  lineHeight: "1.5",
};

const quoteSection = {
  margin: "40px 0 32px 0",
  padding: "28px 24px",
  borderLeft: "3px solid rgba(255,255,255,0.15)",
  backgroundColor: "rgba(255,255,255,0.02)",
};

const quoteText = {
  fontSize: "16px",
  lineHeight: "1.5",
  fontWeight: "400",
  fontStyle: "italic" as const,
  color: "rgba(255,255,255,0.8)",
  margin: "0 0 12px 0",
  letterSpacing: "-0.2px",
};

const quoteAuthor = {
  fontSize: "11px",
  fontWeight: "400",
  letterSpacing: "0.5px",
  color: "rgba(255,255,255,0.4)",
  margin: "0",
  textTransform: "uppercase" as const,
};

const secondaryButtonContainer = {
  textAlign: "center" as const,
  margin: "16px 0 40px 0",
};

const buttonSecondary = {
  backgroundColor: "transparent",
  border: "1px solid rgba(255,255,255,0.15)",
  borderRadius: "0",
  color: "rgba(255,255,255,0.7)",
  fontSize: "13px",
  fontWeight: "500",
  letterSpacing: "0.5px",
  textDecoration: "none",
  textAlign: "center" as const,
  display: "inline-block",
  padding: "12px 32px",
};

const divider = {
  borderColor: "rgba(255,255,255,0.06)",
  margin: "0 0 32px 0",
};

const footerSection = {
  textAlign: "center" as const,
};

const footerText = {
  fontSize: "11px",
  color: "rgba(255,255,255,0.35)",
  margin: "0 0 16px 0",
  letterSpacing: "0.3px",
};

const footerLinks = {
  fontSize: "10px",
  color: "rgba(255,255,255,0.25)",
  margin: "0 0 20px 0",
};

const link = {
  color: "rgba(255,255,255,0.35)",
  textDecoration: "underline",
  textUnderlineOffset: "3px",
};

const copyright = {
  fontSize: "10px",
  color: "rgba(255,255,255,0.2)",
  margin: "0 0 12px 0",
};

const disclaimer = {
  fontSize: "10px",
  color: "rgba(255,255,255,0.15)",
  margin: "0",
};