export type Rarity = "COMMON" | "UNCOMMON" | "RARE" | "EPIC" | "LEGENDARY";

export const RARITY_LABEL: Record<Rarity, string> = {
  COMMON: "Comum",
  UNCOMMON: "Incomum",
  RARE: "Rara",
  EPIC: "Épica",
  LEGENDARY: "Lendária",
};

export const RARITY_ORDER: Rarity[] = [
  "COMMON",
  "UNCOMMON",
  "RARE",
  "EPIC",
  "LEGENDARY",
];

// Tailwind helpers — usam --color-rarity-* definidos em styles.css
export const RARITY_TEXT: Record<Rarity, string> = {
  COMMON: "text-rarity-common",
  UNCOMMON: "text-rarity-uncommon",
  RARE: "text-rarity-rare",
  EPIC: "text-rarity-epic",
  LEGENDARY: "text-rarity-legendary",
};

export const RARITY_RING: Record<Rarity, string> = {
  COMMON: "ring-rarity-common/40",
  UNCOMMON: "ring-rarity-uncommon/50",
  RARE: "ring-rarity-rare/60",
  EPIC: "ring-rarity-epic/60",
  LEGENDARY: "ring-rarity-legendary/70",
};

export const RARITY_BG: Record<Rarity, string> = {
  COMMON: "bg-rarity-common/15",
  UNCOMMON: "bg-rarity-uncommon/15",
  RARE: "bg-rarity-rare/15",
  EPIC: "bg-rarity-epic/15",
  LEGENDARY: "bg-rarity-legendary/20",
};
