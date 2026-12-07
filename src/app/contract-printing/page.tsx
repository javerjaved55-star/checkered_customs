import type { Metadata } from "next";
import TradePage from "@/components/site/TradePage";

export const metadata: Metadata = { title: "Contract printing", description: "Send us your garments and artwork. We print or embroider them and send them back ready to sell." };
export default function ContractPrinting() { return <TradePage kind="contract" />; }
