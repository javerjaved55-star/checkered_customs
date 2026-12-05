import { MarkLoader } from "@/components/Loader";

export default function Loading() {
  return (
    <div className="grid min-h-svh place-items-center bg-ink">
      <MarkLoader />
    </div>
  );
}
