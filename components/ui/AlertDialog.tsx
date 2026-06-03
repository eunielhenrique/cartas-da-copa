import * as React from "react";
import { cn } from "@/lib/utils";

interface AlertDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}

export function AlertDialog({ open, onOpenChange, children }: AlertDialogProps) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      {/* Background click to close */}
      <div className="absolute inset-0" onClick={() => onOpenChange(false)} />
      <div className="relative w-full max-w-sm rounded-2xl border border-borda bg-card p-6 shadow-xl z-10">
        {children}
      </div>
    </div>
  );
}

export function AlertDialogContent({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("space-y-4", className)}>{children}</div>;
}

export function AlertDialogHeader({ children }: { children: React.ReactNode }) {
  return <div className="space-y-2">{children}</div>;
}

export function AlertDialogTitle({ children, className }: { children: React.ReactNode; className?: string }) {
  return <h2 className={cn("font-display text-xl text-texto font-semibold", className)}>{children}</h2>;
}

export function AlertDialogDescription({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn("text-sm text-texto-2", className)}>{children}</p>;
}

export function AlertDialogFooter({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-2", className)}>{children}</div>;
}

export function AlertDialogCancel({ children, asChild, ...props }: any) {
  return <div {...props}>{children}</div>;
}

export function AlertDialogAction({ children, asChild, ...props }: any) {
  return <div {...props}>{children}</div>;
}
