import type { NextConfig } from "next";

function buildContentSecurityPolicy(): string {
  const connectSrc = ["'self'", "https://*.supabase.co", "wss://*.supabase.co"];
  return [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    "img-src 'self' blob: data:",
    "media-src 'self' blob:",
    "font-src 'self' data:",
    "style-src 'self' 'unsafe-inline'",
    /*
     * Next.js requires inline bootstraps; pdfjs-dist may use eval in some builds.
     * Workers load from same-origin bundles (worker-src).
     */
    "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
    "worker-src 'self' blob:",
    "child-src 'self' blob:",
    `connect-src ${connectSrc.join(" ")}`,
  ].join("; ");
}

function shouldSendHsts(): boolean {
  const site = process.env.NEXT_PUBLIC_SITE_URL?.trim() ?? "";
  return (
    process.env.UDC_ENABLE_HSTS === "true" &&
    site.startsWith("https://")
  );
}

const securityHeaders = [
  { key: "X-DNS-Prefetch-Control", value: "on" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
  {
    key: "Content-Security-Policy",
    value: buildContentSecurityPolicy(),
  },
  ...(shouldSendHsts()
    ? [
        {
          key: "Strict-Transport-Security",
          value: "max-age=63072000; includeSubDomains; preload",
        },
      ]
    : []),
];

const nextConfig: NextConfig = {
  transpilePackages: [
    "@udc/conversion-core",
    "@udc/file-inspector",
    "@udc/pdf-engine",
    "@udc/image-engine",
    "@udc/text-engine",
    "@udc/analytics",
    "@udc/account-core",
  ],
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
