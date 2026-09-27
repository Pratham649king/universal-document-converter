import Link from "next/link";
import { notFound } from "next/navigation";
import { ConverterTool } from "@/components/converter/converter-tool";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { getToolByPath } from "@/config/tools";

interface ToolPageProps {
  path: string;
  children?: React.ReactNode;
}

export function ToolPage({ path, children }: ToolPageProps) {
  const tool = getToolByPath(path);
  if (!tool || tool.status !== "supported") notFound();

  return (
    <div className="min-h-screen flex flex-col bg-[#f3f0ea] text-stone-900">
      <SiteHeader />
      <main className="flex-1 mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
        <nav className="text-sm text-stone-500 mb-4">
          <Link href="/" className="hover:text-teal-800">Home</Link>
          <span aria-hidden> / </span>
          <span className="text-stone-800">{tool.title}</span>
        </nav>
        <h1 className="text-3xl font-semibold tracking-tight">{tool.title}</h1>
        <p className="mt-2 text-stone-600">{tool.description}</p>
        <div className="mt-8">
          <ConverterTool tool={tool} />
        </div>
        <article className="prose prose-stone mt-12 max-w-none text-sm leading-relaxed">
          {children ?? <DefaultToolCopy />}
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}

function DefaultToolCopy() {
  return (
    <>
      <h2 className="text-xl font-semibold mt-0">How it works</h2>
      <p>
        Select your file, click Convert, and download the result. This tool runs in
        your browser when marked as local processing — your document is not uploaded
        to our servers for conversion.
      </p>
      <h2 className="text-xl font-semibold">Limitations</h2>
      <p>
        Very large files may exceed available device memory. Scanned PDFs may not
        yield useful text extraction without OCR. Encrypted PDFs may require unlocking
        first.
      </p>
      <h2 className="text-xl font-semibold">Related tools</h2>
      <ul>
        <li><Link href="/merge-pdf">Merge PDF</Link></li>
        <li><Link href="/pdf-to-jpg">PDF to JPG</Link></li>
        <li><Link href="/jpg-to-pdf">JPG to PDF</Link></li>
      </ul>
    </>
  );
}
