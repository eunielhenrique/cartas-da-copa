'use client'

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Search, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { createClient } from "@/lib/supabase/client";
import { AppHeader, AppShell } from "@/components/ui/AppHeader";
import { CardThumb } from "@/components/album/CardThumb";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { FAKE_TRADES, type FakeTrade, ME_ID } from "@/lib/fake-trades";
import type { Rarity } from "@/lib/rarity";

type Step = 1 | 2 | 3;

export default function NewTradePage() {
  const router = useRouter();
  const supabase = createClient();

  const [userId, setUserId] = useState<string | null>(null);
  const [step, setStep] = useState<Step>(1);
  const [loading, setLoading] = useState(false);
  
  // Real data from Supabase
  const [myDuplicates, setMyDuplicates] = useState<any[]>([]);
  const [userSearchResults, setUserSearchResults] = useState<any[]>([]);
  const [stickersList, setStickersList] = useState<any[]>([]);
  
  const [offerSel, setOfferSel] = useState<Record<string, number>>({});
  const [counterparty, setCounterparty] = useState<{
    id: string;
    display_name: string;
  } | null>(null);
  const [search, setSearch] = useState("");
  const [requestSel, setRequestSel] = useState<Record<string, number>>({});
  const [note, setNote] = useState("");

  // Get current user id
  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) setUserId(user.id);
    });
  }, [supabase]);

  // Load my duplicate stickers (real database)
  useEffect(() => {
    if (!userId) return;
    setLoading(true);
    supabase
      .from("user_stickers")
      .select("quantity, sticker:stickers(id, code, number, player_name, country_name, flag_emoji)")
      .eq("user_id", userId)
      .eq("status", "duplicate")
      .then(({ data, error }) => {
        if (!error && data) {
          setMyDuplicates(data);
        }
        setLoading(false);
      });
  }, [userId, supabase]);

  // Search users in real database
  useEffect(() => {
    if (search.trim().length < 2) {
      setUserSearchResults([]);
      return;
    }
    supabase
      .from("profiles")
      .select("id, display_name")
      .ilike("display_name", `%${search.trim()}%`)
      .neq("id", userId ?? "")
      .limit(10)
      .then(({ data, error }) => {
        if (!error && data) {
          setUserSearchResults(data);
        }
      });
  }, [search, userId, supabase]);

  // Load stickers list from real database for request step
  useEffect(() => {
    if (step === 3 && stickersList.length === 0) {
      setLoading(true);
      supabase
        .from("stickers")
        .select("id, code, player_name, country_name, flag_emoji, number")
        .order("code")
        .limit(48)
        .then(({ data, error }) => {
          if (!error && data) {
            setStickersList(data);
          }
          setLoading(false);
        });
    }
  }, [step, stickersList.length, supabase]);

  const offerCount = sum(offerSel);
  const requestCount = sum(requestSel);

  const handleCreateTrade = async () => {
    if (!userId || !counterparty) return;
    setLoading(true);
    
    // Create new trade in fake trades local array for simulation
    const newTradeId = `t-local-${Date.now()}`;
    const newTradeItems = [
      ...Object.entries(offerSel)
        .filter(([, q]) => q > 0)
        .map(([id, q]) => {
          const item = myDuplicates.find(d => String(d.sticker.id) === id);
          return {
            side: "initiator" as const,
            quantity: q,
            card: {
              id,
              number: item?.sticker.number ?? 0,
              name: item?.sticker.player_name ?? "Figurinha",
              team: item?.sticker.country_name ?? "Especial",
              rarity: "COMMON" as Rarity,
            }
          };
        }),
      ...Object.entries(requestSel)
        .filter(([, q]) => q > 0)
        .map(([id, q]) => {
          const item = stickersList.find(s => String(s.id) === id);
          return {
            side: "counterparty" as const,
            quantity: q,
            card: {
              id,
              number: item?.number ?? 0,
              name: item?.player_name ?? "Figurinha",
              team: item?.country_name ?? "Especial",
              rarity: "COMMON" as Rarity,
            }
          };
        })
    ];

    const newTrade: FakeTrade = {
      id: newTradeId,
      status: "PENDING",
      version: 1,
      initiator_id: ME_ID,
      counterparty_id: counterparty.id,
      partner_name: counterparty.display_name,
      note: note.trim() || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      items: newTradeItems,
      events: [{ id: "ev-1", status: "PENDING", created_at: new Date().toISOString() }]
    };

    // Prepend to simulation array
    FAKE_TRADES.unshift(newTrade);
    
    toast.success("Proposta de troca criada com sucesso!");
    setLoading(false);
    router.push(`/trades/${newTradeId}`);
  };

  return (
    <AppShell>
      <AppHeader showBack eyebrow={`Passo ${step} de 3`} title="Nova troca" />

      <Stepper step={step} />

      {step === 1 ? (
        <Step1Spares
          loading={loading}
          items={myDuplicates}
          sel={offerSel}
          setSel={setOfferSel}
        />
      ) : step === 2 ? (
        <Step2Partner
          search={search}
          setSearch={setSearch}
          results={userSearchResults}
          loading={loading}
          selected={counterparty}
          onSelect={setCounterparty}
        />
      ) : (
        <Step3Request
          loading={loading}
          items={stickersList}
          sel={requestSel}
          setSel={setRequestSel}
          note={note}
          setNote={setNote}
        />
      )}

      {/* Footer controls */}
      <div className="sticky bottom-20 mt-6 flex gap-2 rounded-2xl border border-borda bg-card/85 p-3 shadow-elev backdrop-blur">
        {step > 1 ? (
          <Button
            variant="secondary"
            className="flex-1"
            onClick={() => setStep((s) => (s - 1) as Step)}
          >
            Voltar
          </Button>
        ) : null}
        {step < 3 ? (
          <Button
            className="flex-1"
            disabled={
              (step === 1 && offerCount === 0) ||
              (step === 2 && !counterparty)
            }
            onClick={() => setStep((s) => (s + 1) as Step)}
          >
            Continuar <ArrowRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button
            className="flex-1"
            disabled={requestCount === 0 || loading}
            onClick={handleCreateTrade}
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Enviar Proposta
          </Button>
        )}
      </div>
    </AppShell>
  );
}

