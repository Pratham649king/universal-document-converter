import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Lock, Sparkles, Zap } from "lucide-react";
import { HomeDropzone } from "@/components/home/home-dropzone";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import {
  getPopularTools,
  getToolsByCategory,
} from "@/config/tool-discovery";

export const metadata: Metadata = {
  title: "Free PDF & Image Converter — Local Browser Tools",
  description:
    "Convert PDFs and images in your browser. No forced signup, no upload for supported local tools, no branding watermarks on downloads.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Free PDF & Image Converter — Local Browser Tools",
    description:
      "Convert PDFs and images in your browser. No forced signup, no upload for supported local tools.",
    url: "/",
  },
  twitter: {
    card: "summary",
    title: "Free PDF & Image Converter — Local Browser Tools",
    description:
      "Convert PDFs and images in your browser. No forced signup for local tools.",
  },
};

const CATEGORY_LABELS: Record<"pdf" | "image" | "text", string> = {
  pdf: "PDF",
  image: "Images",
  text: "Text",
};

function ToolGrid({ tools }: { tools: ReturnType<typeof getPopularTools> }) {
  if (!tools.length) return null;
  return (
    <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {tools.map((tool) => (
        <li key={tool.id}>
          <Link
            href={tool.path}
            className="group flex items-center justify-between rounded-xl border border-stone-200 bg-white px-4 py-4 hover:border-teal-600/40 hover:shadow-md transition-all min-h-[44px]"
          >
            <span>
              <span className="font-medium text-stone-900 group-hover:text-teal-900">
                {tool.title}
              </span>
              <span className="block text-xs text-stone-600 mt-0.5 line-clamp-2">
                {tool.description}
              </span>
            </span>
            <ArrowRight
              className="h-4 w-4 shrink-0 text-stone-400 group-hover:text-teal-700"
              aria-hidden
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function HomePage() {
  const popular = getPopularTools();
  const categories = (["pdf", "image", "text"] as const).map((cat) => ({
    id: cat,
    label: CATEGORY_LABELS[cat],
    tools: getToolsByCategory(cat),
  }));

  return (
    <div className="min-h-screen flex flex-col bg-[#f3f0ea] overflow-x-hidden">
      <SiteHeader />
      <main>
        <section className="mx-auto max-w-6xl px-4 pt-14 pb-16 sm:px-6 sm:pt-20">
          <div className="max-w-2xl">
            <p className="text-sm font-medium uppercase tracking-wider text-teal-800">
              Free · No account · Processed on your device
            </p>
            <h1
              className="mt-3 font-serif text-3xl sm:text-5xl font-semibold text-stone-900 leading-tight"
            >
              Convert PDFs and images without uploading them
            </h1>
            <p className="mt-5 text-base sm:text-lg text-stone-600 leading-relaxed">
              Free online tools for PDF and image conversion. Files stay on your
              device whenever a tool runs in your browser — no signup, no
              watermarks, no artificial daily limits for local conversions.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {[
              {
                icon: Lock,
                title: "Processed on your device",
                text: "Supported tools run in your browser. Nothing is uploaded to our servers.",
              },
              {
                icon: Zap,
                title: "Free to use",
                text: "No account required. Use the tools as often as you need.",
              },
              {
                icon: Sparkles,
                title: "No watermarks",
                text: "Downloads are yours — we do not stamp branding on your files.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm"
              >
                <item.icon className="h-6 w-6 text-teal-700" aria-hidden />
                <h2 className="mt-3 font-semibold text-stone-900">{item.title}</h2>
                <p className="mt-1 text-sm text-stone-600">{item.text}</p>
              </div>
            ))}
          </div>

          <HomeDropzone />

          <div className="mt-14">
            <h2 className="text-xl font-semibold text-stone-900">Popular</h2>
            <ToolGrid tools={popular} />
          </div>

          {categories.map(({ id, label, tools }) => (
            <div key={id} className="mt-12">
              <h2 className="text-xl font-semibold text-stone-900">{label}</h2>
              <ToolGrid tools={tools} />
            </div>
          ))}

          <p className="mt-10 text-xs text-stone-600 max-w-xl">
            Large files are limited by your device memory, not by hidden quotas.
            Office formats (Word, Excel) are not offered on this site yet — see our
            docs for the experimental WASM research.
          </p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
