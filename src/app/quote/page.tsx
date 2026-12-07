import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ContactCard, H2, Page } from "@/components/site/Blocks";
import QuoteForm from "./QuoteForm";

export const metadata: Metadata = { title: "Get a quote", description: "Big order, a bundle, or not sure what you need? Send the details and we'll come back with options and a price." };

export default function Quote() {
  return (
    <Page kicker="Get a quote" title={<>Tell us about <span className="text-outline">your project</span></>} intro="Big order, a bundle, or not sure what you need? Send the details and we'll come back with options and a price.">
      <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
        <Suspense fallback={null}><QuoteForm /></Suspense>
        <aside className="space-y-4">
          <div className="panel">
            <h3 className="panel-h">Prefer to order online?</h3>
            <p className="mb-4 text-white/65">Design it yourself and check out: upload a logo, place it and pick sizes.</p>
            <Link href="/customize" className="btn-primary w-full justify-center">Open design studio</Link>
          </div>
          <div className="panel">
            <h3 className="panel-h">Ready-made bundles</h3>
            <p className="mb-4 text-white/65">Kits for race teams, crews, restaurants, teams and events.</p>
            <Link href="/bundles" className="btn-ghost w-full justify-center">See bundles</Link>
          </div>
        </aside>
      </div>
      <H2 kicker="Or reach us directly">Talk to a real person</H2>
      <ContactCard />
    </Page>
  );
}
