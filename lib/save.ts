"use client";

import { useCallback, useEffect, useState } from "react";
import { START_CAR, START_COINS } from "./cars";

// Lo que se guarda en el navegador (localStorage)
export interface Save {
  coins: number;
  owned: number[]; // ids de los autos que ya compraste
  wins: number;
  losses: number;
}

const KEY = "garage_legends_v2";

const newGame = (): Save => ({ coins: START_COINS, owned: [START_CAR], wins: 0, losses: 0 });

export function useSave() {
  const [save, setSave] = useState<Save | null>(null);

  // Cargar la partida al abrir la página
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        setSave(JSON.parse(raw) as Save);
        return;
      }
    } catch {}
    setSave(newGame());
  }, []);

  // Guardar cada vez que algo cambia
  useEffect(() => {
    if (!save) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(save));
    } catch {}
  }, [save]);

  const update = useCallback((fn: (s: Save) => Save) => {
    setSave((s) => (s ? fn(s) : s));
  }, []);

  const reset = useCallback(() => setSave(newGame()), []);

  return { save, update, reset };
}
