"use client";
import React, { useEffect, useState } from "react";

// Long enough to read the logo, short enough that a stuck font or GPU never blocks the page.
const SHOWN = 1500;
const LONGEST = 4000;

let open;
const heroReady = new Promise((resolve) => (open = resolve));
export const markHeroReady = () => open();

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const Loader = () => {
  const [stage, setStage] = useState("loading");

  useEffect(() => {
    let gone = false;
    (async () => {
      // Counted from navigation, so a slow connection does not wait twice.
      await Promise.all([Promise.race([heroReady, wait(LONGEST)]), wait(Math.max(0, SHOWN - performance.now()))]);
      if (gone) return;
      setStage("leaving");
      await wait(1100);
      if (!gone) setStage("done");
    })();
    return () => {
      gone = true;
    };
  }, []);

  if (stage === "done") return null;
  return (
    <div className={`loader ${stage}`} role="status">
      <span className="sr-only">Loading</span>
      <i />
      <i />
      <div className="loader-front">
        <svg viewBox="-6 -34 62 90" aria-hidden="true">
          <ellipse className="loader-shade" cx="24" cy="51" rx="15" ry="2.6" />
          <path className="loader-arm right" d="M33 8 H47 L31 44 H17 Z" />
          <path className="loader-arm left" d="M1 8 H15 L31 44 H17 Z" />
          <g className="loader-zero">
            <circle cx="24" cy="9" r="4.6" />
            <circle cx="24" cy="9" r="4.6" />
          </g>
        </svg>
      </div>
    </div>
  );
};

export default Loader;
