"use client";

import { CARS, RARITY } from "@/lib/cars";
import type { Save } from "@/lib/save";
import CarCard from "./CarCard";

interface Props {
  save: Save;
  update: (fn: (s: Save) => Save) => void;
}

export default function Garage({ save, update }: Props) {
  const have = CARS.filter((c) => save.owned[c.id]).length;

  // Vender un auto repetido (siempre queda al menos 1)
  const sell = (id: number, value: number) =>
    update((s) => {
      if ((s.owned[id] ?? 0) < 2) return s;
      return { ...s, coins: s.coins + value, owned: { ...s.owned, [id]: s.owned[id] - 1 } };
    });

  return (
    <section>
      <div className="progress-wrap">
        <div className="progress-text">
          <b>Colección: {have} / {CARS.length}</b>
          {have === CARS.length && <span> 🏆 ¡Completa!</span>}
        </div>
        <div className="progress"><i style={{ width: `${(have / CARS.length) * 100}%` }} /></div>
      </div>

      <div className="grid">
        {CARS.map((car) => {
          const n = save.owned[car.id] ?? 0;
          if (!n) {
            return (
              <div key={car.id} className="card card-locked">
                <div className="lock">?</div>
                <h3>Auto bloqueado</h3>
                <small className="muted">{RARITY[car.rarity].label}</small>
              </div>
            );
          }
          return (
            <div key={car.id} className="slot">
              <CarCard car={car} count={n} />
              {n > 1 && (
                <button className="btn btn-sell" onClick={() => sell(car.id, RARITY[car.rarity].sell)}>
                  Vender repetido · 🪙 {RARITY[car.rarity].sell}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
