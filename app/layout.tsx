import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Layout } from "@/components/layout";
import { ThemeProvider } from "next-themes";
import { AlertProvider } from "@/components/ui/AlertProvider";
import Providers from "./providers";
import Script from "next/script";
import {MathJaxContext} from "better-react-mathjax";

export const metadata = {
  title: {
    default: "Pass CBT",
    template: "%s | CBT Platform",
  },
  description: "Computer-Based Testing platform for JSS1 to SS3 students",

  keywords: [
    "PassCBT",
    "passcbt",
    "Pass CBT",
    "CBT platform",
    "JAMB practice",
    "WAEC questions",
    "online exams Nigeria",
    "CBT test practice",
  ],

  authors: [{ name: "CBT Platform" }],

  openGraph: {
    title: "CBT Platform",
    description: "Practice JAMB, WAEC, and school exams online",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "CBT Platform",
    description: "Practice exams online",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const mathJaxConfig = {
    loader: { load: ["input/tex", "output/chtml"] },
    tex: {
      inlineMath: [["\\(", "\\)"]],
      displayMath: [["\\[", "\\]"]],
      processEscapes: true,
    },
    options: {
      ignoreHtmlClass: "tex2jax_ignore",
      processHtmlClass: "tex2jax_process",
    },
  };

  return (
    <html lang="en">
      <link rel="icon" href="/favicon.ico" />
      <body>
        <Layout>
          <Providers>
            <ThemeProvider enableSystem={true} defaultTheme="system">
              <AlertProvider>
                <MathJaxContext version={3} config={mathJaxConfig}>
                  {children}
                </MathJaxContext>
              </AlertProvider>
            </ThemeProvider>
          </Providers>
        </Layout>
      </body>
    </html>
  );
}
