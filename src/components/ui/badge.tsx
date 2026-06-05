import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Badge({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  const label = typeof props.children === "string" ? props.children : "";

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-lg border px-2.5 py-1 text-[0.66rem] font-bold uppercase tracking-[0.12em]",
        getBadgeTone(label),
        className,
      )}
      {...props}
    />
  );
}

function getBadgeTone(label: string) {
  if (["OPEN", "AGREED", "COMPLETED", "PAID_MOCK", "COMPLETED_MOCK"].includes(label)) {
    return "border-emerald-200 bg-emerald-50 text-emerald-800";
  }

  if (["PENDING", "NEGOTIATING", "PENDING_MOCK"].includes(label)) {
    return "border-amber-200 bg-amber-50 text-amber-800";
  }

  if (["CANCELLED", "REJECTED"].includes(label)) {
    return "border-rose-200 bg-rose-50 text-rose-800";
  }

  if (["BOOKED", "DRAFT", "UNPAID", "NOT_APPLICABLE"].includes(label)) {
    return "border-sky-200 bg-sky-50 text-sky-800";
  }

  return "border-stone-200 bg-stone-100/80 text-stone-700";
}
