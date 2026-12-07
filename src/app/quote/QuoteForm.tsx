"use client";

import { useSearchParams } from "next/navigation";
import Form from "@/components/site/Form";

const TYPES: Record<string, string> = {
  bundle: "A bundle",
  promo: "Promotional products",
  rush: "Something else",
};

export default function QuoteForm() {
  const q = useSearchParams();
  const type = q.get("type") ?? "";
  const product = (q.get("product") ?? "").replace(/-/g, " ");
  return (
    <Form
      form="Inquiry"
      submitLabel="Send inquiry"
      initial={{ Type: TYPES[type] ?? "", Product: product, message: type === "rush" ? "Rush order: I need this by " : "" }}
      fields={[
        { name: "name", label: "Name", required: true, half: true },
        { name: "email", label: "Email", type: "email", required: true, half: true },
        { name: "Phone", label: "Phone (optional)", type: "tel", half: true },
        { name: "Type", label: "What do you need?", type: "select", half: true, options: ["Custom apparel", "Promotional products", "A bundle", "Bulk order (100+ pieces)", "Contract printing (your garments)", "Something else"] },
        { name: "Quantity", label: "Approx. quantity (optional)", type: "number", half: true },
        { name: "Needed by", label: "Needed by (optional)", type: "date", half: true },
        { name: "Company", label: "Company / team (optional)", half: true },
        { name: "Product", label: "Product (if known)", half: true },
        { name: "message", label: "Message", type: "textarea", required: true, placeholder: "Products, colours, quantities, where the logo goes…" },
      ]}
    />
  );
}
