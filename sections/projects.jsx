"use client";
import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Github, ExternalLink, X } from "lucide-react";
import Clouds from "@/components/Clouds";
import { scrollToY } from "@/components/SmoothScroll";
import { projects } from "@/utils/skills";
import { clamp, lerp, smooth } from "@/utils/canvas";

// Short screens and reduced motion get the same sheets laid out flat.
const SHORT = 640;
const COUNT = projects.length;
const OPEN = 0.7;
const TOTAL = OPEN + COUNT;

const Gallery = ({ title, images }) => {
  const [index, setIndex] = useState(0);
  const dialogRef = useRef(null);
  const alt = `${title} screenshot ${index + 1} of ${images.length}`;

  return (
    <div className="gallery">
      <div className="clipped">
        <svg className="paperclip" viewBox="0 0 34 92" aria-hidden="true">
          <path d="M9 30V70a8 8 0 0 0 16 0V20a11 11 0 0 0-22 0V72a14 14 0 0 0 28 0V32" />
          <path d="M9 30V70a8 8 0 0 0 16 0V20a11 11 0 0 0-22 0V72a14 14 0 0 0 28 0V32" />
        </svg>
        <button type="button" className="shot" onClick={() => dialogRef.current.showModal()} aria-label={`Enlarge ${alt}`}>
          <Image key={index} src={images[index]} alt={alt} loading="eager" width={1900} height={865} sizes="(max-width: 900px) 88vw, 560px" />
        </button>
      </div>
      <div className="thumbs">
        {images.map((src, i) => (
          <button key={src} type="button" aria-label={`Show screenshot ${i + 1}`} aria-pressed={i === index} onClick={() => setIndex(i)}>
            <Image src={src} alt="" width={1900} height={865} sizes="140px" />
          </button>
        ))}
      </div>
      <dialog
        ref={dialogRef}
        className="lightbox"
        aria-label={`${title} screenshots`}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        onKeyDown={(e) => {
          const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
          if (step) setIndex((index + step + images.length) % images.length);
        }}
      >
        <Image src={images[index]} alt={alt} width={1900} height={865} sizes="95vw" />
        <button type="button" className="icon-btn" aria-label="Close" onClick={() => dialogRef.current.close()}>
          <X size={22} />
        </button>
      </dialog>
    </div>
  );
};

// Studify has no screenshots yet, so its sheet carries the measured result.
const Latency = () => (
  <figure className="latency">
    <figcaption>Time to answer a question</figcaption>
    <div style={{ "--w": "100%" }}>
      <span>Before</span>
      <b>2.5 s</b>
    </div>
    <div className="after" style={{ "--w": "52%" }}>
      <span>After</span>
      <b>1.3 s</b>
    </div>
    <p>Notes are searched, the best passages are re-ranked, and only then is the answer written.</p>
  </figure>
);

