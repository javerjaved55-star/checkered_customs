import { store } from "@/lib/config";

export default function Ticker() {
  const row = [...store.perks, ...store.perks];
  return (
    <div className="relative z-20 -rotate-2 scale-105 overflow-hidden border-y border-ink bg-accent py-4 text-ink">
      <div className="ticker flex w-max gap-10 whitespace-nowrap font-display text-3xl uppercase md:text-5xl">
        {[0, 1].map((k) => (
          <div key={k} className="flex gap-10" aria-hidden={k === 1}>
            {row.map((t, i) => (
              <span key={i} className="flex items-center gap-10">{t}<span className="checker-badge !h-6 !w-6" /></span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
