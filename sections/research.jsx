"use client";
import React, { useEffect, useRef, useState } from "react";
import { research } from "@/utils/skills";
import { startBloodstream } from "@/utils/bloodstream";
import { startVessel } from "@/utils/vessel";

const COLORS = { pass: "#ffd23f", b1: "#5ed3f5", g2: "#a5e878" };

const Vessel = ({ route }) => {
  const ref = useRef(null);
  const routeRef = useRef(route);

  useEffect(() => {
    routeRef.current = route;
  }, [route]);
  useEffect(() => startVessel(ref.current, () => routeRef.current), []);

  return (
    <div className="vessel" role="img" aria-label={`Cutaway of a brain blood vessel. ${research.routes.find((r) => r.id === route).text}`}>
      <canvas ref={ref} className="fill" />
      <p className="vessel-blood">Blood</p>
      <p className="vessel-brain">Brain</p>
    </div>
  );
};

const Bloodstream = () => {
  const ref = useRef(null);

  useEffect(() => {
    // A fresh canvas per mount: a released WebGL context cannot be revived.
    const canvas = document.createElement("canvas");
    canvas.className = "fill";
    ref.current.append(canvas);
    const stop = startBloodstream(canvas);
    return () => {
      stop();
      canvas.remove();
    };
  }, []);

  return <div ref={ref} className="fill" aria-hidden="true" />;
};

// Shuffled 0 to 99, so the misses are scattered through the crowd.
const RANK = Array.from({ length: 100 }, (_, i) => (i * 37 + 11) % 100);

// ROC-AUC is the chance of ranking a random positive above a random negative: here, out of 100 pairs.
const Trial = () => {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  const [pick, setPick] = useState(0);
  const task = research.results[pick];
  const right = Math.round(task.auc * 100);

  useEffect(() => {
    const view = new IntersectionObserver(([entry]) => entry.isIntersecting && setSeen(true), { threshold: 0.35 });
    view.observe(ref.current);
    return () => view.disconnect();
  }, []);

  return (
    <div ref={ref} className="wrap trial" style={{ "--c": COLORS[task.id] }}>
      <div className="trial-copy">
        <h3>
          Can it <em>tell them apart?</em>
        </h3>
        <p aria-live="polite">
          Out of 100 pairs, it ranks {task.pair} <strong>{right} times</strong>. Guessing gets 50.
        </p>
        <div role="group" aria-label="Choose a prediction" className="trial-tasks">
          {research.results.map((r, i) => (
            <button key={r.name} type="button" aria-pressed={i === pick} style={{ "--c": COLORS[r.id] }} onClick={() => setPick(i)}>
              {r.name}
            </button>
          ))}
        </div>
        <p className="trial-note">
          ROC-AUC {task.auc.toFixed(3)} ± {task.sd.toFixed(3)} over five runs, on molecular scaffolds it had never seen.
        </p>
      </div>
      <div className="crowd" aria-hidden="true">
        {RANK.map((rank, i) => (
          <svg key={i} viewBox="-14 -14 28 28" className={seen && rank < right ? "lit" : undefined} style={{ "--d": `${((i % 10) + Math.floor(i / 10)) * 32}ms`, "--b": `${-(rank % 17) * 0.31}s` }}>
            <path d="M0 -9 L7.8 -4.5 V4.5 L0 9 L-7.8 4.5 V-4.5 Z M7.8 -4.5 L12 -7" />
            <circle cx="0" cy="-9" r="2.6" />
            <circle cx="7.8" cy="4.5" r="2.6" />
            <circle cx="-7.8" cy="4.5" r="2.6" />
          </svg>
        ))}
      </div>
    </div>
  );
};

const Research = () => {
  const [route, setRoute] = useState("pass");

  return (
    <section id="research" className="research">
      <div className="micro">
        <Bloodstream />
        <div className="wrap research-top">
          <p className="research-intro">Beyond building software, I do research. This is my project.</p>
          <h2>
            Which drugs <em>reach the brain,</em> and what <em className="hot">stops the rest?</em>
          </h2>
          <p className="lede">
            A living wall separates your blood from your brain. For my undergraduate research at IIITDM Kurnool I built
            Kinetic-GNN, an AI model that reads a molecule&rsquo;s structure, predicts whether it crosses, and shows
            which route is responsible.
          </p>
        </div>
      </div>

      <div className="wrap figure">
        <h3>
          Three things can happen <em>at the wall</em>
        </h3>
        <div role="group" aria-label="Choose a route across the barrier" className="routes">
          {research.routes.map((r) => (
            <button key={r.id} type="button" aria-pressed={r.id === route} style={{ "--c": COLORS[r.id] }} onClick={() => setRoute(r.id)}>
              <strong>{r.label}</strong>
              <span>{r.text}</span>
            </button>
          ))}
        </div>
      </div>
      <Vessel route={route} />

      <Trial />

      <div className="wrap research-grid">
        <div className="mechanism">
          <h3>One stream <em>per process</em></h3>
          <p>
            Most models blend every signal together. This one keeps passive crossing and each pump in separate streams,
            then joins them with the same mass balance pharmacologists use for unbound drug in the brain.
          </p>
          <p>
            Every prediction is an exact sum of contributions from individual atoms, so the explanation is the model
            itself and not a guess made afterwards.
          </p>
        </div>
        <div className="fraction" role="img" aria-label="Kp,uu equals passive permeability divided by the sum of passive permeability, bulk flow, ABCB1 efflux and ABCG2 efflux">
          <span>
            K<sub>p,uu</sub> =
          </span>
          <span className="frac">
            <span style={{ color: COLORS.pass }}>passive</span>
            <span>
              <b style={{ color: COLORS.pass }}>passive</b> + bulk + <b style={{ color: COLORS.b1 }}>ABCB1</b> +{" "}
              <b style={{ color: COLORS.g2 }}>ABCG2</b>
            </span>
          </span>
        </div>
      </div>
    </section>
  );
};

export default Research;
