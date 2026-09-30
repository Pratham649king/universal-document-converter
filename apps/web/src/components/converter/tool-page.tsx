import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/json-ld";
import { ConverterTool } from "@/components/converter/converter-tool";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { getToolByPath, type ToolDefinition } from "@/config/tools";
import { getSiteUrl } from "@/lib/seo/site-url";
import {
  breadcrumbJsonLd,
  faqPageJsonLd,
  webApplicationJsonLd,
} from "@/lib/seo/structured-data";
import {
  getRelatedTools,
  getToolSeo,
  type ToolSeoContent,
} from "@/lib/seo/tool-seo";

interface ToolPageProps {
  path: string;
  children?: React.ReactNode;
}

export function ToolPage({ path, children }: ToolPageProps) {
  const tool = getToolByPath(path);
  if (!tool || tool.status !== "supported") notFound();

  const seo = getToolSeo(tool);
  const related = getRelatedTools(tool);
  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}${path}`;

  const structuredData = [
    webApplicationJsonLd({
      name: seo.metaTitle,
      description: seo.metaDescription,
      url: pageUrl,
    }),
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: tool.title, path },
    ]),
    faqPageJsonLd(seo.faq),
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#f3f0ea] text-stone-900">
      <JsonLd data={structuredData} />
      <SiteHeader />
      <main className="flex-1 mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
        <nav aria-label="Breadcrumb" className="text-sm text-stone-600 mb-4">
          <Link href="/" className="hover:text-teal-800">
            Home
          </Link>
          <span aria-hidden> / </span>
          <span className="text-stone-800">{tool.title}</span>
        </nav>
        <h1 className="text-3xl font-semibold tracking-tight">{tool.title}</h1>
        <p className="mt-2 text-stone-600">{tool.description}</p>
        <div className="mt-8">
          <ConverterTool tool={tool} />
        </div>
        <article className="prose prose-stone mt-12 max-w-none text-sm leading-relaxed">
          {children ?? <ToolSeoArticle seo={seo} related={related} />}
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}

function ToolSeoArticle({
  seo,
  related,
}: {
  seo: ToolSeoContent;
  related: ToolDefinition[];
}) {
  return (
    <>
      <h2 className="text-xl font-semibold mt-0">What this tool does</h2>
      <p>{seo.intro}</p>
      <p className="text-stone-600">
        {seo.inputFormats} → {seo.outputFormats}
      </p>

      <h2 className="text-xl font-semibold">How to use</h2>
      <ol className="list-decimal pl-5 space-y-1">
        {seo.howToUse.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>

      <h2 className="text-xl font-semibold">Processing & privacy</h2>
      <p>
        This tool runs in your browser when marked as processed on your device.
        Your file is not uploaded to our servers for conversion. No account is
        required, and we do not add branding watermarks unless you use the
        Watermark PDF tool.
      </p>

      <h2 className="text-xl font-semibold">Limitations</h2>
      <ul>
        {seo.limitations.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      <h2 className="text-xl font-semibold">FAQ</h2>
      <dl className="space-y-4 not-prose">
        {seo.faq.map((item) => (
          <div key={item.question}>
            <dt className="font-medium text-stone-900">{item.question}</dt>
            <dd className="mt-1 text-stone-600">{item.answer}</dd>
          </div>
        ))}
      </dl>

      {related.length > 0 && (
        <>
          <h2 className="text-xl font-semibold">Related tools</h2>
          <ul>
            {related.map((t) => (
              <li key={t.id}>
                <Link href={t.path}>{t.title}</Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
