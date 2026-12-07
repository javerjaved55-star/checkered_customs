import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand, ContactCard, H2, Page, Steps } from "@/components/site/Blocks";
import Reveal from "@/components/Reveal";

export const metadata: Metadata = { title: "About us", description: "Custom printing & embroidery shop in Saint Charles, MO." };

const what = [
  "Printing on tees, hoodies, long sleeves and more, one simple price per location.",
  "Embroidery on hats, polos, jackets and bags.",
  "Promotional products like drinkware, bags, pens and giveaways.",
  "Contract printing for brands, designers and shops that supply their own garments.",
];

export default function About() {
  return (
    <Page
      kicker="About us"
      title={<>Custom printing & embroidery <span className="text-outline">in Saint Charles, MO</span></>}
      intro="Checkered Customs is a custom print and embroidery shop in Saint Charles, Missouri. We make shirts, hats and merch for local businesses, teams, events and race crews."
      actions={<><Link href="/customize" className="btn-primary">Open design studio</Link><Link href="/quote" className="btn-ghost">Get a quote</Link></>}
    >
      <H2 kicker="What we do">Printed, stitched, delivered</H2>
      <p className="mb-8 max-w-3xl text-lg text-white/70">We print and embroider custom apparel and promotional products for teams, crews, businesses, events and race teams. You can design and order online in our design studio, or send us your artwork and we&apos;ll quote it.</p>
      <Reveal className="grid gap-4 md:grid-cols-2">
        {what.map((w, i) => (
          <div key={w} className="reveal flex gap-4 rounded-3xl border border-white/10 p-6">
            <span className="checker-badge shrink-0" style={{ rotate: `${i * 12}deg` }} aria-hidden />
            <p className="text-white/80">{w}</p>
          </div>
        ))}
      </Reveal>
      <H2 kicker="How it works">Three easy steps</H2>
      <Steps items={[
        { t: "Pick or send", d: "Choose a product online, or send us your idea and artwork." },
        { t: "Approve your proof", d: "Free proof before we print." },
        { t: "We produce it", d: "Printed or embroidered in our shop, then picked up or shipped." },
      ]} />
      <H2 kicker="Find us">Say hello</H2>
      <ContactCard />
      <CtaBand title="Ready when you are." text="Design it yourself in the studio, or send us the details and we'll quote it." />
    </Page>
  );
}
