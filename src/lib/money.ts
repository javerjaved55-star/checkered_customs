import { store } from "./config";

const fmt = new Intl.NumberFormat("en-US", { style: "currency", currency: store.currency });
export const money = (n: number) => fmt.format(n);
