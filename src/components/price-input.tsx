"use client";

import { forwardRef } from "react";
import { cn } from "./ui";

/** Keep digits and a single decimal point (max `decimals`, default 2). No thousands separators while typing. */
export function sanitizePriceInput(raw: string, decimals = 2) {
  const cleaned = raw.replace(/[^\d.]/g, "");
  const dot = cleaned.indexOf(".");
  if (dot === -1) return cleaned;
  if (decimals === 0) return cleaned.slice(0, dot);
  return `${cleaned.slice(0, dot)}.${cleaned.slice(dot + 1).replace(/\./g, "").slice(0, decimals)}`;
}

export const toPriceInput = (n: number) => String(n);

type Props = Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type"> & {
  value: string;
  onValueChange: (value: string) => void;
  /** decimal places allowed (0 = whole numbers) */
  decimals?: number;
};

/** Numbers-only price field: any other character typed or pasted is dropped. */
export const PriceInput = forwardRef<HTMLInputElement, Props>(function PriceInput({ value, onValueChange, decimals = 2, className, ...props }, ref) {
  return (
    <input
      ref={ref}
      type="text"
      inputMode={decimals ? "decimal" : "numeric"}
      autoComplete="off"
      value={value}
      onChange={(e) => onValueChange(sanitizePriceInput(e.target.value, decimals))}
      className={cn("tabular-nums", className)}
      {...props}
    />
  );
});
