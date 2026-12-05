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

interface ExamResultEmailProps {
  studentName?: string;
  studentEmail?: string;
  examTitle?: string;
  score?: number;
  totalQuestions?: number;
  percentage?: number;
  performanceMessage?: string;
  dashboardLink?: string;
  pricingLink?: string;
}

export const ExamResultEmail = ({
  studentName = "Student",
  studentEmail = "student@example.com",
  examTitle = "Examination",
  score = 0,
  totalQuestions = 100,
  percentage = 0,
  performanceMessage = "A solid foundation to build upon",
  dashboardLink = "https://passcbt.com/dashboard",
  pricingLink = "https://passcbt.com/pricing",
}: ExamResultEmailProps) => {
  const previewText = `Your ${examTitle} results are in. Here's how you performed.`;

  // Determine score color based on performance
  const getScoreColor = () => {
    if (percentage >= 70) return "#10b981";
    if (percentage >= 50) return "#f59e0b";
    return "#ef4444";
  };

  const scoreColor = getScoreColor();

  return (
    <Html>
      <Head />
      <Preview>{previewText}</Preview>
      <Body style={main}>
        <Container style={container}>
          {/* Dark gradient hero section */}
          <Section style={heroGradient}>
            <Text style={logo}>PASSCBT</Text>
            <Heading style={heroTitle}>Your Results Are</Heading>
            <Heading style={heroTitleAccent}>Ready for Review</Heading>
            <Text style={heroSubtitle}>
              A comprehensive analysis of your performance
            </Text>
          </Section>

          {/* Main content */}
          <Section style={contentSection}>
            <Text style={greeting}>Dear {studentName},</Text>

            <Text style={paragraph}>
              You've completed the{" "}
              <strong style={accentText}>{examTitle}</strong>. Regardless of the
              outcome, the act of showing up and completing the assessment is
              the first step toward mastery.
            </Text>

            {/* Score Card - Premium */}
            <Section style={scoreCard}>
              <Text style={scoreLabel}>YOUR SCORE</Text>
              <div style={scoreContainer}>
                <Text
                  style={{
                    color: scoreColor,
                    fontSize: "72px",
                    fontWeight: "700",
                    margin: "0",
                  }}
                >
                  {score}
                </Text>
                <Text style={scoreTotal}>/{totalQuestions}</Text>
              </div>
              <Text style={scorePercentage}>{percentage}%</Text>
              <Text style={scoreMessage}>{performanceMessage}</Text>
            </Section>

            {/* Performance Analysis */}
            <Section style={analysisSection}>
              <Text style={sectionTitle}>Performance Analysis</Text>
              <Text style={paragraph}>
                Every assessment reveals valuable insights. Your results have
                been analyzed to identify patterns in your responses —
                highlighting both your strengths and areas that would benefit
                from additional focus.
              </Text>

              <div style={insightCard}>
                <Text style={insightIcon}>🎯</Text>
                <Text style={insightTitle}>Targeted Improvement</Text>
                <Text style={insightText}>
                  Consistent practice with past questions has been shown to
                  improve exam performance by up to 40%. Your journey doesn't
                  end here — it evolves.
                </Text>
              </div>
            </Section>

            {/* What's Next Section */}
            <Section style={nextStepsSection}>
              <Text style={sectionTitle}>What Comes Next</Text>

              <div style={stepCard}>
                <Text style={stepNumber}>01</Text>
                <Text style={stepTitle}>Review Your Answers</Text>
                <Text style={stepDesc}>
                  Access detailed explanations for every question to understand
                  the reasoning behind each correct answer.
                </Text>
              </div>

              <div style={stepCard}>
                <Text style={stepNumber}>02</Text>
                <Text style={stepTitle}>Identify Weak Areas</Text>
                <Text style={stepDesc}>
                  Our analytics dashboard pinpoints the topics where additional
                  practice would yield the greatest improvement.
                </Text>
              </div>

              <div style={stepCard}>
                <Text style={stepNumber}>03</Text>
                <Text style={stepTitle}>Practice Strategically</Text>
                <Text style={stepDesc}>
                  Access our complete library of 12,000+ past questions with
                  timed simulations that mirror actual exam conditions.
                </Text>
              </div>
            </Section>

            {/* Value Proposition */}
            <Section style={valueProposition}>
              <Text style={valueTitle}>Unlock Your Full Potential</Text>
              <Text style={paragraph}>
                With a PassCBT subscription, you gain unlimited access to:
              </Text>
              <Text style={valueItem}>✓ Complete WAEC past question bank</Text>
              <Text style={valueItem}>✓ JAMB and Post-UTME simulations</Text>
              <Text style={valueItem}>
                ✓ Performance analytics and progress tracking
              </Text>
              <Text style={valueItem}>
                ✓ Detailed explanations for every question
              </Text>
              <Text style={valueItem}>✓ Practice across all your devices</Text>
            </Section>

            {/* Pricing */}
            <Section style={pricingSection}>
              <Text style={pricingLabel}>Invest in Your Success</Text>
              <div style={priceContainer}>
                <Text style={currencySymbol}>₦</Text>
                <Text style={priceAmount}>2,000</Text>
              </div>
              <Text style={priceDuration}>3 months · Full access</Text>
              <Text style={priceNote}>
                Bank transfer only · Instant activation
              </Text>
            </Section>

            {/* Primary CTA */}
            <Section style={buttonContainer}>
              <Button style={buttonPrimary} href={pricingLink}>
                Get Started
              </Button>
            </Section>

            {/* Secondary CTA */}
            <Section style={secondaryButtonContainer}>
              <Button style={buttonSecondary} href={pricingLink}>
                Subscribe for ₦2,000 →
              </Button>
            </Section>

            {/* Encouragement Quote */}
            <Section style={quoteSection}>
              <Text style={quoteText}>
                "Excellence is not a singular act but a habit. You are not
                defined by one assessment but by the consistency of your
                effort."
              </Text>
              <Text style={quoteAuthor}>— PassCBT Philosophy</Text>
            </Section>

            <Hr style={divider} />

            <Section style={footerSection}>
              <Text style={footerText}>
                PassCBT by Logizon — Precision learning for exceptional results
              </Text>
              <Text style={footerLinks}>
                <Link href="https://passcbt.com/dashboard" style={link}>
                  Dashboard
                </Link>
                {" • "}
              </Text>
              <Text style={copyright}>
                © 2026 PassCBT by Logizon. All rights reserved.
              </Text>
              <Text style={disclaimer}>
                You received this email because you completed an exam on our
                platform.
              </Text>
            </Section>
          </Section>
        </Container>
      </Body>
    </Html>
  );
};

