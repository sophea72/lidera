"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/types/database";
import { Loader } from "@googlemaps/js-api-loader";

export default function MapClient() {
  const mapRef = useRef<HTMLDivElement>(null);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);

  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const useGoogleMaps = !!apiKey;

  useEffect(() => {
    const supabase = createClient();
    const fetchProfiles = async () => {
      const { data, error: e } = await supabase
        .from("profiles")
        .select("id, nome, lat, lng, bairro, zona")
        .not("lat", "is", null)
        .not("lng", "is", null);
      if (e) {
        setError(e.message);
        setLoading(false);
        return;
      }
      setProfiles((data as Profile[]) || []);
      setLoading(false);
    };
    fetchProfiles();

    const channel = supabase
      .channel("profiles-map")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "profiles" },
        () => {
          fetchProfiles();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current || !useGoogleMaps || profiles.length === 0) return;

    const loader = new Loader({
      apiKey,
      version: "weekly",
    });

    loader.load().then(() => {
      const map = new google.maps.Map(mapRef.current!, {
        center: { lat: -3.1190, lng: -60.0217 },
        zoom: 11,
      });
      mapInstanceRef.current = map;

      markersRef.current.forEach((m) => m.setMap(null));
      markersRef.current = [];

      for (const p of profiles) {
        const lat = Number(p.lat);
        const lng = Number(p.lng);
        if (Number.isNaN(lat) || Number.isNaN(lng)) continue;
        const marker = new google.maps.Marker({
          map,
          position: { lat, lng },
          title: [p.nome, p.bairro, p.zona].filter(Boolean).join(" · "),
        });
        markersRef.current.push(marker);
      }
    });
  }, [useGoogleMaps, profiles, apiKey]);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center bg-stone-100">
        <p className="text-stone-600">Carregando mapa…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-full items-center justify-center bg-red-50 text-red-700">
        {error}
      </div>
    );
  }

  if (!useGoogleMaps) {
    return (
      <div className="flex h-full items-center justify-center bg-amber-50 text-amber-800">
        Configure NEXT_PUBLIC_GOOGLE_MAPS_API_KEY para exibir o mapa. Enquanto isso, {profiles.length} usuário(s) com coordenadas.
      </div>
    );
  }

  return (
    <>
      <div ref={mapRef} className="h-full w-full" />
      <p className="absolute bottom-4 left-4 rounded bg-white/90 px-2 py-1 text-sm text-stone-600 shadow">
        {profiles.length} pin(s) na rede
      </p>
    </>
  );
}
