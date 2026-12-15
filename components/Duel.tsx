"use client";

import { useState } from "react";
import {
  CARS,
  LOSE_REWARD,
  RARITY_ORDER,
  STATS,
  WIN_REWARD,
  randomCar,
  type Car,
  type Rarity,
  type Stat,
} from "@/lib/cars";
import type { Save } from "@/lib/save";
import CarCard from "./CarCard";

interface Props {
  save: Save;
  update: (fn: (s: Save) => Save) => void;
}

type Phase = "pick" | "play" | "done";

// Arma el equipo rival: autos parecidos en nivel al tuyo
function makeRivalDeck(mine: Car[]): Car[] {
  const avg = mine.reduce((s, c) => s + RARITY_ORDER.indexOf(c.rarity), 0) / mine.length;
  const weights = {} as Record<Rarity, number>;
  RARITY_ORDER.forEach((r, i) => {
    weights[r] = 1 / (1 + Math.abs(i - avg) * 1.6);
  });
  return Array.from({ length: 3 }, () => randomCar(weights));
}

export default function Duel({ save, update }: Props) {
  const [phase, setPhase] = useState<Phase>("pick");
  const [picked, setPicked] = useState<number[]>([]);
  const [rival, setRival] = useState<Car[]>([]);
  const [round, setRound] = useState(0);
  const [chosen, setChosen] = useState<Stat | null>(null);
  const [score, setScore] = useState({ me: 0, cpu: 0 });

  const myCars = CARS.filter((c) => save.owned[c.id]);
  const deck = picked.map((id) => CARS[id]);

  const toggle = (id: number) =>
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length < 3 ? [...p, id] : p));

  const start = () => {
    setRival(makeRivalDeck(deck));
    setRound(0);
    setChosen(null);
    setScore({ me: 0, cpu: 0 });
    setPhase("play");
  };

  const choose = (s: Stat) => {
    if (chosen) return;
    setChosen(s);
    const mine = deck[round][s];
    const theirs = rival[round][s];
    setScore((sc) => ({ me: sc.me + (mine > theirs ? 1 : 0), cpu: sc.cpu + (theirs > mine ? 1 : 0) }));
  };

  const next = () => {
    if (round < 2) {
      setRound(round + 1);
      setChosen(null);
      return;
    }
    const won = score.me > score.cpu;
    update((s) => ({
      ...s,
      coins: s.coins + (won ? WIN_REWARD : LOSE_REWARD),
      wins: s.wins + (won ? 1 : 0),
      losses: s.losses + (won ? 0 : 1),
    }));
    setPhase("done");
  };

  const again = () => {
    setPhase("pick");
    setPicked([]);
  };

  /* ---------- 1) Elegir 3 autos ---------- */
  if (phase === "pick") {
    return (
      <section>
        <h2>Duelo de autos</h2>
        <p className="muted">
          Elige 3 autos de tu garaje. En cada ronda eliges una estadística y gana el auto con el número más alto.
          Si ganas 2 de 3, te llevas 🪙 {WIN_REWARD}.
        </p>
        {myCars.length < 3 ? (
          <p className="warn">Necesitas al menos 3 autos distintos. Compra sobres en la tienda.</p>
        ) : (
          <>
            <div className="grid">
              {myCars.map((car) => (
                <CarCard key={car.id} car={car} small selected={picked.includes(car.id)} onClick={() => toggle(car.id)} />
              ))}
            </div>
            <div className="bar">
              <span>Elegidos: {picked.length} / 3</span>
              <button className="btn btn-primary" disabled={picked.length !== 3} onClick={start}>
                ¡Empezar duelo!
              </button>
            </div>
          </>
        )}
      </section>
    );
  }

  /* ---------- 3) Resultado final ---------- */
  if (phase === "done") {
    const won = score.me > score.cpu;
    return (
      <section className="center">
        <h2>{won ? "🏆 ¡Ganaste el duelo!" : "😵 Perdiste el duelo"}</h2>
        <p className="big">{score.me} – {score.cpu}</p>
        <p className="muted">Recibes 🪙 {won ? WIN_REWARD : LOSE_REWARD}</p>
        <button className="btn btn-primary" onClick={again}>Jugar otra vez</button>
      </section>
    );
  }

  /* ---------- 2) Jugar las rondas ---------- */
  const mine = deck[round];
  const theirs = rival[round];
  const result = chosen ? (mine[chosen] > theirs[chosen] ? "win" : mine[chosen] < theirs[chosen] ? "lose" : "tie") : null;

  return (
    <section>
      <div className="bar">
        <b>Ronda {round + 1} de 3</b>
        <span>Tú {score.me} – {score.cpu} Rival</span>
      </div>
      <p className="muted">{chosen ? "Mira el resultado:" : "Toca una estadística de tu auto para competir."}</p>

      <div className="versus">
        <div>
          <h4>Tu auto</h4>
          <CarCard car={mine} onPickStat={choose} highlight={chosen} />
        </div>
        <div className="vs">VS</div>
        <div>
          <h4>Rival</h4>
          <CarCard car={theirs} hideStats={!chosen} highlight={chosen} />
        </div>
      </div>

      {chosen && (
        <div className="center">
          <p className={`result result-${result}`}>
            {result === "win" && "✅ ¡Ganaste esta ronda!"}
            {result === "lose" && "❌ Perdiste esta ronda"}
            {result === "tie" && "🤝 Empate"}
            {" "}({STATS.find((s) => s.key === chosen)?.label}: {mine[chosen]} vs {theirs[chosen]})
          </p>
          <button className="btn btn-primary" onClick={next}>
            {round < 2 ? "Siguiente ronda" : "Ver resultado"}
          </button>
        </div>
      )}
    </section>
  );
}
