"use client";

import { useCallback, useEffect, useState } from "react";
import { randomCar } from "./cars";

// Lo que se guarda en el navegador (localStorage)
export interface Save {
  coins: number;
  owned: Record<number, number>; // id del auto -> cuántos tienes
  wins: number;
  losses: number;
}

const KEY = "garage_legends_v1";

function newGame(): Save {
  const owned: Record<number, number> = {};
  // Regalo inicial: 3 autos comunes
  for (let i = 0; i < 3; i++) {
    const car = randomCar({ comun: 1, raro: 0, epico: 0, legendario: 0 });
    owned[car.id] = (owned[car.id] ?? 0) + 1;
  }
  return { coins: 300, owned, wins: 0, losses: 0 };
}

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
