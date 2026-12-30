import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

export function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={cn("h-4 w-4 shrink-0", className)} aria-hidden>
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 110-4.124 2.062 2.062 0 010 4.124zM7.119 20.452H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

export function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={cn("h-4 w-4 shrink-0", className)} aria-hidden>
      <rect x="2.5" y="2.5" width="19" height="19" rx="5" ry="5" />
      <circle cx="12" cy="12" r="4.25" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

interface Props {
  href?: string;
  label: string;
  icon?: ReactNode;
  className?: string;
  /** shown when href is empty (not provided yet) — rendered as inert, never as a fabricated link */
  pendingNote?: string;
}

export function SocialLink({ href, label, icon, className, pendingNote = "soon" }: Props) {
  if (!href) {
    return (
      <span className={cn("inline-flex items-center gap-2 text-mute", className)} aria-disabled="true" title={`${label} link not provided yet`}>
        {icon}
        {label}
        <span className="rounded-full border border-current px-1.5 py-px font-mono text-[9px] uppercase tracking-widest">{pendingNote}</span>
      </span>
    );
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${label} (opens in a new tab)`}
      className={cn("group relative inline-flex items-center gap-1.5 overflow-hidden transition-colors duration-300 hover:text-vermilion", className)}
    >
      {icon && <span className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-110">{icon}</span>}
      <span className="relative">
        {label}
        <span className="absolute -bottom-0.5 left-0 h-px w-full origin-right scale-x-0 bg-current transition-transform duration-500 ease-out group-hover:origin-left group-hover:scale-x-100" />
      </span>
      <span aria-hidden className="transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
        ↗
      </span>
    </a>
  );
}
