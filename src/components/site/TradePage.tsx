import Link from "next/link";
import { Faq, H2, Page, Steps } from "./Blocks";
import Form from "./Form";
import { store } from "@/lib/config";
import { tradeFaq, whyUs } from "@/lib/content";

// Contract printing and wholesale share one application form, like the original site.
export default function TradePage({ kind }: { kind: "contract" | "wholesale" }) {
  const contract = kind === "contract";
  return (
    <Page
      kicker={contract ? "Contract printing" : "Wholesale"}
      title={contract ? <>Contract printing <span className="text-outline">& embroidery</span></> : <>Wholesale pricing <span className="text-outline">for resellers & businesses</span></>}
      intro={contract ? "Send us your garments and artwork. We print or embroider them and send them back ready to sell." : "Apply for a wholesale account, or ask for contract printing on your own garments. We'll review it and come back with pricing."}
      actions={<><a href="#apply" className="btn-primary">{contract ? "Request a contract account" : "Apply for wholesale"}</a><Link href={contract ? "/wholesale" : "/contract-printing"} className="btn-ghost">{contract ? "Wholesale account" : "Contract printing"}</Link><a href={store.contact.phoneHref} className="btn-ghost">Call {store.contact.phone}</a></>}
    >
      {contract && (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              ["Who it's for", "Apparel brands, designers, merch companies, schools, race teams and other print shops that already have their blanks and need a production partner."],
              ["What we run", "Printing on tees, hoodies, long sleeves and more, plus embroidery on hats, polos, jackets and bags. Tell us the garment and we'll confirm if it's a fit."],
              ["Contract pricing", "Contract work is quoted per job based on quantity, print locations and garments. Send the details below and we'll reply with a quote."],
            ].map(([t, d]) => (
              <div key={t} className="reveal rounded-3xl border border-white/10 p-6"><h3 className="font-display text-2xl uppercase">{t}</h3><p className="mt-2 text-white/65">{d}</p></div>
            ))}
          </div>
          <H2 kicker="How it works">Your blanks, our press</H2>
          <Steps items={[
            { t: "Send the details", d: "Garments, quantities, locations and your art." },
            { t: "Get a quote", d: "We confirm pricing and timing with you." },
            { t: "Approve the proof", d: "Free proof before we print." },
            { t: "We produce it", d: "Then you pick up or we ship it back." },
          ]} />
        </>
      )}
      <div id="apply" className="scroll-mt-24 pt-16">
        <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
          <div>
            <h2 className="mb-2 font-display text-4xl uppercase md:text-5xl">{contract ? "Request a contract account" : "Request a wholesale account"}</h2>
            <p className="mb-6 text-white/65">Choose a contract or wholesale account, tell us what you need, and we&apos;ll come back with pricing.</p>
            <Form
              form={contract ? "Contract account" : "Wholesale account"}
              tags={contract ? "contract" : "wholesale"}
              submitLabel={contract ? "Request a contract account" : "Request a wholesale account"}
              initial={{ "Account type": contract ? "Contract account" : "Wholesale account" }}
              fields={[
                { name: "Account type", label: "Account type", type: "choice", options: [{ value: "Contract account", hint: "You supply the garments, we decorate them" }, { value: "Wholesale account", hint: "Wholesale pricing for resellers and businesses" }] },
                { name: "name", label: "Name", required: true, half: true },
                { name: "Company", label: "Company", required: true, half: true },
                { name: "email", label: "Email", type: "email", required: true, half: true },
                { name: "Phone", label: "Phone", type: "tel", half: true },
                { name: "Website / reseller info", label: "Website or reseller info (optional)" },
                { name: "Decoration", label: "Decoration needed", type: "select", options: ["Printing", "Embroidery", "Both"], half: true },
                { name: "Estimated monthly volume", label: "Estimated monthly volume", type: "select", options: ["Under 100 pieces", "100–250 pieces", "250–500 pieces", "500–1,000 pieces", "1,000+ pieces", "Not sure yet"], half: true },
                { name: "Garments", label: "Who supplies the garments?", type: "select", options: ["I'll supply the garments", "Source them for me", "Not sure yet"], half: true },
                { name: "Resale / tax ID", label: "Resale / tax ID (optional)", half: true },
                { name: "message", label: "Message", type: "textarea" },
              ]}
            />
          </div>
          <aside className="space-y-4">
            <div className="panel">
              <h3 className="panel-h">Why work with us</h3>
              <ul className="space-y-2">{whyUs.map((w) => <li key={w} className="flex gap-3 text-white/75"><span className="text-accent">✓</span>{w}</li>)}</ul>
            </div>
            <div className="panel">
              <h3 className="panel-h">What happens next</h3>
              <ol className="space-y-2 text-white/75">
                {(contract
                  ? ["We review your garments, quantities and locations.", "You get a quote and timing.", "Free proof before we print, then we produce it."]
                  : ["We review your application.", "We confirm wholesale pricing and terms with you.", "Approved accounts order with their wholesale pricing."]
                ).map((x, i) => <li key={x} className="flex gap-3"><span className="num !h-6 !w-6 shrink-0 text-xs">{i + 1}</span>{x}</li>)}
              </ol>
            </div>
            <p className="text-sm text-white/50">Rather talk it through? <a href={store.contact.phoneHref} className="text-accent underline">{store.contact.phone}</a> or <a href={`mailto:${store.contact.email}`} className="text-accent underline">{store.contact.email}</a></p>
          </aside>
        </div>
      </div>
      <H2 kicker="Questions">Good to know</H2>
      <Faq items={tradeFaq} />
    </Page>
  );
}
