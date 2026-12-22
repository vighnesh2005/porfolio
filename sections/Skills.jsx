"use client";
import React, { useState } from "react";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import Clouds from "@/components/Clouds";
import { skillGroups, proof, codingStats, projects } from "@/utils/skills";

const all = skillGroups.flatMap((g) => g.skills);
const keys = Object.keys(proof);

const EVIDENCE = {
  viksit: { line: "Forecasting income tax from past financial data.", href: "#internship" },
  kinetic: { line: "A graph neural network that predicts which drugs reach the brain.", image: "/blood-cells.webp", href: "#research" },
  ...Object.fromEntries(projects.map((p) => [p.id, { line: p.line, image: p.images?.[0], href: "#projects" }])),
};

const Skills = () => {
  const [picked, setPicked] = useState("Python");
  const skill = all.find((s) => s.name === picked);
  const used = keys.filter((k) => skill.used.includes(k));
  const cover = used.map((k) => EVIDENCE[k].image).find(Boolean);

  return (
    <section id="skills" className="skills">
      <Clouds at={[[70, 3, 210, 38], [90, 11, 130, 27]]} />
      <div className="wrap">
        <h2>
          Pick a skill, see <em>the proof</em>
        </h2>

        <div className="ledger">
          <div className="ledger-rows">
            {skillGroups.map((g) => (
              <div key={g.name} className="ledger-row">
                <h3>{g.name}</h3>
                <ul>
                  {g.skills.map((s) => (
                    <li key={s.name}>
                      <button
                        type="button"
                        aria-pressed={s.name === picked}
                        onClick={() => setPicked(s.name)}
                        onPointerEnter={(e) => e.pointerType === "mouse" && setPicked(s.name)}
                      >
                        {s.name}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <aside className="evidence" aria-live="polite">
            <div key={picked} className="evidence-body">
              <div className="evidence-cover">
                {cover ? (
                  <Image src={cover} alt="" fill sizes="(max-width: 900px) 92vw, 420px" />
                ) : (
                  skill.icon && <span className="evidence-icon" style={{ "--icon": `url("${skill.icon}")` }} />
                )}
              </div>
              <h3>{skill.name}</h3>
              {used.length ? (
                <ul>
                  {used.map((k) => (
                    <li key={k}>
                      <a href={EVIDENCE[k].href}>
                        <span>
                          <strong>{proof[k]}</strong>
                          {EVIDENCE[k].line}
                        </span>
                        <ArrowRight size={20} aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>In my toolkit, outside the projects shown here.</p>
              )}
            </div>
          </aside>
        </div>

        <dl className="stats">
          {codingStats.map((s) => (
            <div key={s.label}>
              <dt>{s.label}</dt>
              <dd>{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};

export default Skills;
