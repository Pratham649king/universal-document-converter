import type { Metadata } from "next";
import { DM_Sans, Source_Serif_4 } from "next/font/google";
import { Providers } from "@/components/providers";
import "./globals.css";

const sans = DM_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
});

const serif = Source_Serif_4({
  variable: "--font-serif",
  subsets: ["latin"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Universal Document Converter — Free, Private, Local-First",
    template: "%s | Universal Document Converter",
  },
  description:
    "Convert PDFs and images for free in your browser. No forced signup, no artificial daily limits for local tools, no watermarks.",
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Universal Document Converter",
  },
  twitter: {
    card: "summary",
    title: "Universal Document Converter — Free, Private, Local-First",
    description:
      "Convert PDFs and images for free in your browser. No forced signup, no artificial daily limits for local tools, no watermarks.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${sans.variable} ${serif.variable} font-sans antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
