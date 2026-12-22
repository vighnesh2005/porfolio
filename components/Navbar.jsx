"use client";
import React, { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import Logo from "@/components/Logo";
import { links, journey, projects } from "@/utils/skills";
import { clamp } from "@/utils/canvas";

const items = [
  ["education", "Journey"],
  ["skills", "Skills"],
  ["internship", "Internship"],
  ["research", "Research"],
  ["projects", "Projects"],
  ["contact", "Contact"],
];

// What the bar says about the part of the page on screen. p runs from 0 to 1.
const pick = (list, p) => list[clamp(Math.floor(p * list.length), 0, list.length - 1)];
const STATUS = {
  home: () => "",
  education: (p) => pick(journey, p).title,
  skills: () => "Skills with proof",
  internship: () => "Viksit Consulting",
  research: () => "Blood–brain barrier",
  projects: (p) => (p < 0.13 ? `${projects.length} projects inside` : pick(projects, (p - 0.13) / 0.87).title),
  contact: () => "Say hello",
};

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [now, setNow] = useState({ id: "home", status: STATUS.home() });
  const barRef = useRef(null);
  const linkRefs = useRef({});

  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const line = window.innerHeight * 0.4;
      let id = "home";
      let p = 0;
      ["home", ...items.map(([k]) => k)].forEach((k) => {
        const r = document.getElementById(k)?.getBoundingClientRect();
        if (!r || r.top > line) return;
        id = k;
        p = clamp(-r.top / Math.max(1, r.height - window.innerHeight));
      });
      if (window.scrollY + window.innerHeight > document.documentElement.scrollHeight - 4) [id, p] = ["contact", 1];
      const bar = barRef.current;
      const link = linkRefs.current[id];
      if (link) {
        bar.style.setProperty("--x", `${link.offsetLeft}px`);
        bar.style.setProperty("--w", `${link.offsetWidth}px`);
      }
      const status = STATUS[id](p);
      setNow((was) => (was.id === id && was.status === status ? was : { id, status }));
    };
    const queue = () => {
      raf ||= requestAnimationFrame(read);
    };
    queue();
    document.fonts.ready.then(queue);
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, []);

  return (
    <header ref={barRef} className={open ? "nav is-open" : "nav"} data-at={now.id} onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <a href="#home" className="nav-logo" aria-label="Vighnesh Prasad, back to top">
        <Logo />
        <span key={now.status} className="nav-status" aria-hidden="true">
          {now.status}
        </span>
        <span className="nav-return" aria-hidden="true">
          Return to zero
        </span>
      </a>
      <nav id="site-menu" className={open ? "nav-links open" : "nav-links"} aria-label="Main">
        <i className="nav-marker" aria-hidden="true" />
        {items.map(([id, label]) => (
          <a
            key={id}
            href={`#${id}`}
            ref={(el) => {
              linkRefs.current[id] = el;
            }}
            aria-current={now.id === id ? "location" : undefined}
            onClick={() => setOpen(false)}
          >
            {label}
          </a>
        ))}
      </nav>
      <a href={links.resume} target="_blank" rel="noopener noreferrer" className="nav-resume">
        Resume
      </a>
      <button
        type="button"
        className="nav-toggle"
        aria-expanded={open}
        aria-controls="site-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen(!open)}
      >
        {open ? <X size={24} /> : <Menu size={24} />}
      </button>
    </header>
  );
};

export default Navbar;
