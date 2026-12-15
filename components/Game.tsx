"use client";

import { useState } from "react";
import { CARS } from "@/lib/cars";
import { useSave } from "@/lib/save";
import Duel from "./Duel";
import Garage from "./Garage";
import Shop from "./Shop";

type Tab = "garage" | "shop" | "duel";

const TABS: { key: Tab; label: string }[] = [
  { key: "garage", label: "🚗 Garaje" },
  { key: "shop", label: "🎁 Tienda" },
  { key: "duel", label: "⚔️ Duelo" },
];

export default function Game() {
  const { save, update, reset } = useSave();
  const [tab, setTab] = useState<Tab>("garage");

  if (!save) return <p className="center muted">Cargando tu garaje...</p>;

  const have = CARS.filter((c) => save.owned[c.id]).length;

  return (
    <>
      <header className="top">
        <div className="logo">GARAGE<span>LEGENDS</span></div>
        <div className="hud">
          <span>🪙 <b>{save.coins}</b></span>
          <span>🚗 <b>{have}/{CARS.length}</b></span>
          <span>🏆 <b>{save.wins}</b> ganados</span>
        </div>
      </header>

      <nav className="tabs">
        {TABS.map((t) => (
          <button key={t.key} className={tab === t.key ? "on" : ""} onClick={() => setTab(t.key)}>
            {t.label}
          </button>
        ))}
      </nav>

      <main className="wrap">
        {tab === "garage" && <Garage save={save} update={update} />}
        {tab === "shop" && <Shop save={save} update={update} />}
        {tab === "duel" && <Duel save={save} update={update} />}
      </main>

      <footer className="foot">
        <button
          className="link"
          onClick={() => {
            if (confirm("¿Borrar tu progreso y empezar de nuevo?")) reset();
          }}
        >
          Reiniciar partida
        </button>
        <span>Garage Legends · juego hecho con Next.js y TypeScript</span>
      </footer>
    </>
  );
}
