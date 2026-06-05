import { cn } from "@/lib/utils";

export function LoadingState({
  className,
  label = "Loading mock data",
}: {
  className?: string;
  label?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border border-stone-200 bg-white/80 p-4 shadow-[0_10px_28px_rgba(0,29,61,0.08)]",
        className,
      )}
    >
      <p className="text-sm font-medium text-stone-600">{label}</p>
      <div className="mt-4 grid gap-3">
        <div className="h-4 w-2/3 animate-pulse rounded bg-stone-200" />
        <div className="h-4 w-full animate-pulse rounded bg-stone-100" />
        <div className="h-4 w-5/6 animate-pulse rounded bg-stone-100" />
      </div>
    </div>
  );
}
