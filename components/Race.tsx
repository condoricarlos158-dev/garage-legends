"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CARS, DIFFICULTY, LOSE_REWARD, rivalFor, type Car, type Difficulty } from "@/lib/cars";
import type { Save } from "@/lib/save";
import CarCard from "./CarCard";
import CarPhoto from "./CarPhoto";

interface Props {
  save: Save;
  update: (fn: (s: Save) => Save) => void;
}

type Phase = "setup" | "countdown" | "racing" | "result";

const TRACK = 400; // metros de la carrera

// Estado de la simulación (vive en un ref: cambia 60 veces por segundo sin redibujar React)
interface Sim {
  last: number;
  t: number;
  scroll: number;
  go: boolean;
  falseStart: boolean;
  done: boolean;
  me: { pos: number; v: number; stall: number; taps: number; nitro: number; nitroUsed: boolean; time: number };
  cpu: { pos: number; v: number; delay: number; noise: number; noiseT: number; time: number };
}

const newSim = (): Sim => ({
  last: 0, t: 0, scroll: 0, go: false, falseStart: false, done: false,
  me: { pos: 0, v: 0, stall: 0, taps: 0, nitro: 0, nitroUsed: false, time: 0 },
  cpu: { pos: 0, v: 0, delay: 0.25, noise: 1, noiseT: 0, time: 0 },
});

// Velocidad máxima de un auto (m/s)
const topSpeed = (c: Car) => 30 + c.velocidad * 0.7;

