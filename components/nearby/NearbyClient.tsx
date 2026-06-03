'use client'

import { useCallback, useEffect, useState } from "react";
import { NearbyMap } from "./NearbyMap";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { MapPin, Locate, ArrowRight, Filter } from "lucide-react";
import { cn } from "@/lib/utils";

interface NearbyClientProps {
  initialLat: number | null;
  initialLng: number | null;
  initialRadius: number;
}

const FILTERS = [
  { id: "all", label: "Todas" },
  { id: "legendary", label: "Lendárias" },
  { id: "shiny", label: "Brilhantes" },
  { id: "standard", label: "Comuns" },
];

export function NearbyClient({
  initialLat,
  initialLng,
  initialRadius,
}: NearbyClientProps) {
  const router = useRouter();
  const [lat, setLat] = useState<number | null>(initialLat);
  const [lng, setLng] = useState<number | null>(initialLng);
  const [radius, setRadius] = useState<number>(initialRadius);
  const [collectors, setCollectors] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState("all");

  const fetchNearby = useCallback(async (la: number, lo: number, r: number) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/discover?lat=${la}&lng=${lo}&radius=${r}&limit=50`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setCollectors(data.users ?? []);
    } catch {
      toast.error("Erro ao buscar colecionadores na região");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (lat != null && lng != null) {
      fetchNearby(lat, lng, radius);
    }
  }, [lat, lng, radius, fetchNearby]);

  const handlePositionChange = (latlng: [number, number]) => {
    setLat(latlng[0]);
    setLng(latlng[1]);
    
    // Save location to user profile
    fetch('/api/profile/location', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lat: latlng[0], lng: latlng[1], geo_radius_km: radius }),
    }).catch(() => {});
  };

  const handleUpdate = () => {
    if (lat != null && lng != null) {
      fetchNearby(lat, lng, radius);
      toast.success("Mapa e lista de colecionadores atualizados");
    }
  };

  const filteredCollectors = collectors.filter((c) => {
    if (filter === "all") return true;
    
    // Check if the collector has any stickers of the matching rarity
    const giveRarities = c.stickers_i_give ?? [];
    const recvRarities = c.stickers_i_receive ?? [];
    
    // In our discovery mock and database, stickers are strings like "BRA10"
    // Rarity of specific cards can be checked, but for simplicity:
    // If filter is legendary, check if they have messi/vini/cr7 (common legendary prefix IDs)
    const isLegendary = (code: string) => ["ARG10", "BRA14", "POR15", "FRA10", "KOR18", "CAN3"].includes(code);
    const isShiny = (code: string) => code.endsWith("1") || code.endsWith("7") || code.endsWith("13"); // mock shiny pattern
    
    if (filter === "legendary") {
      return giveRarities.some(isLegendary) || recvRarities.some(isLegendary);
    }
    if (filter === "shiny") {
      return giveRarities.some(isShiny) || recvRarities.some(isShiny);
    }
    if (filter === "standard") {
      return giveRarities.some((code: string) => !isLegendary(code) && !isShiny(code)) ||
             recvRarities.some((code: string) => !isLegendary(code) && !isShiny(code));
    }
    return true;
  });

  return (
    <div className="flex flex-col min-h-screen bg-[#05020A] pb-24 text-white">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-borda bg-[#05020A] px-6 py-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-verde">
            Geolocalização
          </p>
          <h1 className="font-display text-2xl font-bold tracking-wider text-texto">
            Por Perto
          </h1>
        </div>
        <button
          onClick={handleUpdate}
          className="flex h-9 items-center gap-1.5 rounded-full border border-borda bg-card px-3 text-[11px] font-semibold text-texto transition hover:bg-card-2"
          aria-label="Atualizar mapa"
        >
          <Locate className="h-3.5 w-3.5" />
          {loading ? "Carregando..." : "Atualizar"}
        </button>
      </header>

      <div className="px-6 py-4 flex-1 flex flex-col gap-4">
        {/* Map */}
        {lat != null && lng != null ? (
          <div className="relative h-80 w-full overflow-hidden rounded-2xl border border-borda bg-card shadow-elev">
            <NearbyMap
              className="h-full w-full"
              me={[lat, lng]}
              radius={radius}
              collectors={filteredCollectors}
              onPositionChange={handlePositionChange}
            />

            {/* Legend */}
            <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between rounded-xl border border-borda bg-card/85 px-3 py-2 text-[10px] backdrop-blur z-[400]">
              <span className="flex items-center gap-1.5 text-texto-2">
                <span className="h-2 w-2 rounded-full bg-verde" /> Você
              </span>
              <span className="flex items-center gap-1.5 text-texto-2">
                <span className="h-2 w-2 rounded-full bg-[#bf953f]" /> Alta Afinidade
              </span>
              <span className="flex items-center gap-1.5 text-texto-2">
                <span className="h-2 w-2 rounded-full bg-[#00C250]" /> Média
              </span>
              <span className="flex items-center gap-1.5 text-texto-2">
                <span className="h-2 w-2 rounded-full bg-[#a1c4fd]" /> Baixa
              </span>
            </div>
          </div>
        ) : (
          <div className="flex h-80 w-full items-center justify-center rounded-2xl border border-borda bg-card text-texto-2">
            Obtendo sua geolocalização...
          </div>
        )}

        {/* Filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 mt-2">
          <Filter className="h-3.5 w-3.5 shrink-0 text-muted" />
          {FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={cn(
                "shrink-0 rounded-full border px-3 py-1 text-xs font-semibold transition",
                filter === f.id
                  ? "border-verde bg-verde text-black"
                  : "border-borda bg-card text-texto-2 hover:text-texto"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Radius control slider */}
        <div className="flex items-center justify-between rounded-xl border border-borda bg-card p-3">
          <span className="text-xs text-texto-2">Raio de busca: <strong>{radius} km</strong></span>
          <div className="flex gap-2">
            {[5, 15, 50, 150].map((r) => (
              <button
                key={r}
                onClick={() => setRadius(r)}
                className={`rounded px-2.5 py-1 text-xs font-semibold transition ${
                  radius === r ? "bg-verde text-black" : "bg-card-2 border border-borda text-texto-2"
                }`}
              >
                {r}k
              </button>
            ))}
          </div>
        </div>

        {/* Collectors List */}
        <div className="flex flex-col gap-2 mt-2">
          <h2 className="font-display text-lg text-texto-2 tracking-wider uppercase">Colecionadores por perto</h2>
          <ul className="space-y-2">
            {filteredCollectors.length === 0 ? (
              <li className="rounded-xl border border-dashed border-borda bg-card/40 p-6 text-center text-sm text-muted">
                Nenhum colecionador encontrado neste raio.
              </li>
            ) : (
              filteredCollectors.map((c) => (
                <li key={c.user_id}>
                  <button
                    type="button"
                    onClick={() => {
                      // Propor troca ou iniciar chat
                      router.push(`/chat?user=${c.user_id}`);
                      toast.info(`Iniciando conversa com ${c.display_name}`);
                    }}
                    className="flex w-full items-center gap-3 rounded-xl border border-borda bg-card/70 p-3 text-left transition hover:bg-card-2"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-verde/15 text-verde">
                      <MapPin className="h-4 w-4" />
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-semibold text-texto">{c.display_name}</p>
                        <span className="shrink-0 text-[10px] font-semibold text-texto-2">
                          {c.distance_km != null ? `${c.distance_km.toFixed(1)} km` : ""}
                        </span>
                      </div>
                      <p className="truncate text-xs text-muted">
                        {c.neighborhood ? `${c.neighborhood} · ` : ""}
                        {c.score > 0 ? `${c.score} figurinhas em comum` : "Compatível"}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-muted" />
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
