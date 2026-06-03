'use client'

import { useEffect, useMemo } from "react";
import { MapContainer, TileLayer, Marker, Circle, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix Leaflet marker icon issue in Next.js
// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.3.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.3.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.3.1/images/marker-shadow.png",
});

interface NearbyMapInnerProps {
  me: [number, number];
  radius: number;
  collectors: any[];
  onPositionChange: (latlng: [number, number]) => void;
  picking: boolean;
  setPicking: (v: boolean) => void;
}

const meIcon = L.divIcon({
  className: "",
  iconSize: [22, 22],
  iconAnchor: [11, 11],
  html: `
    <div style="position:relative;width:22px;height:22px;">
      <div style="position:absolute;inset:-10px;border-radius:9999px;background:rgba(0,194,80,.25);animation:nearby-ping 1.6s ease-out infinite;"></div>
      <div style="position:absolute;inset:0;border-radius:9999px;background:#00C250;border:3px solid white;box-shadow:0 4px 10px rgba(0,0,0,.35);"></div>
    </div>
    <style>
      @keyframes nearby-ping {
        0% { transform: scale(.6); opacity: .8; }
        100% { transform: scale(1.8); opacity: 0; }
      }
    </style>
  `,
});

function pinIcon(score: number) {
  // Color code based on match score
  const color = score > 15 ? "#bf953f" : score > 5 ? "#00C250" : "#a1c4fd";
  return L.divIcon({
    className: "",
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    html: `
      <div style="
        width:28px;height:28px;border-radius:9999px;
        background:${color};
        display:flex;align-items:center;justify-content:center;
        box-shadow:0 4px 10px rgba(0,0,0,.35);
        border:2px solid white;
      ">
        <div style="width:8px;height:8px;border-radius:9999px;background:white"></div>
      </div>
    `,
  });
}

function FitToMarkers({ points, deps }: { points: [number, number][]; deps: any[] }) {
  const map = useMap();
  useEffect(() => {
    if (!points || points.length <= 1) return;
    const bounds = L.latLngBounds(points);
    map.fitBounds(bounds, { padding: [32, 32], maxZoom: 15 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return null;
}

function ClickHandler({
  enabled,
  onPick,
}: {
  enabled: boolean;
  onPick: (latlng: [number, number]) => void;
}) {
  useMapEvents({
    click(e) {
      if (!enabled) return;
      onPick([e.latlng.lat, e.latlng.lng]);
    },
  });
  return null;
}

export default function NearbyMapInner({
  me,
  radius,
  collectors,
  onPositionChange,
  picking,
  setPicking,
}: NearbyMapInnerProps) {
  
  const points = useMemo<[number, number][]>(() => {
    const list: [number, number][] = [me];
    collectors.forEach(c => {
      if (c.lat && c.lng) {
        list.push([c.lat, c.lng]);
      }
    });
    return list;
  }, [me, collectors]);

  return (
    <MapContainer
      center={me}
      zoom={14}
      scrollWheelZoom={false}
      zoomControl={false}
      attributionControl={false}
      style={{
        height: "100%",
        width: "100%",
        background: "#05020A",
      }}
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        subdomains={["a", "b", "c", "d"]}
      />
      
      <Circle
        center={me}
        radius={radius * 1000} // radius is in km, Circle expects meters
        pathOptions={{
          color: "#00C250",
          fillColor: "#00C250",
          fillOpacity: 0.05,
          weight: 1,
        }}
      />
      
      <Marker
        position={me}
        icon={meIcon}
        draggable
        eventHandlers={{
          dragend: (e) => {
            const { lat, lng } = (e.target as L.Marker).getLatLng();
            onPositionChange([lat, lng]);
          },
        }}
      />
      
      {collectors.map((c) => {
        if (!c.lat || !c.lng) return null;
        return (
          <Marker
            key={c.user_id}
            position={[c.lat, c.lng]}
            icon={pinIcon(c.score || 0)}
          />
        );
      })}
      
      <FitToMarkers points={points} deps={[collectors]} />
      
      <ClickHandler
        enabled={picking}
        onPick={(latlng) => {
          onPositionChange(latlng);
          setPicking(false);
        }}
      />
    </MapContainer>
  );
}
