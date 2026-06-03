'use client'

import { useState } from "react";
import dynamic from "next/dynamic";
import { toast } from "sonner";

const NearbyMapInner = dynamic(
  () => import("./NearbyMapInner"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#05020A] text-muted-foreground text-sm">
        Carregando mapa...
      </div>
    ),
  }
);

interface NearbyMapProps {
  className?: string;
  me: [number, number];
  radius: number;
  collectors: any[];
  onPositionChange: (latlng: [number, number]) => void;
}

export function NearbyMap({
  className,
  me,
  radius,
  collectors,
  onPositionChange,
}: NearbyMapProps) {
  const [picking, setPicking] = useState(false);
  const [address, setAddress] = useState("");
  const [searching, setSearching] = useState(false);

  function useGeolocation() {
    if (!("geolocation" in navigator)) {
      toast.error("Geolocalização indisponível no seu navegador");
      return;
    }
    toast.info("Obtendo sua localização…");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onPositionChange([pos.coords.latitude, pos.coords.longitude]);
        toast.success("Localização atualizada com sucesso!");
      },
      () => toast.error("Não foi possível obter sua localização automática"),
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  async function searchAddress(e: React.FormEvent) {
    e.preventDefault();
    const q = address.trim().slice(0, 200);
    if (q.length < 3) {
      toast.error("Digite um endereço válido (min. 3 caracteres)");
      return;
    }
    setSearching(true);
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`;
      const res = await fetch(url, { headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error("network");
      const data = (await res.json()) as Array<{ lat: string; lon: string; display_name: string }>;
      if (!data.length) {
        toast.error("Endereço não encontrado");
        return;
      }
      const lat = parseFloat(data[0].lat);
      const lon = parseFloat(data[0].lon);
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
        toast.error("Coordenadas inválidas");
        return;
      }
      onPositionChange([lat, lon]);
      toast.success("Localização alterada!");
    } catch {
      toast.error("Falha na busca pelo endereço");
    } finally {
      setSearching(false);
    }
  }

  return (
    <div className={`relative ${className ?? ""}`}>
      <NearbyMapInner
        me={me}
        radius={radius}
        collectors={collectors}
        onPositionChange={onPositionChange}
        picking={picking}
        setPicking={setPicking}
      />

      {/* Floating control buttons */}
      <div className="pointer-events-none absolute right-3 top-3 z-[400] flex flex-col gap-2">
        <button
          type="button"
          onClick={() => setPicking((v) => !v)}
          className={`pointer-events-auto rounded-full border border-borda bg-card px-3 py-1.5 text-[11px] font-semibold text-texto shadow-elev backdrop-blur transition hover:bg-card-2 ${
            picking ? "border-verde bg-verde/15 text-verde" : ""
          }`}
        >
          {picking ? "Clique no mapa…" : "Marcar no mapa"}
        </button>
        <button
          type="button"
          onClick={useGeolocation}
          className="pointer-events-auto rounded-full border border-borda bg-card px-3 py-1.5 text-[11px] font-semibold text-texto shadow-elev backdrop-blur transition hover:bg-card-2"
        >
          Usar GPS
        </button>
      </div>

      {picking && (
        <div className="pointer-events-none absolute left-3 top-3 z-[400] rounded-full border border-borda bg-card px-3 py-1.5 text-[11px] font-semibold text-texto-2 shadow-elev backdrop-blur">
          Dê um clique no mapa para definir sua posição
        </div>
      )}

      {/* Address Search Form */}
      <form
        onSubmit={searchAddress}
        className="absolute inset-x-3 bottom-3 z-[400] flex items-center gap-2 rounded-full border border-borda bg-card/90 p-1 pl-3 shadow-elev backdrop-blur"
      >
        <input
          type="text"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          maxLength={200}
          placeholder="Buscar cidade, bairro ou rua..."
          className="flex-1 bg-transparent text-[12px] text-texto placeholder:text-muted focus:outline-none"
        />
        <button
          type="submit"
          disabled={searching}
          className="rounded-full bg-verde px-3 py-1.5 text-[11px] font-semibold text-black transition hover:opacity-90 disabled:opacity-60"
        >
          {searching ? "Buscando…" : "Buscar"}
        </button>
      </form>
    </div>
  );
}
