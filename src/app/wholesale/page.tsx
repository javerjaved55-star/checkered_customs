import type { Metadata } from "next";
import TradePage from "@/components/site/TradePage";

export const metadata: Metadata = { title: "Wholesale", description: "Wholesale pricing for resellers and businesses." };
export default function Wholesale() { return <TradePage kind="wholesale" />; }
