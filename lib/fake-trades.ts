import type { Rarity } from "@/lib/rarity";

export type FakeCard = {
  id: string;
  number: number;
  name: string;
  team: string | null;
  rarity: Rarity;
  image_url?: string | null;
};

export type FakeTradeItem = {
  side: "initiator" | "counterparty";
  quantity: number;
  card: FakeCard;
};

export type FakeTradeEvent = {
  id: string;
  status: string;
  created_at: string;
  note?: string | null;
};

export type FakeTrade = {
  id: string;
  status:
    | "PENDING"
    | "NEGOTIATING"
    | "AWAITING_COUNTERPARTY_CONFIRM"
    | "AWAITING_INITIATOR_CONFIRM"
    | "ACCEPTED"
    | "COMPLETED"
    | "DECLINED"
    | "CANCELLED";
  version: number;
  initiator_id: string;
  counterparty_id: string;
  partner_name: string;
  note: string | null;
  created_at: string;
  updated_at: string;
  items: FakeTradeItem[];
  events: FakeTradeEvent[];
};

export const ME_ID = "me";

const CARDS: Record<string, FakeCard> = {
  marquinhos: {
    id: "c-marquinhos",
    number: 3,
    name: "Marquinhos",
    team: "Brasil",
    rarity: "RARE" as Rarity,
    image_url: "/cards/marquinhos.jpeg",
  },
  vinicius: {
    id: "c-vinicius",
    number: 9,
    name: "Vinícius Jr.",
    team: "Brasil",
    rarity: "LEGENDARY" as Rarity,
    image_url: "/cards/vinicius-jr.jpeg",
  },
  raphinha: {
    id: "c-raphinha",
    number: 12,
    name: "Raphinha",
    team: "Brasil",
    rarity: "RARE" as Rarity,
    image_url: "/cards/raphinha.jpeg",
  },
  joaoPedro: {
    id: "c-joao-pedro",
    number: 25,
    name: "João Pedro",
    team: "Brasil",
    rarity: "EPIC" as Rarity,
    image_url: "/cards/joao-pedro.jpeg",
  },
  alisson: {
    id: "c-alisson",
    number: 1,
    name: "Alisson",
    team: "Brasil",
    rarity: "EPIC" as Rarity,
  },
  neymar: {
    id: "c-neymar",
    number: 10,
    name: "Neymar Jr.",
    team: "Brasil",
    rarity: "LEGENDARY" as Rarity,
  },
  casemiro: {
    id: "c-casemiro",
    number: 5,
    name: "Casemiro",
    team: "Brasil",
    rarity: "RARE" as Rarity,
  },
  rodrygo: {
    id: "c-rodrygo",
    number: 21,
    name: "Rodrygo",
    team: "Brasil",
    rarity: "EPIC" as Rarity,
  },
  militao: {
    id: "c-militao",
    number: 4,
    name: "Éder Militão",
    team: "Brasil",
    rarity: "COMMON" as Rarity,
  },
};

const now = Date.now();
const h = (n: number) => new Date(now - n * 3600_000).toISOString();

export const FAKE_TRADES: FakeTrade[] = [
  {
    id: "t-001",
    status: "PENDING",
    version: 1,
    initiator_id: ME_ID,
    counterparty_id: "u-lucas",
    partner_name: "Lucas Almeida",
    note: "Topa trocar? Tenho repetida do Vini.",
    created_at: h(2),
    updated_at: h(2),
    items: [
      { side: "initiator", quantity: 1, card: CARDS.vinicius },
      { side: "counterparty", quantity: 1, card: CARDS.neymar },
    ],
    events: [{ id: "e1", status: "PENDING", created_at: h(2) }],
  },
  {
    id: "t-002",
    status: "AWAITING_INITIATOR_CONFIRM",
    version: 2,
    initiator_id: "u-mariana",
    counterparty_id: ME_ID,
    partner_name: "Mariana Costa",
    note: "Posso somar o Casemiro também?",
    created_at: h(12),
    updated_at: h(1),
    items: [
      { side: "initiator", quantity: 1, card: CARDS.joaoPedro },
      { side: "initiator", quantity: 1, card: CARDS.casemiro },
      { side: "counterparty", quantity: 1, card: CARDS.raphinha },
    ],
    events: [
      { id: "e1", status: "PENDING", created_at: h(12) },
      { id: "e2", status: "NEGOTIATING", created_at: h(6) },
      { id: "e3", status: "AWAITING_INITIATOR_CONFIRM", created_at: h(1) },
    ],
  },
  {
    id: "t-003",
    status: "NEGOTIATING",
    version: 1,
    initiator_id: ME_ID,
    counterparty_id: "u-pedro",
    partner_name: "Pedro Henrique",
    note: null,
    created_at: h(30),
    updated_at: h(5),
    items: [
      { side: "initiator", quantity: 2, card: CARDS.militao },
      { side: "counterparty", quantity: 1, card: CARDS.rodrygo },
    ],
    events: [
      { id: "e1", status: "PENDING", created_at: h(30) },
      { id: "e2", status: "NEGOTIATING", created_at: h(5) },
    ],
  },
  {
    id: "t-004",
    status: "COMPLETED",
    version: 3,
    initiator_id: ME_ID,
    counterparty_id: "u-ana",
    partner_name: "Ana Beatriz",
    note: "Valeu!",
    created_at: h(96),
    updated_at: h(72),
    items: [
      { side: "initiator", quantity: 1, card: CARDS.marquinhos },
      { side: "counterparty", quantity: 1, card: CARDS.alisson },
    ],
    events: [
      { id: "e1", status: "PENDING", created_at: h(96) },
      { id: "e2", status: "ACCEPTED", created_at: h(80) },
      { id: "e3", status: "COMPLETED", created_at: h(72) },
    ],
  },
  {
    id: "t-005",
    status: "DECLINED",
    version: 2,
    initiator_id: "u-rafael",
    counterparty_id: ME_ID,
    partner_name: "Rafael Mendes",
    note: "Topa esse pacote?",
    created_at: h(120),
    updated_at: h(110),
    items: [
      { side: "initiator", quantity: 1, card: CARDS.militao },
      { side: "counterparty", quantity: 1, card: CARDS.vinicius },
    ],
    events: [
      { id: "e1", status: "PENDING", created_at: h(120) },
      { id: "e2", status: "DECLINED", created_at: h(110) },
    ],
  },
];

export function getFakeTrade(id: string) {
  return FAKE_TRADES.find((t) => t.id === id) ?? null;
}
