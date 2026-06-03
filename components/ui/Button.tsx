import * as React from "react"
import { cn } from "@/lib/utils"

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  size?: "default" | "sm" | "lg" | "icon";
}

export function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonProps) {
  const base = "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-colors focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 cursor-pointer";
  
  const variants = {
    default: "bg-verde text-black hover:opacity-90 shadow-elev",
    destructive: "bg-vermelho text-white hover:opacity-90 shadow-elev",
    outline: "border border-borda bg-transparent hover:bg-card-2 text-texto",
    secondary: "bg-card border border-borda text-texto hover:bg-card-2",
    ghost: "bg-transparent text-texto-2 hover:text-texto hover:bg-card",
    link: "text-verde underline-offset-4 hover:underline",
  };

  const sizes = {
    default: "h-11 px-4 py-2",
    sm: "h-9 rounded-lg px-3 text-xs",
    lg: "h-12 rounded-xl px-8",
    icon: "h-10 w-10",
  };

  return (
    <button
      className={cn(base, variants[variant], sizes[size], className)}
      {...props}
    />
  );
}
