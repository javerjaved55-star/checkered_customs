import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Page } from "@/components/site/Blocks";
import policies from "../../../../data/policies.json";

type P = Record<string, { title: string; html: string }>;
const all = policies as P;

export function generateStaticParams() {
  return Object.keys(all).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/policies/[slug]">): Promise<Metadata> {
  const p = all[(await params).slug];
  return p ? { title: p.title } : {};
}

export default async function Policy({ params }: PageProps<"/policies/[slug]">) {
  const { slug } = await params;
  const p = all[slug];
  if (!p) notFound();
  return (
    <Page kicker="Policies" title={p.title}>
      <div className="grid gap-10 lg:grid-cols-[220px_1fr]">
        <nav className="flex flex-wrap gap-2 lg:sticky lg:top-24 lg:flex-col lg:self-start">
          {Object.entries(all).map(([s, x]) => <Link key={s} href={`/policies/${s}`} className={`chip ${s === slug ? "chip-on" : ""}`}>{x.title}</Link>)}
        </nav>
        <article className="prose-desc max-w-3xl text-white/75" dangerouslySetInnerHTML={{ __html: p.html }} />
      </div>
    </Page>
  );
}