function Stepper({ step }: { step: Step }) {
  return (
    <ol className="mb-5 grid grid-cols-3 gap-2">
      {[1, 2, 3].map((n) => (
        <li
          key={n}
          className={cn(
            "h-1.5 rounded-full transition",
            n <= step ? "bg-verde" : "bg-card-2 border border-borda"
          )}
        />
      ))}
    </ol>
  );
}

function Step1Spares({
  loading,
  items,
  sel,
  setSel,
}: {
  loading: boolean;
  items: any[];
  sel: Record<string, number>;
  setSel: (s: Record<string, number>) => void;
}) {
  if (loading) {
    return (
      <div className="flex justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-verde" />
      </div>
    );
  }
  if (items.length === 0) {
    return (
      <EmptyState
        title="Sem repetidas marcadas"
        description="Você ainda não marcou nenhuma figurinha como repetida no seu álbum."
      />
    );
  }
  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-texto-2">
        Selecione as suas figurinhas repetidas que deseja oferecer para troca:
      </p>
      <div className="grid grid-cols-3 gap-3">
        {items.map((i) => {
          const c = i.sticker;
          const max = i.quantity; // duplicates count
          const idStr = String(c.id);
          const curr = sel[idStr] ?? 0;
          const next = (curr + 1) % (max + 1);
          return (
            <div key={c.id} className="relative">
              <CardThumb
                name={c.player_name || c.code}
                number={c.number}
                team={c.country_name}
                rarity="COMMON"
                spareCount={max - 1}
                selected={curr > 0}
                onClick={() => setSel({ ...sel, [idStr]: next })}
              />
              {curr > 0 ? (
                <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-verde text-xs font-bold text-black shadow-elev ring-1 ring-white">
                  {curr}
                </span>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Step2Partner({
  search,
  setSearch,
  results,
  loading,
  selected,
  onSelect,
}: {
  search: string;
  setSearch: (v: string) => void;
  results: any[];
  loading: boolean;
  selected: { id: string; display_name: string } | null;
  onSelect: (u: { id: string; display_name: string } | null) => void;
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="relative mb-3">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input
          autoFocus
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar colecionador (mín. 2 letras)"
          className="input pl-9"
        />
      </div>

      {selected ? (
        <div className="mb-3 flex items-center justify-between rounded-xl border border-verde/50 bg-verde/10 p-3">
          <div>
            <p className="text-[9px] uppercase tracking-wider text-verde font-semibold">
              Parceiro selecionado
            </p>
            <p className="font-semibold text-texto">{selected.display_name}</p>
          </div>
          <button
            onClick={() => onSelect(null)}
            className="text-xs text-verde hover:underline font-semibold"
          >
            Mudar
          </button>
        </div>
      ) : null}

      {search.trim().length < 2 ? (
        <p className="text-center text-xs text-muted">
          Escreva o nome do colecionador para buscar no banco de dados.
        </p>
      ) : loading ? (
        <div className="flex justify-center p-4">
          <Loader2 className="h-6 w-6 animate-spin text-verde" />
        </div>
      ) : results.length === 0 ? (
        <EmptyState title="Nenhum colecionador encontrado" />
      ) : (
        <ul className="space-y-2">
          {results.map((u) => (
            <li key={u.id}>
              <button
                onClick={() => onSelect(u)}
                className={cn(
                  "flex w-full items-center justify-between rounded-xl border bg-card p-3 text-left transition",
                  selected?.id === u.id
                    ? "border-verde"
                    : "border-borda hover:bg-card-2"
                )}
              >
                <span className="font-semibold text-texto">{u.display_name}</span>
                {selected?.id === u.id ? (
                  <Check className="h-4 w-4 text-verde" />
                ) : null}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Step3Request({
  loading,
  items,
  sel,
  setSel,
  note,
  setNote,
}: {
  loading: boolean;
  items: any[];
  sel: Record<string, number>;
  setSel: (s: Record<string, number>) => void;
  note: string;
  setNote: (v: string) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <p className="text-xs text-texto-2">
        Selecione as figurinhas que você gostaria de receber do parceiro:
      </p>
      {loading ? (
        <div className="flex justify-center p-8">
          <Loader2 className="h-8 w-8 animate-spin text-verde" />
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-3">
          {items.map((c) => {
            const idStr = String(c.id);
            const curr = sel[idStr] ?? 0;
            const next = (curr + 1) % 3; // allow requesting up to 2 copies
            return (
              <div key={c.id} className="relative">
                <CardThumb
                  name={c.player_name || c.code}
                  number={c.number}
                  team={c.country_name}
                  rarity="COMMON"
                  selected={curr > 0}
                  onClick={() => setSel({ ...sel, [idStr]: next })}
                />
                {curr > 0 ? (
                  <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-accent text-xs font-bold text-black shadow-gold ring-1 ring-white">
                    {curr}
                  </span>
                ) : null}
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-2">
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-texto-2">
          Mensagem (opcional)
        </label>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Escreva uma mensagem ou proposta..."
          maxLength={240}
          rows={3}
          className="input"
          style={{ height: "auto" }}
        />
      </div>
    </div>
  );
}

function sum(m: Record<string, number>) {
  return Object.values(m).reduce((a, b) => a + b, 0);
}
