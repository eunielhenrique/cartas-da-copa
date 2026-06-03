'use client'

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeftRight, Plus, History } from "lucide-react";

import { AppHeader, AppShell } from "@/components/ui/AppHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { cn } from "@/lib/utils";
import { FAKE_TRADES, ME_ID } from "@/lib/fake-trades";

const TAB_LABEL = {
  active: "Em aberto",
  history: "Histórico",
} as const;

const ACTIVE_STATUSES = [
  "PENDING",
  "NEGOTIATING",
  "AWAITING_COUNTERPARTY_CONFIRM",
  "AWAITING_INITIATOR_CONFIRM",
  "ACCEPTED",
];

const STATUS_LABEL: Record<string, string> = {
  PENDING: "Aguardando resposta",
  NEGOTIATING: "Em negociação",
  AWAITING_COUNTERPARTY_CONFIRM: "Aguardando confirmação",
  AWAITING_INITIATOR_CONFIRM: "Aguardando sua confirmação",
  ACCEPTED: "Aceita",
  COMPLETED: "Concluída",
  DECLINED: "Recusada",
  CANCELLED: "Cancelada",
};

export default function TradesListPage() {
  const [tab, setTab] = useState<keyof typeof TAB_LABEL>("active");

  const all = FAKE_TRADES;
  const filtered = useMemo(
    () =>
      tab === "active"
        ? all.filter((t) => ACTIVE_STATUSES.includes(t.status))
        : all.filter((t) => !ACTIVE_STATUSES.includes(t.status)),
    [all, tab]
  );

  return (
    <AppShell>
      <AppHeader
        eyebrow="Negociações"
        title="Trocas"
        right={
          <Link
            href="/trades/new"
            className="flex h-9 items-center gap-1.5 rounded-full bg-verde px-3 text-xs font-semibold text-black shadow-elev"
          >
            <Plus className="h-4 w-4" /> Nova
          </Link>
        }
      />

      <div className="mb-4 flex gap-2">
        {(Object.keys(TAB_LABEL) as Array<keyof typeof TAB_LABEL>).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "flex-1 rounded-full border px-3 py-2 text-xs font-semibold transition",
              t === tab
                ? "border-verde bg-verde/15 text-verde"
                : "border-borda bg-card text-texto-2"
            )}
          >
            {TAB_LABEL[t]}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={tab === "active" ? <ArrowLeftRight className="h-6 w-6" /> : <History className="h-6 w-6" />}
          title={tab === "active" ? "Nenhuma troca em aberto" : "Sem histórico ainda"}
          description={
            tab === "active"
              ? "Crie uma proposta a partir das suas repetidas."
              : "Suas trocas concluídas, recusadas ou canceladas aparecem aqui."
          }
        />
      ) : (
        <ul className="space-y-2 pb-6">
          {filtered.map((t) => (
            <li key={t.id}>
              <Link
                href={`/trades/${t.id}`}
                className="block rounded-xl border border-borda bg-card/80 p-4 hover:bg-card-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-display text-sm tracking-wider">
                    {t.initiator_id === ME_ID
                      ? `Você → ${t.partner_name}`
                      : `${t.partner_name} → você`}
                  </p>
                  <span className="text-[10px] uppercase tracking-wider text-accent">
                    {STATUS_LABEL[t.status] ?? t.status}
                  </span>
                </div>
                {t.note ? (
                  <p className="mt-1 line-clamp-1 text-xs text-texto-2">
                    “{t.note}”
                  </p>
                ) : null}
                <p className="mt-1 text-[10px] text-muted">
                  {new Date(t.updated_at).toLocaleString("pt-BR")}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </AppShell>
  );
}
