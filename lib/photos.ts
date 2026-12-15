"use client";

import { useEffect, useState } from "react";
import type { Car } from "./cars";

// Las fotos NO están en el proyecto. Cada auto le pide su foto a Wikipedia
// (por internet) y la guarda en el navegador para no pedirla otra vez.
const memory = new Map<number, string | null>();
const pending = new Map<number, Promise<string | null>>();

interface WikiSummary {
  thumbnail?: { source: string };
}

async function fetchPhoto(car: Car): Promise<string | null> {
  try {
    const saved = localStorage.getItem(`gl_photo_${car.id}`);
    if (saved) return saved;
  } catch {}

  for (const title of car.wiki) {
    try {
      const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, "_"))}`;
      const res = await fetch(url);
      if (!res.ok) continue;
      const data = (await res.json()) as WikiSummary;
      const src = data.thumbnail?.source;
      if (!src) continue;
      const big = src.replace(/\/\d+px-/, "/500px-"); // versión de 500 px de ancho
      try {
        localStorage.setItem(`gl_photo_${car.id}`, big);
      } catch {}
      return big;
    } catch {}
  }
  return null;
}

export function loadPhoto(car: Car): Promise<string | null> {
  if (memory.has(car.id)) return Promise.resolve(memory.get(car.id) ?? null);
  let p = pending.get(car.id);
  if (!p) {
    p = fetchPhoto(car).then((r) => {
      memory.set(car.id, r);
      return r;
    });
    pending.set(car.id, p);
  }
  return p;
}

// undefined = cargando, null = no hay foto, string = URL de la foto
export function useCarPhoto(car: Car): string | null | undefined {
  const [url, setUrl] = useState<string | null | undefined>(memory.has(car.id) ? memory.get(car.id) : undefined);
  useEffect(() => {
    let alive = true;
    loadPhoto(car).then((r) => alive && setUrl(r));
    return () => {
      alive = false;
    };
  }, [car]);
  return url;
}
