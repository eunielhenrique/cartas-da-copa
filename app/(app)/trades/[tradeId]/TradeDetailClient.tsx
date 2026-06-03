'use client'

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, X } from "lucide-react";
import { toast } from "sonner";

import { AppHeader, AppShell } from "@/components/ui/AppHeader";
import { CardThumb } from "@/components/album/CardThumb";
import { Button } from "@/components/ui/Button";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
  AlertDialogCancel,
} from "@/components/ui/AlertDialog";
import { cn } from "@/lib/utils";
import { EmptyState } from "@/components/ui/EmptyState";
import { TradeChat } from "@/components/ui/TradeChat";
import { getFakeTrade, ME_ID, type FakeTradeItem, type FakeTradeEvent } from "@/lib/fake-trades";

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

const TERMINAL = ["COMPLETED", "DECLINED", "CANCELLED"];

type PendingAction = "ACCEPTED" | "DECLINED" | "CANCELLED" | null;

const ACTION_CONFIG: Record<
  Exclude<PendingAction, null>,
  { title: string; description: string; confirmLabel: string; confirmVariant: "default" | "destructive" }
> = {
  ACCEPTED: {
    title: "Aceitar proposta",
    description: "As figurinhas serão adicionadas ao seu álbum e as repetidas trocadas de dono. Confirmar?",
    confirmLabel: "Confirmar",
    confirmVariant: "default",
  },
  DECLINED: {
    title: "Recusar proposta",
    description: "Tem certeza que deseja recusar esta proposta de troca?",
    confirmLabel: "Recusar",
    confirmVariant: "destructive",
  },
  CANCELLED: {
    title: "Cancelar proposta",
    description: "Tem certeza que deseja cancelar esta proposta enviada?",
    confirmLabel: "Cancelar",
    confirmVariant: "destructive",
  },
};

export default function TradeDetailClient({ tradeId }: { tradeId: string }) {
  const router = useRouter();
  const trade = getFakeTrade(tradeId);

  const [status, setStatus] = useState(trade?.status ?? "PENDING");
  const [events, setEvents] = useState<FakeTradeEvent[]>(trade?.events ?? []);
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);

  if (!trade) {
    return (
      <AppShell>
        <AppHeader showBack title="Troca" />
        <EmptyState title="Troca não encontrada" description="Esta proposta pode ter sido removida." />
        <div className="mt-6 flex justify-center">
          <Button variant="secondary" onClick={() => router.push("/trades")}>
            Voltar à lista
          </Button>
        </div>
      </AppShell>
    );
  }

  const meIsInitiator = trade.initiator_id === ME_ID;
  const offerSide = meIsInitiator ? "initiator" : "counterparty";
  const requestSide = meIsInitiator ? "counterparty" : "initiator";
  const offered = trade.items.filter((i) => i.side === offerSide);
  const requested = trade.items.filter((i) => i.side === requestSide);
  const terminal = TERMINAL.includes(status);

  const respond = (next: "ACCEPTED" | "DECLINED" | "CANCELLED") => {
    const newEvent: FakeTradeEvent = {
      id: `e-${Date.now()}`,
      status: next,
      created_at: new Date().toISOString(),
    };
    setStatus(next);
    setEvents((prev) => [...prev, newEvent]);
    toast.success(
      next === "ACCEPTED"
        ? "Proposta aceita!"
        : next === "DECLINED"
          ? "Proposta recusada"
          : "Proposta cancelada"
    );
  };

  const confirm = () => {
    if (pendingAction) {
      respond(pendingAction);
    }
    setPendingAction(null);
  };

  const config = pendingAction ? ACTION_CONFIG[pendingAction] : null;

  return (
    <AppShell>
      <AppHeader showBack eyebrow={STATUS_LABEL[status] ?? status} title={trade.partner_name} />

      <div className="flex flex-col gap-4">
        <Side label="Você oferece" items={offered} accent="primary" />
        <Side label="Você recebe" items={requested} accent="accent" />

        {trade.note ? (
          <div className="rounded-xl border border-borda bg-card/70 p-3 text-sm">
            <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-texto-2">
              Mensagem
            </p>
            “{trade.note}”
          </div>
        ) : null}

        <h3 className="mt-2 text-xs font-semibold uppercase tracking-wider text-texto-2">
          Histórico
        </h3>
        <ol className="space-y-2">
          {events.map((ev) => (
            <li key={ev.id} className="rounded-xl border border-borda bg-card/60 p-3 text-xs">
              <p className="font-semibold text-texto">{STATUS_LABEL[ev.status] ?? ev.status}</p>
              <p className="text-texto-2 text-[10px] mt-0.5">
                {new Date(ev.created_at).toLocaleString("pt-BR")}
              </p>
            </li>
          ))}
        </ol>

        <TradeChat tradeId={tradeId} />

        {!terminal ? (
          <div className="mt-6 flex gap-2 rounded-2xl border border-borda bg-card/85 p-3 shadow-elev">
            {meIsInitiator ? (
              <Button
                variant="destructive"
                className="flex-1"
                onClick={() => setPendingAction("CANCELLED")}
              >
                <X className="h-4 w-4" /> Cancelar Proposta
              </Button>
            ) : (
              <>
                <Button
                  variant="secondary"
                  className="flex-1"
                  onClick={() => setPendingAction("DECLINED")}
                >
                  <X className="h-4 w-4" /> Recusar
                </Button>
                <Button
                  className="flex-1"
                  onClick={() => setPendingAction("ACCEPTED")}
                >
                  <Check className="h-4 w-4" /> Aceitar
                </Button>
              </>
            )}
          </div>
        ) : (
          <div className="mt-6 flex justify-center">
            <Button variant="secondary" onClick={() => router.push("/trades")}>
              Voltar à lista
            </Button>
          </div>
        )}
      </div>

      <AlertDialog open={!!pendingAction} onOpenChange={(open) => !open && setPendingAction(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {config?.title}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {config?.description}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              <Button variant="outline" className="w-full sm:w-auto" onClick={() => setPendingAction(null)}>
                Voltar
              </Button>
            </AlertDialogCancel>
            <AlertDialogAction>
              <Button
                variant={config?.confirmVariant ?? "default"}
                className="w-full sm:w-auto"
                onClick={confirm}
              >
                {config?.confirmLabel}
              </Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppShell>
  );
}

function Side({
  label,
  items,
  accent,
}: {
  label: string;
  items: FakeTradeItem[];
  accent: "primary" | "accent";
}) {
  return (
    <section>
      <div className="mb-2 flex items-center justify-between">
        <h3
          className={cn(
            "text-xs font-semibold uppercase tracking-wider",
            accent === "primary" ? "text-verde" : "text-accent"
          )}
        >
          {label}
        </h3>
        <span className="text-[10px] text-texto-2">
          {items.reduce((a, b) => a + b.quantity, 0)} carta(s)
        </span>
      </div>
      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-borda p-4 text-center text-xs text-muted">
          Nenhuma carta
        </p>
      ) : (
        <div className="grid grid-cols-3 gap-2">
          {items.map((i, idx) => (
            <div key={idx} className="relative">
              <CardThumb
                name={i.card.name}
                number={i.card.number}
                team={i.card.team}
                rarity={i.card.rarity}
                imageUrl={i.card.image_url}
              />
              {i.quantity > 1 ? (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-black ring-1 ring-white">
                  x{i.quantity}
                </span>
              ) : null}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
