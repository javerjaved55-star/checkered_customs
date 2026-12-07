import type { Metadata } from "next";
import { Page } from "@/components/site/Blocks";
import Form from "@/components/site/Form";

export const metadata: Metadata = { title: "Reorder", description: "Same garments, same artwork. Tell us what to change." };

export default function Reorder() {
  return (
    <Page kicker="Reorder" title={<>Same gear. <span className="text-outline">Again.</span></>} intro="Same garments, same artwork. Send your order number and what should change, and we'll set it up.">
      <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
        <Form
          form="Reorder"
          submitLabel="Request reorder"
          fields={[
            { name: "name", label: "Name", required: true, half: true },
            { name: "email", label: "Email", type: "email", required: true, half: true },
            { name: "Phone", label: "Phone (optional)", type: "tel", half: true },
            { name: "Order number", label: "Order number", half: true, placeholder: "e.g. #1042" },
            { name: "message", label: "What should we change? (quantities, sizes, colours)", type: "textarea" },
          ]}
        />
        <aside className="panel h-fit">
          <h3 className="panel-h">Where&apos;s my order number?</h3>
          <p className="text-white/65">It&apos;s in your order confirmation email. Ordered by phone, email or in the shop? Leave it blank and tell us your name and roughly when you ordered.</p>
        </aside>
      </div>
    </Page>
  );
}
