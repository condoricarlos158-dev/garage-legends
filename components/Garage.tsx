"use client";

import { CARS } from "@/lib/cars";
import type { Save } from "@/lib/save";
import CarCard from "./CarCard";

interface Props {
  save: Save;
  update: (fn: (s: Save) => Save) => void;
}

export default function Garage({ save, update }: Props) {
  const have = save.owned.length;

  // Comprar un auto con las monedas ganadas en las carreras
  const buy = (id: number, price: number) =>
    update((s) => {
      if (s.owned.includes(id) || s.coins < price) return s;
      return { ...s, coins: s.coins - price, owned: [...s.owned, id] };
    });

  return (
    <section>
      <h2>Garaje y concesionaria</h2>
      <p className="muted">Gana carreras para conseguir monedas y compra autos más rápidos.</p>
      <div className="progress-wrap">
        <div className="progress-text">
          <b>Colección: {have} / {CARS.length}</b>
          {have === CARS.length && <span> 🏆 ¡Completa!</span>}
        </div>
        <div className="progress"><i style={{ width: `${(have / CARS.length) * 100}%` }} /></div>
      </div>

      <div className="grid">
        {CARS.map((car) => {
          const owned = save.owned.includes(car.id);
          return (
            <div key={car.id} className={`slot ${owned ? "" : "slot-locked"}`}>
              <CarCard car={car} />
              {owned ? (
                <div className="owned">✅ Es tuyo</div>
              ) : (
                <button className="btn btn-buy" disabled={save.coins < car.price} onClick={() => buy(car.id, car.price)}>
                  Comprar · 🪙 {car.price}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
