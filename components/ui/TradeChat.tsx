'use client'

import { useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

type Message = {
  id: string;
  sender: "me" | "partner";
  body: string;
  created_at: string;
};

const SEEDS: Record<string, Message[]> = {
  "t-001": [
    { id: "m1", sender: "partner", body: "E aí! Vi sua proposta, topa fechar pelo Neymar?", created_at: new Date(Date.now() - 60 * 60_000).toISOString() },
    { id: "m2", sender: "me", body: "Bora! Mando ainda hoje.", created_at: new Date(Date.now() - 30 * 60_000).toISOString() },
  ],
  "t-002": [
    { id: "m1", sender: "partner", body: "Posso somar o Casemiro também?", created_at: new Date(Date.now() - 6 * 3600_000).toISOString() },
    { id: "m2", sender: "me", body: "Hmm deixa eu pensar.", created_at: new Date(Date.now() - 5 * 3600_000).toISOString() },
    { id: "m3", sender: "partner", body: "Tranquilo, qualquer coisa avisa 👍", created_at: new Date(Date.now() - 60 * 60_000).toISOString() },
  ],
  "t-003": [
    { id: "m1", sender: "me", body: "Topa duas do Militão pelo Rodrygo?", created_at: new Date(Date.now() - 5 * 3600_000).toISOString() },
  ],
  "t-004": [
    { id: "m1", sender: "me", body: "Valeu, foi rápido!", created_at: new Date(Date.now() - 72 * 3600_000).toISOString() },
    { id: "m2", sender: "partner", body: "Quando quiser 🤝", created_at: new Date(Date.now() - 71 * 3600_000).toISOString() },
  ],
};

export function TradeChat({ tradeId }: { tradeId: string }) {
  const [text, setText] = useState("");
  const [messages, setMessages] = useState<Message[]>(() => SEEDS[tradeId] ?? []);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const value = text.trim();
    if (!value) return;
    setText("");
    setMessages((m) => [
      ...m,
      { id: `local-${Date.now()}`, sender: "me", body: value, created_at: new Date().toISOString() },
    ]);
  };

  return (
    <section className="mt-6">
      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-texto-2">
        Conversa
      </h3>

      <div className="max-h-80 overflow-y-auto rounded-xl border border-borda bg-card/60 p-3">
        {messages.length === 0 ? (
          <p className="text-center text-xs text-muted">
            Nenhuma mensagem ainda. Combine os detalhes da troca por aqui.
          </p>
        ) : (
          <ul className="space-y-2">
            {messages.map((m) => {
              const mine = m.sender === "me";
              return (
                <li key={m.id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
                  <div
                    className={cn(
                      "max-w-[75%] rounded-2xl px-3 py-2 text-sm",
                      mine
                        ? "bg-verde text-black font-medium"
                        : "bg-card-2 border border-borda text-texto",
                    )}
                  >
                    <p className="whitespace-pre-wrap break-words">{m.body}</p>
                    <div
                      className={cn(
                        "mt-1 flex items-center gap-1 text-[9px] opacity-75",
                        mine ? "justify-end text-black" : "justify-start text-texto-2",
                      )}
                    >
                      {new Date(m.created_at).toLocaleTimeString("pt-BR", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={onSubmit} className="mt-2 flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Escreva uma mensagem…"
          maxLength={2000}
          className="input flex-1"
        />
        <Button type="submit" disabled={!text.trim()} size="icon">
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </section>
  );
}
