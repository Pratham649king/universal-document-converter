import Link from "next/link";
import { ArrowRight, Lock, Sparkles, Zap } from "lucide-react";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { getSupportedTools } from "@/config/tools";

export default function HomePage() {
  const tools = getSupportedTools();

  return (
    <div className="min-h-screen flex flex-col bg-[#f3f0ea]">
      <SiteHeader />
      <main>
        <section className="mx-auto max-w-6xl px-4 pt-14 pb-16 sm:px-6 sm:pt-20">
          <div className="max-w-2xl">
            <p className="text-sm font-medium uppercase tracking-wider text-teal-800">
              Free · Private · Local-first
            </p>
            <h1
              className="mt-3 font-serif text-4xl sm:text-5xl font-semibold text-stone-900 leading-tight"
            >
              Convert documents without sending them to the cloud
            </h1>
            <p className="mt-5 text-lg text-stone-600 leading-relaxed">
              Drop a file, pick a tool, download the result. No forced signup. No
              artificial daily limits for browser-based conversions. No watermarks on
              your files.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {[
              {
                icon: Lock,
                title: "Files stay on your device",
                text: "Local tools process files in your browser — not uploaded.",
              },
              {
                icon: Zap,
                title: "No daily quota",
                text: "We do not cap how often you convert locally.",
              },
              {
                icon: Sparkles,
                title: "No watermarks",
                text: "Downloads are yours, without branding stamped on them.",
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

          <div className="mt-14">
            <h2 className="text-xl font-semibold text-stone-900">Popular tools</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {tools.map((tool) => (
                <li key={tool.id}>
                  <Link
                    href={tool.path}
                    className="group flex items-center justify-between rounded-xl border border-stone-200 bg-white px-4 py-4 hover:border-teal-600/40 hover:shadow-md transition-all"
                  >
                    <span>
                      <span className="font-medium text-stone-900 group-hover:text-teal-900">
                        {tool.title}
                      </span>
                      <span className="block text-xs text-stone-500 mt-0.5 line-clamp-1">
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
          </div>

          <p className="mt-10 text-xs text-stone-500 max-w-xl">
            “Unlimited” does not mean physically unlimited file size — browser and
            device memory still apply. We are honest about what runs locally versus
            what may need a server in the future.
          </p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