const Projects = () => {
  const sectionRef = useRef(null);
  const folderRef = useRef(null);
  const sheetRefs = useRef([]);
  const [active, setActive] = useState(-1);
  const [flat, setFlat] = useState(false);

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let size = [0, 0];
    const sync = () => {
      const { innerWidth: w, innerHeight: h } = window;
      // A phone's address bar changes the height mid-scroll; that must not swap the layout.
      if (w === size[0] && Math.abs(h - size[1]) < 130) return;
      size = [w, h];
      setFlat(still.matches || h <= SHORT);
    };
    const motion = () => {
      size = [0, 0];
      sync();
    };
    sync();
    window.addEventListener("resize", sync);
    still.addEventListener("change", motion);
    return () => {
      window.removeEventListener("resize", sync);
      still.removeEventListener("change", motion);
    };
  }, []);

  useEffect(() => {
    const sheets = sheetRefs.current;
    if (flat) {
      sheets.forEach((el) => el.removeAttribute("style"));
      folderRef.current.removeAttribute("style");
      return;
    }
    let raf = 0;
    let q = null;
    let last = 0;
    let shown = null;

    const draw = (now) => {
      raf = requestAnimationFrame(draw);
      const r = sectionRef.current.getBoundingClientRect();
      const dt = clamp((now - last) / 1000, 0, 0.05);
      last = now;
      const target = clamp(-r.top / Math.max(1, r.height - window.innerHeight)) * TOTAL;
      if (q !== null && Math.abs(target - q) < 0.0004) return;
      // A long jump lands directly on its sheet instead of flicking through the others.
      q = q === null || Math.abs(target - q) > 1.1 ? target : lerp(q, target, 1 - Math.exp(-dt * 9));

      const open = smooth(0, OPEN, q);
      folderRef.current.style.setProperty("--open", open.toFixed(4));
      const h = window.innerHeight;
      sheets.forEach((el, i) => {
        const local = q - OPEN - i;
        const rise = smooth(-0.12, 0.42, local);
        const away = i === COUNT - 1 ? 0 : smooth(0.86, 1.3, local);
        const side = i % 2 ? 1 : -1;
        // Up out of the pocket, a small overshoot, then off the desk.
        const y = lerp(h * 0.8, 0, rise) - Math.sin(rise * Math.PI) * h * 0.035 - away * h * 1.15;
        const turn = side * (1 - rise) * 3.5 + side * away * 13 + side * 0.35;
        el.style.transform = `translate3d(${side * away * 24}vw, ${y}px, 0) rotate(${turn}deg)`;
        el.style.visibility = rise > 0.001 && away < 0.999 ? "visible" : "hidden";
        el.style.zIndex = 10 + COUNT - i;
      });
      const now2 = q < OPEN + 0.1 ? -1 : clamp(Math.floor(q - OPEN + 0.1), 0, COUNT - 1);
      if (now2 !== shown) {
        shown = now2;
        setActive(now2);
      }
    };

    const view = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      // Coming back starts from where the page is now, not from where it was left.
      q = null;
      if (entry.isIntersecting) raf = requestAnimationFrame(draw);
    });
    view.observe(sectionRef.current);
    return () => {
      view.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [flat]);

  const show = (i) => {
    if (flat) return sheetRefs.current[i].scrollIntoView({ block: "center" });
    const el = sectionRef.current;
    const top = el.getBoundingClientRect().top + window.scrollY;
    scrollToY(top + ((OPEN + i + 0.6) / TOTAL) * (el.offsetHeight - window.innerHeight));
  };

  return (
    <section ref={sectionRef} id="projects" className={flat ? "projects flat" : "projects"}>
      <div className="desk">
        <Clouds at={[[-2, 17, 220, 36], [80, 11, 250, 45], [68, 29, 120, 25]]} />
        <h2 className={active < 0 || flat ? "desk-title wrap" : "desk-title wrap gone"}>
          Open the <em>project file</em>
        </h2>
        <div ref={folderRef} className="folder">
          <div className="folder-back">
            <span className="folder-tab">Projects</span>
          </div>
          <div className="folder-front">
            <div className="label">
              <p>
                <strong>M. Vighnesh Prasad</strong>
                <span>Project file, {COUNT} sheets</span>
              </p>
              <ol>
                {projects.map((p, i) => (
                  <li key={p.id}>
                    <button type="button" aria-current={i === active} onClick={() => show(i)}>
                      {p.title}
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>

        <div className="sheets">
          {projects.map((p, i) => (
            <article
              key={p.id}
              ref={(el) => {
                sheetRefs.current[i] = el;
              }}
              className="sheet"
              inert={!flat && i !== active}
            >
              <header className="sheet-head">
                <span>Project file</span>
                <span>
                  Sheet {i + 1} of {COUNT}
                </span>
              </header>
              <div className="sheet-copy">
                <h3>{p.title}</h3>
                <p className="sheet-line">{p.line}</p>
                <ol>
                  {p.points.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ol>
                <dl>
                  <dt>Built with</dt>
                  <dd>{p.tags.join(", ")}</dd>
                  {(p.link || p.github) && <dt>See it</dt>}
                  {(p.link || p.github) && (
                    <dd>
                      {p.link && (
                        <a href={p.link} target="_blank" rel="noopener noreferrer">
                          Live site <ExternalLink size={15} aria-hidden="true" />
                        </a>
                      )}
                      {p.github && (
                        <a href={p.github} target="_blank" rel="noopener noreferrer">
                          Source code <Github size={15} aria-hidden="true" />
                        </a>
                      )}
                    </dd>
                  )}
                </dl>
                <p className="pen">{p.note}</p>
              </div>
              {p.images ? <Gallery title={p.title} images={p.images} /> : <Latency />}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Projects;
