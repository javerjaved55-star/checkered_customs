import type { Metadata } from "next";
import { ContactCard, Page } from "@/components/site/Blocks";
import Form from "@/components/site/Form";

export const metadata: Metadata = { title: "Contact", description: "Call, text, email or visit Checkered Customs in Saint Charles, MO." };

export default function Contact() {
  return (
    <Page kicker="Contact" title={<>Get in <span className="text-outline">touch</span></>} intro="Questions about an order, artwork or what's possible? We reply within one business day.">
      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          <h2 className="mb-6 font-display text-4xl uppercase">Find us</h2>
          <ContactCard />
        </div>
        <div>
          <h2 className="mb-6 font-display text-4xl uppercase">Send a message</h2>
          <Form
            form="Contact"
            submitLabel="Send message"
            note={false}
            fields={[
              { name: "name", label: "Name", required: true, half: true },
              { name: "email", label: "Email", type: "email", required: true, half: true },
              { name: "Phone", label: "Phone (optional)", type: "tel", half: true },
              { name: "Company", label: "Company / team (optional)", half: true },
              { name: "message", label: "Message", type: "textarea", required: true },
            ]}
          />
        </div>
      </div>
    </Page>
  );
}