export default function Race({ save, update }: Props) {
  const myCars = CARS.filter((c) => save.owned.includes(c.id));
  const [phase, setPhase] = useState<Phase>("setup");
  const [carId, setCarId] = useState<number>(myCars[0]?.id ?? 0);
  const [diff, setDiff] = useState<Difficulty>("facil");
  const [rival, setRival] = useState<Car>(CARS[0]);
  const [light, setLight] = useState("");
  const [result, setResult] = useState<{ won: boolean; time: number; reward: number } | null>(null);
  const [warn, setWarn] = useState(false);

  const phaseRef = useRef<Phase>("setup");
  const sim = useRef<Sim>(newSim());
  const meEl = useRef<HTMLDivElement>(null);
  const cpuEl = useRef<HTMLDivElement>(null);
  const roadMe = useRef<HTMLDivElement>(null);
  const roadCpu = useRef<HTMLDivElement>(null);
  const speedEl = useRef<HTMLSpanElement>(null);
  const timeEl = useRef<HTMLSpanElement>(null);
  const timers = useRef<number[]>([]);
  const raf = useRef<number>(0);

  const myCar = CARS[carId];
  const setPhaseBoth = (p: Phase) => {
    phaseRef.current = p;
    setPhase(p);
  };

  /* ---------- Controles ---------- */
  const tap = useCallback(() => {
    const s = sim.current;
    if (phaseRef.current === "countdown") {
      s.falseStart = true; // ¡salida en falso!
      setWarn(true);
    } else if (phaseRef.current === "racing") {
      s.me.taps += 1;
    }
  }, []);

  const nitro = useCallback(() => {
    const s = sim.current;
    if (phaseRef.current !== "racing" || s.me.nitroUsed) return;
    s.me.nitroUsed = true;
    s.me.nitro = 1.8;
    s.me.v += 6;
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.code === "Space") {
        e.preventDefault();
        tap();
      } else if (e.code === "KeyN") {
        nitro();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tap, nitro]);

  // Limpiar timers al salir
  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
      cancelAnimationFrame(raf.current);
    },
    []
  );

  /* ---------- Empezar ---------- */
  const start = () => {
    const rv = rivalFor(diff);
    setRival(rv);
    sim.current = newSim();
    sim.current.cpu.delay = 0.1 + (1 - rv.manejo / 100) * 0.4;
    setWarn(false);
    setResult(null);
    setPhaseBoth("countdown");
    setLight("3");
    timers.current.forEach(clearTimeout);
    timers.current = [
      window.setTimeout(() => setLight("2"), 900),
      window.setTimeout(() => setLight("1"), 1800),
      window.setTimeout(() => {
        const s = sim.current;
        s.go = true;
        if (s.falseStart) s.me.stall = 0.3 + 0.7 * (1 - myCar.manejo / 100); // te atascas
        setLight("¡YA!");
        setPhaseBoth("racing");
      }, 2700),
      window.setTimeout(() => setLight(""), 3500),
    ];
  };

  /* ---------- Bucle de la carrera ---------- */
  useEffect(() => {
    if (phase !== "racing") return;
    const s = sim.current;
    s.last = performance.now();
    const rv = rival;
    const cpuTop = topSpeed(rv) * DIFFICULTY[diff].factor;

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - s.last) / 1000);
      s.last = now;
      s.t += dt;

      // ----- Tu auto -----
      const m = s.me;
      m.stall = Math.max(0, m.stall - dt);
      const boosting = m.nitro > 0;
      if (boosting) m.nitro -= dt;
      m.v -= m.v * (0.55 - myCar.manejo / 300) * dt; // el roce te frena
      if (m.stall <= 0) m.v += m.taps * (3.2 + myCar.potencia / 25); // cada toque da impulso
      m.taps = 0;
      m.v = Math.min(m.v, topSpeed(myCar) * (boosting ? 1.3 : 1));
      m.pos += m.v * dt;

      // ----- Rival (lo maneja la computadora) -----
      const c = s.cpu;
      c.delay -= dt;
      if (c.delay <= 0) {
        c.noiseT -= dt;
        if (c.noiseT <= 0) {
          c.noise = 0.88 + Math.random() * 0.17;
          c.noiseT = 0.4 + Math.random() * 0.4;
        }
        c.v += (cpuTop * c.noise - c.v) * Math.min(1, (0.6 + rv.potencia / 60) * dt);
        c.pos += c.v * dt;
      }

      // ----- Dibujar -----
      const place = (el: HTMLDivElement | null, pos: number) => {
        if (el) el.style.left = `calc(6px + ${Math.min(pos / TRACK, 1)} * (96% - 12px - var(--cw)))`;
      };
      place(meEl.current, m.pos);
      place(cpuEl.current, c.pos);
      s.scroll += m.v * dt * 10;
      if (roadMe.current) roadMe.current.style.backgroundPositionX = `${-s.scroll}px`;
      if (roadCpu.current) roadCpu.current.style.backgroundPositionX = `${-s.scroll * (c.v / Math.max(m.v, 1))}px`;
      if (speedEl.current) speedEl.current.textContent = String(Math.round(m.v * 3.6));
      if (timeEl.current) timeEl.current.textContent = s.t.toFixed(2);

      // ----- ¿Alguien llegó a la meta? -----
      if (!m.time && m.pos >= TRACK) m.time = s.t;
      if (!c.time && c.pos >= TRACK) c.time = s.t;
      if (!s.done && (m.time || c.time)) {
        s.done = true;
        const won = !!m.time && (!c.time || m.time <= c.time);
        const reward = won ? DIFFICULTY[diff].reward : LOSE_REWARD;
        update((sv) => ({
          ...sv,
          coins: sv.coins + reward,
          wins: sv.wins + (won ? 1 : 0),
          losses: sv.losses + (won ? 0 : 1),
        }));
        setResult({ won, time: won ? m.time : c.time, reward });
        setPhaseBoth("result");
        return;
      }
      raf.current = requestAnimationFrame(loop);
    };

    raf.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  /* ---------- 1) Preparación ---------- */
  if (phase === "setup") {
    return (
      <section>
        <h2>Carrera de arrancones</h2>
        <p className="muted">
          Recorre {TRACK} metros antes que tu rival. Cuando salga <b>¡YA!</b>, toca <b>ESPACIO</b> (o el botón) lo más
          rápido que puedas. Tienes 1 <b>NITRO</b> (tecla N). ¡Si tocas antes del ¡YA!, tu auto se atasca!
        </p>

        <h3 className="sub">1. Elige tu auto</h3>
        <div className="grid">
          {myCars.map((car) => (
            <CarCard key={car.id} car={car} small selected={car.id === carId} onClick={() => setCarId(car.id)} />
          ))}
        </div>

        <h3 className="sub">2. Elige la dificultad</h3>
        <div className="diffs">
          {(Object.keys(DIFFICULTY) as Difficulty[]).map((d) => (
            <button key={d} className={`diff ${diff === d ? "on" : ""}`} onClick={() => setDiff(d)}>
              <b>{DIFFICULTY[d].label}</b>
              <span>Premio 🪙 {DIFFICULTY[d].reward}</span>
            </button>
          ))}
        </div>

        <div className="center">
          <button className="btn btn-primary" onClick={start}>🏁 ¡A correr!</button>
        </div>
      </section>
    );
  }

  /* ---------- 3) Resultado ---------- */
  if (phase === "result" && result) {
    return (
      <section className="center">
        <h2>{result.won ? "🏆 ¡Ganaste la carrera!" : "😵 El rival llegó primero"}</h2>
        <p className="big">{result.time.toFixed(2)} s</p>
        <p className="muted">
          {myCar.name} vs {rival.name} · Recibes 🪙 {result.reward}
        </p>
        <button className="btn btn-primary" onClick={() => setPhaseBoth("setup")}>Otra carrera</button>
      </section>
    );
  }

  /* ---------- 2) Pista ---------- */
  return (
    <section>
      <div className="bar">
        <b>{DIFFICULTY[diff].label}</b>
        <span>⏱ <span ref={timeEl}>0.00</span> s · 🚀 <span ref={speedEl}>0</span> km/h</span>
      </div>

      <div className="track">
        {[
          { el: cpuEl, road: roadCpu, car: rival, tag: "Rival" },
          { el: meEl, road: roadMe, car: myCar, tag: "Tú" },
        ].map((l) => (
          <div key={l.tag} className="lane">
            <div ref={l.road} className="road" />
            <div className="finish" />
            <div ref={l.el} className="racer">
              <span className="racer-tag">{l.tag}: {l.car.name}</span>
              <CarPhoto car={l.car} />
            </div>
          </div>
        ))}
        {light && <div className={`light ${light === "¡YA!" ? "light-go" : ""}`}>{light}</div>}
      </div>

      {warn && <p className="warn center">⚠️ ¡Salida en falso! Te atascarás un momento.</p>}

      <div className="pad">
        <button className="pad-btn pad-tap" onPointerDown={tap}>
          ACELERAR
          <small>toca rápido (o tecla ESPACIO)</small>
        </button>
        <button className="pad-btn pad-nitro" onPointerDown={nitro}>
          NITRO
          <small>1 vez (tecla N)</small>
        </button>
      </div>
    </section>
  );
}
