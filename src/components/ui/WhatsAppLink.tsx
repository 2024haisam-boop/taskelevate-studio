"use client";

import { MessageCircle } from "lucide-react";
import { whatsappHref } from "@/data/site-config";
import { track } from "@/lib/analytics/track";
import { cn } from "@/lib/utils/cn";

interface Props {
  location: string;
  /** The first message, pre-filled in the visitor's WhatsApp (they can edit it before sending) */
  message?: string;
  className?: string;
  label?: string;
  variant?: "glass" | "primary" | "plain";
  size?: "sm" | "md" | "lg";
}

/**
 * "Chat on WhatsApp" — renders NOTHING unless a real number is configured (NEXT_PUBLIC_WHATSAPP_NUMBER).
 * Opens the visitor's own WhatsApp with a short first message they can edit.
 */
export function WhatsAppLink({ location, message = "Hi Taskelevate Studios, I'd like a quote.", className, label = "Chat on WhatsApp", variant = "glass", size = "lg" }: Props) {
  const href = whatsappHref(message);
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      data-glass-reflect={variant === "glass" ? "" : undefined}
      className={cn(variant !== "plain" && "btn", variant === "glass" && "glass btn-glass", variant === "primary" && "btn-primary", size === "lg" && variant !== "plain" && "btn-lg", size === "sm" && variant !== "plain" && "btn-sm", className)}
      onClick={() => track("whatsapp_clicked", { location })}
    >
      <MessageCircle className="size-4" aria-hidden="true" />
      {label}
      <span className="sr-only">(opens WhatsApp)</span>
    </a>
  );
}
