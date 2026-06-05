import { cloneElement, isValidElement } from "react";
import type { ButtonHTMLAttributes, ReactElement } from "react";
import { cn } from "@/lib/utils";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  asChild?: boolean;
  variant?: "default" | "outline" | "ghost" | "dark";
};

export function Button({
  asChild = false,
  className,
  children,
  variant = "default",
  ...props
}: ButtonProps) {
  const classes = cn(
    "inline-flex h-10 items-center justify-center rounded-xl px-4 text-sm font-semibold tracking-normal transition duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-50",
    variant === "default" &&
      "bg-amber-400 text-stone-950 shadow-[0_8px_20px_rgba(255,195,0,0.18)] hover:-translate-y-0.5 hover:bg-amber-200 focus-visible:outline-amber-400",
    variant === "outline" &&
      "border border-stone-300 bg-white/85 text-stone-950 hover:-translate-y-0.5 hover:border-stone-500 hover:bg-stone-50",
    variant === "ghost" && "text-stone-700 hover:bg-stone-100/80",
    variant === "dark" &&
      "bg-stone-950 text-stone-50 shadow-[0_10px_26px_rgba(0,8,20,0.22)] hover:-translate-y-0.5 hover:bg-stone-800 focus-visible:outline-stone-950",
    className,
  );

  if (asChild && isValidElement(children)) {
    const child = children as ReactElement<{ className?: string }>;

    return cloneElement(child, {
      className: cn(classes, child.props.className),
    });
  }

  return (
    <button
      className={classes}
      {...props}
    >
      {children}
    </button>
  );
}
