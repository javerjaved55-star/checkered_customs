import { store } from "@/lib/config";

// Site forms (quote, contact, wholesale, reorder) are delivered server-side through the
// store's built-in Shopify contact form, so they land in the same inbox as before and the
// visitor never leaves this site.
const MAX = 5000;
const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);

export async function POST(request: Request) {
  let data: Record<string, unknown>;
  try {
    data = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Bad request" }, { status: 400 });
  }
  const str = (v: unknown) => (typeof v === "string" ? v.trim().slice(0, MAX) : "");
  // Honeypot: real people never see or fill this field.
  if (str(data.website)) return Response.json({ ok: true });

  const form = str(data.form) || "Website form";
  const name = str(data.name);
  const email = str(data.email);
  const message = str(data.message);
  const fields = (data.fields && typeof data.fields === "object" ? data.fields : {}) as Record<string, unknown>;
  if (!name || !isEmail(email)) return Response.json({ ok: false, error: "Please add your name and a valid email." }, { status: 400 });

  const body = new URLSearchParams({ form_type: "contact", utf8: "✓" });
  body.set("contact[Form]", form);
  body.set("contact[Name]", name);
  body.set("contact[email]", email);
  for (const [k, v] of Object.entries(fields).slice(0, 20)) {
    const val = str(v);
    if (val && /^[\w ./&()-]{1,40}$/.test(k)) body.set(`contact[${k}]`, val);
  }
  body.set("contact[body]", message || "(no message)");
  if (str(data.tags)) body.set("contact[tags]", str(data.tags));

  try {
    const res = await fetch(`https://${store.domain}/contact`, {
      method: "POST",
      redirect: "manual",
      headers: { "content-type": "application/x-www-form-urlencoded", accept: "text/html" },
      body,
    });
    const to = res.headers.get("location") || "";
    // Shopify answers a delivered message with a redirect to ?contact_posted=true.
    if (res.status >= 300 && res.status < 400 && /contact_posted=true/.test(to)) return Response.json({ ok: true });
    console.warn("Form not delivered:", res.status, to.replace(/\?.*/, ""));
  } catch (e) {
    console.warn("Form delivery failed:", (e as Error).message);
  }
  return Response.json({ ok: false, error: "We couldn't send that right now." }, { status: 502 });
}
