"use client";
import React, { useEffect, useRef, useState } from "react";
import { items } from "@/components/Navbar";
import { scrollToY } from "@/components/SmoothScroll";
import { clamp } from "@/utils/canvas";

const SECTIONS = [["home", "Start"], ...items];
const THUMB = 84;

const room = () => Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

// Stands in for the browser's scrollbar on mouse devices and names the section on hover. Keyboard, wheel and touch scrolling stay native, so it is hidden from assistive technology.
const Scroller = () => {
  const railRef = useRef(null);
  const thumbRef = useRef(null);
  const grab = useRef(null);
  const [held, setHeld] = useState(false);
  const [at, setAt] = useState("home");

  useEffect(() => {
    let raf = 0;
    let marks = [];
    const place = () => {
      raf = 0;
      const p = clamp(window.scrollY / room());
      const y = p * (railRef.current.clientHeight - THUMB);
      thumbRef.current.style.transform = `translateY(${y}px)`;
      // Same line the navbar uses, so both name the same section.
      const line = p + (window.innerHeight * 0.4) / room();
      const i = marks.findLastIndex((m) => line >= m);
      setAt(SECTIONS[Math.max(0, i)][0]);
    };
    const queue = () => {
      raf ||= requestAnimationFrame(place);
    };
    const measure = () => {
      marks = SECTIONS.map(([id], i) => {
        const el = document.getElementById(id);
        const top = el ? el.getBoundingClientRect().top + window.scrollY : 0;
        // The last section can be shorter than the window; it is still named at the very bottom.
        return clamp(top / room(), 0, i === SECTIONS.length - 1 ? 1 : 2);
      });
      queue();
    };
    const watch = new ResizeObserver(measure);
    watch.observe(document.body);
    measure();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      watch.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", measure);
    };
  }, []);

  const follow = (e, now) => {
    const rail = railRef.current.getBoundingClientRect();
    const p = clamp((e.clientY - rail.top - grab.current) / (rail.height - THUMB));
    scrollToY(p * room(), now);
  };

  const onPointerDown = (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    railRef.current.setPointerCapture(e.pointerId);
    const thumb = thumbRef.current.getBoundingClientRect();
    const onThumb = e.clientY >= thumb.top && e.clientY <= thumb.bottom;
    grab.current = onThumb ? e.clientY - thumb.top : THUMB / 2;
    setHeld(true);
    if (!onThumb) follow(e, false);
  };
  const onRelease = () => {
    grab.current = null;
    setHeld(false);
  };

  return (
    <div
      ref={railRef}
      className={held ? "scroller held" : "scroller"}
      data-at={at}
      aria-hidden="true"
      onPointerDown={onPointerDown}
      onPointerMove={(e) => grab.current !== null && follow(e, true)}
      onLostPointerCapture={onRelease}
    >
      <div ref={thumbRef} className="scroller-thumb">
        <span>{SECTIONS.find(([id]) => id === at)[1]}</span>
      </div>
    </div>
  );
};

export default Scroller;
