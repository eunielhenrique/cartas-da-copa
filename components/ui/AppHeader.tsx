'use client'

import type { ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";

interface AppHeaderProps {
  title?: string;
  eyebrow?: string;
  showBack?: boolean;
  right?: ReactNode;
  className?: string;
}

export function AppHeader({
  title,
  eyebrow,
  showBack,
  right,
  className,
}: AppHeaderProps) {
  const router = useRouter();

  return (
    <header
      className={cn(
        "sticky top-0 z-30 mb-4 flex items-center gap-3 border-b border-border/60 bg-background/85 px-4 py-3 backdrop-blur-xl",
        className
      )}
    >
      {showBack ? (
        <button
          type="button"
          onClick={() => router.back()}
          className="-ml-1 flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-foreground transition hover:bg-secondary"
          aria-label="Voltar"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
      ) : null}

      <div className="flex-1 min-w-0">
        {eyebrow ? (
          <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-accent">
            {eyebrow}
          </p>
        ) : null}
        {title ? (
          <h1 className="truncate font-display text-2xl leading-tight">
            {title}
          </h1>
        ) : null}
      </div>

      {right ? <div className="flex shrink-0 items-center gap-2">{right}</div> : null}
    </header>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return <div className="mx-auto w-full max-w-md px-4 pt-2">{children}</div>;
}

export function HeaderLogoLink() {
  return (
    <Link
      href="/album"
      className="font-display text-xl tracking-wider text-accent hover:opacity-80"
    >
      CDC
    </Link>
  );
}
