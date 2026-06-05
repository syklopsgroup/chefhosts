"use client";

import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type SubmitButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  pendingText?: string;
  variant?: "default" | "outline" | "ghost" | "dark";
};

export function SubmitButton({
  children,
  className,
  disabled,
  pendingText = "Processing...",
  variant,
  ...props
}: SubmitButtonProps) {
  const { pending } = useFormStatus();

  return (
    <Button
      className={cn("gap-2", className)}
      disabled={pending || disabled}
      type="submit"
      variant={variant}
      {...props}
    >
      {pending ? (
        <>
          <span
            aria-hidden="true"
            className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent"
          />
          <span>{pendingText}</span>
        </>
      ) : (
        children
      )}
    </Button>
  );
}
