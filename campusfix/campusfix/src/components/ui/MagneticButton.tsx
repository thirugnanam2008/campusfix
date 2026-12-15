"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import { useMagnetic } from "@/hooks/useMagnetic";

interface Props {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: "primary" | "ghost";
  size?: "md" | "sm";
  type?: "button" | "submit";
  disabled?: boolean;
  className?: string;
  ariaLabel?: string;
}

export function MagneticButton({ children, href, onClick, variant = "primary", size = "md", type = "button", disabled, className = "", ariaLabel }: Props) {
  const aRef = useMagnetic<HTMLAnchorElement>();
  const bRef = useMagnetic<HTMLButtonElement>();
  const cls = `btn btn-${variant} ${size === "sm" ? "btn-sm" : ""} ${className}`;
  if (href) {
    return (
      <Link ref={aRef} href={href} className={cls} data-cursor="hover" aria-label={ariaLabel}>
        {children}
      </Link>
    );
  }
  return (
    <button ref={bRef} type={type} onClick={onClick} disabled={disabled} className={cls} data-cursor="hover" aria-label={ariaLabel}>
      {children}
    </button>
  );
}
