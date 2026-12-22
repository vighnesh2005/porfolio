"use client";
import React, { useEffect, useRef, useState } from "react";
import { research } from "@/utils/skills";
import { startVessel } from "@/utils/vessel";

const COLORS = { pass: "#ffd23f", b1: "#5ed3f5", g2: "#a5e878" };
// Darker versions for text on the whiteboard.
const MARKER = { pass: "#a86400", b1: "#0f6fb8", g2: "#2b7d32" };

const Vessel = ({ route, close }) => {
  const ref = useRef(null);
  const routeRef = useRef(route);

  useEffect(() => {
    routeRef.current = route;
  }, [route]);
  useEffect(() => startVessel(ref.current, () => routeRef.current), []);

  return (
    <div className="vessel" role="img" aria-label="Cutaway of a brain blood vessel, with blood above the wall and neurons below">
      <canvas ref={ref} className={close ? `fill close at-${route}` : "fill"} />
      <p className="vessel-blood">Blood</p>
      <p className="vessel-brain">Brain</p>
    </div>
  );
};

const Flask = ({ color }) => (
  <svg viewBox="0 0 90 112" aria-hidden="true">
    <ellipse cx="45" cy="106" rx="40" ry="6" fill="#1b1433" opacity=".22" />
    <path d="M34 8 H56 V42 L82 92 a9 9 0 0 1 -8 13 H16 a9 9 0 0 1 -8 -13 L34 42 Z" fill="#fff" />
    <path className="liquid" d="M23 63 Q34 57 45 63 T67 63 L82 92 a9 9 0 0 1 -8 13 H16 a9 9 0 0 1 -8 -13 Z" fill={color} />
    {[[32, 0], [46, 0.5], [58, 0.9]].map(([x, d]) => (
      <circle key={x} className="bubble" cx={x} cy="94" r="4" fill="#fff" style={{ animationDelay: `${-d}s` }} />
    ))}
    <path d="M34 8 V42 L8 92 a9 9 0 0 0 8 13 H74 a9 9 0 0 0 8 -13 L56 42 V8 M28 7 H62" fill="none" stroke="#1b1433" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M24 84 L36 60" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".8" />
  </svg>
);

const Research = () => {
  const [route, setRoute] = useState("pass");
  const [close, setClose] = useState(false);
  const [spins, setSpins] = useState(0);
  const picked = research.routes.find((r) => r.id === route);

  return (
    <section id="research" className="lab">
      <div className="wrap lab-head">
        <h2>
          Which drugs <em>reach the brain,</em> and what stops the rest?
        </h2>
        <p className="lede">My research project: Kinetic-GNN, an AI model that reads a molecule and predicts whether it gets in, and why.</p>
      </div>

      <div className="lab-main">
        <div className="lab-view">
          <Vessel route={route} close={close} />
          <p aria-live="polite" style={{ "--c": COLORS[route] }}>
            {picked.text}
          </p>
        </div>
        {/* ROC-AUC is the chance of ranking a random positive above a random negative. */}
        <div className="whiteboard">
          <p className="score" style={{ color: MARKER[route] }}>
            <strong>{Math.round(picked.auc * 100)}</strong> out of 100
          </p>
          <p>times it ranks {picked.pair}. Guessing gets 50.</p>
          <div className="fraction" role="img" aria-label="Kp,uu equals passive permeability divided by the sum of passive permeability, bulk flow, ABCB1 efflux and ABCG2 efflux">
            <span>
              K<sub>p,uu</sub> =
            </span>
            <span className="frac">
              <span style={{ color: MARKER.pass }}>passive</span>
              <span>
                <b style={{ color: MARKER.pass }}>passive</b> + bulk
                <br />+ <b style={{ color: MARKER.b1 }}>ABCB1</b> + <b style={{ color: MARKER.g2 }}>ABCG2</b>
              </span>
            </span>
          </div>
        </div>
      </div>

      <div className="bench">
        <button type="button" className="bench-scope" aria-label="Microscope: look closer" aria-pressed={close} onClick={() => setClose(!close)}>
          <svg viewBox="0 0 170 210" aria-hidden="true" stroke="#1b1433" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
            <path d="M22 186 H150 V202 H22 Z" fill="#1d4ff0" />
            <path d="M96 186 C150 168 158 96 104 74 L96 92 C128 108 122 150 78 164 V186 Z" fill="#2f62e8" />
            <path d="M34 146 H108 V158 H34 Z" fill="#fff" />
            <path d="M46 140 H88" stroke="#ff6b57" strokeWidth="6" />
            <g className="tube" transform="rotate(-24 78 80)">
              <path d="M62 34 H94 V104 H62 Z" fill="#fff" />
              <path d="M66 12 H90 V34 H66 Z" fill="#ffd23f" />
              <path d="M68 104 H88 V124 H68 Z" fill="#ffd23f" />
              <path d="M62 78 H94" />
            </g>
            <circle cx="122" cy="122" r="11" fill="#ff6b57" />
          </svg>
          <span>{close ? "Zoom out" : "Look closer"}</span>
        </button>
        <div role="group" aria-label="Choose a route across the barrier" className="flasks">
          {research.routes.map((r) => (
            <button key={r.id} type="button" aria-pressed={r.id === route} style={{ "--c": COLORS[r.id] }} onClick={() => setRoute(r.id)}>
              <Flask color={COLORS[r.id]} />
              <span>{r.label}</span>
            </button>
          ))}
        </div>
        <button type="button" className="bench-model" aria-label="Spin the molecule model" onClick={() => setSpins(spins + 1)}>
          <svg viewBox="0 0 170 190" aria-hidden="true" stroke="#1b1433" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
            <path d="M85 100 V176 M54 180 H116" strokeWidth="8" />
            <g style={{ transform: `rotate(${spins * 180}deg)` }}>
              <path d="M85 38 L125 61 V107 L85 130 L45 107 V61 Z M125 61 L152 44 M45 107 L18 124" fill="none" strokeWidth="13" />
              <path d="M85 38 L125 61 V107 L85 130 L45 107 V61 Z M125 61 L152 44 M45 107 L18 124" fill="none" stroke="#fff" strokeWidth="5" />
              {[[85, 38, "#ff6b57"], [125, 61, "#1d4ff0"], [125, 107, "#1d4ff0"], [85, 130, "#ff6b57"], [45, 107, "#1d4ff0"], [45, 61, "#1d4ff0"], [152, 44, "#ffd23f"], [18, 124, "#ffd23f"]].map(([x, y, c]) => (
                <circle key={`${x}-${y}`} cx={x} cy={y} r="13" fill={c} />
              ))}
            </g>
          </svg>
          <span>Spin it</span>
        </button>
      </div>

    </section>
  );
};

export default Research;
