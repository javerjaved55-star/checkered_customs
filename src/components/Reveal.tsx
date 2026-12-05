// Wrapper for grids whose `.reveal` children fade up as they scroll into view.
// The animation is pure CSS (scroll-driven, see globals.css): no JavaScript, and in
// browsers without support the content simply shows, so nothing can stay hidden.
export default function Reveal({ children, className }: { children: React.ReactNode; className?: string; deps?: unknown[] }) {
  return <div className={className}>{children}</div>;
}
