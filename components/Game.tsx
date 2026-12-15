"use client";

import { useState } from "react";
import { CARS } from "@/lib/cars";
import { useSave } from "@/lib/save";
import Garage from "./Garage";
import Race from "./Race";

type Tab = "race" | "garage";

const TABS: { key: Tab; label: string }[] = [
  { key: "race", label: "🏁 Carrera" },
  { key: "garage", label: "🚗 Garaje" },
];

export default function Game() {
  const { save, update, reset } = useSave();
  const [tab, setTab] = useState<Tab>("race");

  if (!save) return <p className="center muted">Cargando tu garaje...</p>;

  return (
    <>
      <header className="top">
        <div className="logo">GARAGE<span>LEGENDS</span></div>
        <div className="hud">
          <span>🪙 <b>{save.coins}</b></span>
          <span>🚗 <b>{save.owned.length}/{CARS.length}</b></span>
          <span>🏆 <b>{save.wins}</b> ganadas</span>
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
        {tab === "race" && <Race save={save} update={update} />}
        {tab === "garage" && <Garage save={save} update={update} />}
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
        <span>Garage Legends · Next.js + TypeScript · Fotos: Wikipedia / Wikimedia Commons</span>
      </footer>
    </>
  );
}
