"use client";

import { useState } from "react";
import { PACK_PRICE, PACK_SIZE, RARITY, RARITY_ORDER, randomCar, type Car } from "@/lib/cars";
import type { Save } from "@/lib/save";
import CarCard from "./CarCard";

interface Props {
  save: Save;
  update: (fn: (s: Save) => Save) => void;
}

export default function Shop({ save, update }: Props) {
  const [pack, setPack] = useState<{ car: Car; isNew: boolean }[]>([]);
  const canBuy = save.coins >= PACK_PRICE;

  const openPack = () => {
    if (!canBuy) return;
    const drawn: Car[] = Array.from({ length: PACK_SIZE }, () => randomCar());
    setPack(drawn.map((car) => ({ car, isNew: !save.owned[car.id] })));
    update((s) => {
      const owned = { ...s.owned };
      drawn.forEach((c) => (owned[c.id] = (owned[c.id] ?? 0) + 1));
      return { ...s, coins: s.coins - PACK_PRICE, owned };
    });
  };

  return (
    <section>
      <div className="shop-box">
        <div>
          <h2>Sobre misterioso</h2>
          <p className="muted">Trae {PACK_SIZE} autos al azar. ¡Puede salir uno legendario!</p>
          <div className="odds">
            {RARITY_ORDER.map((r) => (
              <span key={r} style={{ color: RARITY[r].color }}>
                {RARITY[r].label} {RARITY[r].weight}%
              </span>
            ))}
          </div>
        </div>
        <button className="btn btn-primary" disabled={!canBuy} onClick={openPack}>
          Abrir sobre · 🪙 {PACK_PRICE}
        </button>
      </div>
      {!canBuy && <p className="warn">No te alcanzan las monedas. Gana duelos o vende autos repetidos.</p>}

      {pack.length > 0 && (
        <>
          <h3 className="sub">Te salió esto:</h3>
          <div className="grid pack">
            {pack.map(({ car, isNew }, i) => (
              <div key={i} className="flip" style={{ animationDelay: `${i * 0.18}s` }}>
                <CarCard car={car} isNew={isNew} />
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