export default ExamResultEmail;

// Premium dark theme styling - consistent with all emails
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
  background: "linear-gradient(120deg, #ffffff, #a0a0ff)",
  backgroundClip: "text",
  WebkitBackgroundClip: "text",
  color: "transparent",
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

const accentText = {
  color: "#ffffff",
  fontWeight: "600",
};

const scoreCard = {
  textAlign: "center" as const,
  margin: "40px 0 40px 0",
  padding: "40px 24px",
  backgroundColor: "rgba(255,255,255,0.02)",
  border: "1px solid rgba(255,255,255,0.05)",
};

const scoreLabel = {
  fontSize: "11px",
  fontWeight: "500",
  letterSpacing: "3px",
  color: "rgba(255,255,255,0.45)",
  margin: "0 0 24px 0",
  textTransform: "uppercase" as const,
};

const scoreContainer = {
  display: "flex" as const,
  alignItems: "baseline" as const,
  justifyContent: "center" as const,
  margin: "0 0 12px 0",
};

const scoreValue = {
  fontSize: "72px",
  fontWeight: "700",
  letterSpacing: "-0.02em",
  margin: "0",
  lineHeight: "1",
};

const scoreTotal = {
  fontSize: "24px",
  fontWeight: "500",
  color: "rgba(255,255,255,0.4)",
  margin: "0 0 0 8px",
};

const scorePercentage = {
  fontSize: "20px",
  fontWeight: "500",
  margin: "0 0 16px 0",
};

const scoreMessage = {
  fontSize: "14px",
  color: "rgba(255,255,255,0.55)",
  margin: "0",
};

const analysisSection = {
  margin: "40px 0 32px 0",
};

const sectionTitle = {
  fontSize: "14px",
  fontWeight: "600",
  letterSpacing: "1px",
  color: "rgba(255,255,255,0.7)",
  margin: "0 0 20px 0",
  textTransform: "uppercase" as const,
};

const insightCard = {
  margin: "24px 0 0 0",
  padding: "24px",
  backgroundColor: "rgba(255,255,255,0.02)",
  borderLeft: "3px solid rgba(255,255,255,0.15)",
};

const insightIcon = {
  fontSize: "28px",
  margin: "0 0 12px 0",
};

const insightTitle = {
  fontSize: "16px",
  fontWeight: "600",
  color: "#ffffff",
  margin: "0 0 8px 0",
};

const insightText = {
  fontSize: "14px",
  lineHeight: "1.5",
  color: "rgba(255,255,255,0.55)",
  margin: "0",
};

const nextStepsSection = {
  margin: "40px 0 32px 0",
};

const stepCard = {
  margin: "0 0 28px 0",
  padding: "0",
  borderBottom: "1px solid rgba(255,255,255,0.06)",
  paddingBottom: "24px",
};

const stepNumber = {
  fontSize: "12px",
  fontWeight: "500",
  letterSpacing: "1px",
  color: "rgba(255,255,255,0.35)",
  margin: "0 0 10px 0",
  textTransform: "uppercase" as const,
};

const stepTitle = {
  fontSize: "17px",
  fontWeight: "600",
  color: "#ffffff",
  margin: "0 0 8px 0",
  letterSpacing: "-0.2px",
};

const stepDesc = {
  fontSize: "14px",
  lineHeight: "1.5",
  color: "rgba(255,255,255,0.55)",
  margin: "0",
};

const valueProposition = {
  margin: "40px 0 32px 0",
  padding: "32px",
  backgroundColor: "rgba(255,255,255,0.02)",
};

const valueTitle = {
  fontSize: "16px",
  fontWeight: "600",
  color: "#ffffff",
  margin: "0 0 16px 0",
  textAlign: "center" as const,
};

const valueItem = {
  fontSize: "14px",
  color: "rgba(255,255,255,0.6)",
  margin: "0 0 12px 0",
  lineHeight: "1.5",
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
  margin: "16px 0 24px 0",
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
