import data from "../../data/catalog.json";

const fmt = new Intl.NumberFormat("en-US", { style: "currency", currency: (data as { currency: string }).currency || "USD" });
export const money = (n: number) => fmt.format(n);
