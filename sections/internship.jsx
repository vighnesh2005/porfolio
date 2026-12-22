"use client";
import React, { useEffect, useRef, useState } from "react";
import { internship } from "@/utils/skills";
import { prefersReducedMotion } from "@/utils/canvas";
import OfficeRoom from "@/components/OfficeRoom";

const { tools } = internship;

// Made-up sample data: the real tools hold client records.
const ROWS = [
  ["UPI/FRESH MART/8831", "Groceries", "pattern"],
  ["NEFT SALARY JUN", "Income", "pattern"],
  ["POS KVR TRADERS", "Supplies", "remembered"],
  ["TRF 00917 S RAO", "Rent", "asked the LLM"],
];

const DEMOS = {
  sort: () => (
    <ul className="d-sort">
      {ROWS.map(([raw, kind, how], i) => (
        <li key={raw} style={{ "--i": i }} data-how={how}>
          <span>{raw}</span>
          <b>{kind}</b>
          <small>{how}</small>
        </li>
      ))}
    </ul>
  ),
  report: () => (
    <div className="d-report">
      <ol>
        {["Sales", "Costs", "Team", "Goals"].map((q, i) => (
          <li key={q} style={{ "--i": i }}>
            <i />
            {q}
          </li>
        ))}
      </ol>
      <div className="d-page">
        <b>Report.pdf</b>
        {[92, 76, 84, 58].map((w, i) => (
          <i key={w} style={{ width: `${w}%`, "--i": i }} />
        ))}
        <span>
          {[38, 62, 50, 88].map((h, i) => (
            <i key={h} style={{ height: `${h}%`, "--i": i }} />
          ))}
        </span>
      </div>
    </div>
  ),
  tax: () => (
    <svg className="d-tax" viewBox="0 0 320 200">
      <path d="M12 176 H308" stroke="#8aa9e8" strokeWidth="2" />
      <path className="d-band" d="M190 88 L230 66 L268 44 L304 12 V76 L268 88 L230 94 Z" />
      <path className="d-past" pathLength="1" d="M14 156 L42 138 L70 146 L98 116 L126 126 L154 98 L190 88" />
      <path className="d-next" d="M190 88 L230 80 L268 66 L304 44" />
      <circle className="d-dot" cx="304" cy="44" r="7" />
      <text x="14" y="195">Past years</text>
      <text x="306" y="195" textAnchor="end">Forecast</text>
    </svg>
  ),
  site: () => (
    <div className="d-site">
      <p><i /><i /><i /></p>
      <div>
        <div className="d-roll">
          <section><b /><i /><i /></section>
          <section><u /><u /><u /></section>
          <section><i /><i /><i /></section>
          <section><b /><i /></section>
        </div>
      </div>
    </div>
  ),
};

const Internship = () => {
  const [pick, setPick] = useState(0);
  const [touring, setTouring] = useState(true);
  const [seen, setSeen] = useState(false);
  const screenRef = useRef(null);
  const tool = tools[pick];
  const Demo = DEMOS[tool.id];

  useEffect(() => {
    const view = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { threshold: 0.6 });
    view.observe(screenRef.current);
    return () => view.disconnect();
  }, []);

  // The monitor moves through the tools by itself until the visitor takes over.
  useEffect(() => {
    if (!touring || !seen || prefersReducedMotion()) return;
    const id = setTimeout(() => setPick((pick + 1) % tools.length), 7500);
    return () => clearTimeout(id);
  }, [touring, seen, pick]);

  return (
    <section id="internship" className="office">
      <OfficeRoom />
      <div className="wrap office-head">
        <p>
          {internship.role}, {internship.when}
        </p>
        <h2>
          Two engineers, <em>four client tools</em>
        </h2>
      </div>
      <div className="monitor" onPointerEnter={(e) => e.pointerType === "mouse" && setTouring(false)}>
        <div ref={screenRef} className="screen">
          <div role="group" aria-label="Choose a tool from the internship" className="screen-tabs">
            {tools.map((t, i) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={i === pick}
                onClick={() => {
                  setTouring(false);
                  setPick(i);
                }}
              >
                {t.title}
              </button>
            ))}
          </div>
          <div aria-live={touring ? "off" : "polite"}>
            <div key={tool.id} className="board-in">
              <div className="board-demo" aria-hidden="true">
                <Demo />
              </div>
              <div className="board-copy">
                <h3>{tool.title}</h3>
                <p>{tool.text}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Internship;
