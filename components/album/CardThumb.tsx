import { cn } from "@/lib/utils";
import { RARITY_RING, RARITY_TEXT, type Rarity } from "@/lib/rarity";

export interface CardThumbProps {
  name: string;
  number: number;
  team?: string | null;
  rarity: Rarity;
  owned?: boolean;
  spareCount?: number;
  selected?: boolean;
  onClick?: () => void;
  className?: string;
  imageUrl?: string | null;
}

/**
 * Slot de álbum 3:4. Quando `owned=false`, vira slot vazio (silhueta).
 */
export function CardThumb({
  name,
  number,
  team,
  rarity,
  owned = true,
  spareCount = 0,
  selected,
  onClick,
  className,
  imageUrl,
}: CardThumbProps) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      onClick={onClick}
      className={cn(
        "group relative aspect-[3/4] w-full overflow-hidden rounded-xl ring-1 transition",
        owned
          ? `bg-card shadow-elev ${RARITY_RING[rarity]} hover:ring-2`
          : "bg-card/30 ring-border/60 [&_*]:opacity-50",
        selected && "ring-2 ring-primary",
        className,
      )}
    >
      {/* foto do jogador (se houver) */}
      {imageUrl ? (
        // eslint-disable-next-line @next/next-eslint/no-img-element
        <img
          src={imageUrl}
          alt={name}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : null}

      {/* fundo gradiente por raridade */}
      <div
        className={cn(
          "absolute inset-0 opacity-70",
          "bg-[radial-gradient(ellipse_at_top,var(--gradient-stop),transparent_60%)]",
          imageUrl && "mix-blend-overlay opacity-40",
        )}
        style={{
          // CSS var local
          ["--gradient-stop" as any]: `color-mix(in oklab, var(--rarity-${rarity.toLowerCase()}) 35%, transparent)`,
        }}
      />

      {/* número */}
      <div className="absolute left-2 top-2 rounded-md bg-background/70 px-1.5 py-0.5 font-display text-[10px] tracking-wider text-foreground/80 backdrop-blur">
        #{String(number).padStart(3, "0")}
      </div>

      {/* spare chip */}
      {owned && spareCount > 0 ? (
        <div className="absolute right-2 top-2 rounded-md bg-accent px-1.5 py-0.5 font-display text-[10px] tracking-wider text-accent-foreground shadow-gold">
          x{spareCount + 1}
        </div>
      ) : null}

      {/* iniciais (fallback quando não há imagem) */}
      <div className="relative flex h-full flex-col items-center justify-end p-2 text-center">
        {!imageUrl ? (
          <div
            className={cn(
              "mb-auto mt-6 flex h-12 w-12 items-center justify-center rounded-full bg-background/60 font-display text-lg",
              RARITY_TEXT[rarity],
            )}
          >
            {initials(name)}
          </div>
        ) : (
          <div className="mb-auto" />
        )}
        <div className={cn("w-full rounded-md px-1 py-0.5", imageUrl && "bg-background/70 backdrop-blur")}>
          <p className="line-clamp-1 text-[11px] font-semibold leading-tight">{name}</p>
          {team ? (
            <p className="line-clamp-1 text-[10px] text-muted-foreground">{team}</p>
          ) : null}
        </div>
      </div>
    </Tag>
  );
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((s) => s[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}
