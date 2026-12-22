"use client";
import React, { useRef, useState } from "react";
import axios from "axios";
import gsap from "gsap";
import { Github, Linkedin, FileText, Copy, Check } from "lucide-react";
import Clouds from "@/components/Clouds";
import { links } from "@/utils/skills";
import { prefersReducedMotion } from "@/utils/canvas";

// Each pane of the letter, then where its corners end up once folded.
const PANES = [
  { color: "#ffffff", from: [[-150, -100], [0, -100], [0, 100], [-150, 100]], to: [[110, 0], [-45, 2], [-45, 2], [-110, 36]] },
  { color: "#c5dcff", from: [[0, -100], [150, -100], [150, 100], [0, 100]], to: [[110, 0], [-100, -62], [-45, 2], [-45, 2]] },
  { color: "#8db5f5", from: [[0, -100], [0, -100], [0, 100], [0, 100]], to: [[110, 0], [-45, 2], [-55, 50], [-45, 2]] },
];
const EMPTY = { name: "", email: "", message: "", website: "" };

const Contact = () => {
  const stageRef = useRef(null);
  const formRef = useRef(null);
  const planeRef = useRef(null);
  const [data, setData] = useState(EMPTY);
  const [status, setStatus] = useState("idle");
  const [copied, setCopied] = useState(false);

  const fold = (k) =>
    planeRef.current.querySelectorAll("polygon").forEach((el, i) => {
      const { from, to } = PANES[i];
      el.setAttribute("points", from.map(([x, y], j) => [x + (to[j][0] - x) * k, y + (to[j][1] - y) * k].join()).join(" "));
    });

  const launch = () => {
    if (prefersReducedMotion()) return setStatus("sent");
    const plane = planeRef.current;
    const stage = stageRef.current.getBoundingClientRect();
    const f = { k: 0 };
    fold(0);
    gsap
      .timeline({ onComplete: () => setStatus("sent") })
      .set(plane, { x: 0, y: 0, rotation: 0, scale: Math.min(2, stage.width / 320), autoAlpha: 0 })
      .to(formRef.current, { autoAlpha: 0, scale: 0.86, duration: 0.45, ease: "power2.in" })
      .to(plane, { autoAlpha: 1, duration: 0.3 }, "-=0.25")
      .to(f, { k: 1, duration: 1, ease: "power3.inOut", onUpdate: () => fold(f.k) })
      .to(plane, { scale: 1.1, duration: 1, ease: "power3.inOut" }, "<")
      .to(plane, { x: -50, y: 26, rotation: 8, duration: 0.45, ease: "power2.out" })
      .to(plane, { x: window.innerWidth * 0.75, duration: 1.5, ease: "power2.in" })
      .to(plane, { y: -window.innerHeight * 0.62, rotation: -32, scale: 0.35, duration: 1.5, ease: "power1.in" }, "<");
  };

  const submit = async (e) => {
    e.preventDefault();
    setStatus("sending");
    try {
      await axios.post("/api/send-email", data);
      setStatus("flying");
      launch();
    } catch (error) {
      console.error("Error sending email:", error);
      setStatus("error");
    }
  };

  const again = () => {
    setData(EMPTY);
    setStatus("idle");
    gsap.set([formRef.current, planeRef.current], { clearProps: "all" });
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(links.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${links.email}`;
    }
  };

  const field = (name) => ({
    id: `contact-${name}`,
    name,
    value: data[name],
    onChange: (e) => setData({ ...data, [name]: e.target.value }),
  });
  const busy = status === "sending" || status === "flying";

  return (
    <section id="contact" className="contact">
      <Clouds at={[[-7, 72, 220, 40], [38, 9, 150, 28], [82, 17, 240, 46]]} />
      <div className="wrap contact-grid">
        <div>
          <h2>
            Write a note. It <em>flies straight</em> to me.
          </h2>
          <p className="lede">Hiring, collaborating or curious about the research? Send it over.</p>
          <button type="button" className="btn btn-ink" onClick={copy}>
            {copied ? <Check size={18} /> : <Copy size={18} />}
            <span aria-live="polite">{copied ? "Email copied" : "Copy my email"}</span>
          </button>
          <ul className="contact-links">
            <li>
              <a href={links.linkedin} target="_blank" rel="noopener noreferrer"><Linkedin size={20} /> LinkedIn</a>
            </li>
            <li>
              <a href={links.github} target="_blank" rel="noopener noreferrer"><Github size={20} /> GitHub</a>
            </li>
            <li>
              <a href={links.resume} target="_blank" rel="noopener noreferrer"><FileText size={20} /> Resume</a>
            </li>
          </ul>
        </div>

        <div ref={stageRef} className="letter-stage">
          <form ref={formRef} onSubmit={submit} className="letter" inert={status === "flying" || status === "sent"}>
            <p className="letter-hi">Dear Vighnesh,</p>
            <label htmlFor="contact-message">Your message</label>
            <textarea {...field("message")} rows={5} required maxLength={5000} />
            <div className="letter-row">
              <div>
                <label htmlFor="contact-name">Your name</label>
                <input {...field("name")} type="text" autoComplete="name" required maxLength={100} />
              </div>
              <div>
                <label htmlFor="contact-email">Your email</label>
                <input {...field("email")} type="email" autoComplete="email" required maxLength={200} />
              </div>
            </div>
            {/* Hidden from people; bots that fill it in are ignored. */}
            <div className="trap" aria-hidden="true">
              <label htmlFor="contact-website">Website</label>
              <input {...field("website")} type="text" tabIndex={-1} autoComplete="off" />
            </div>
            {status === "error" && (
              <p role="alert" className="letter-error">
                That didn&rsquo;t send. Your note is still here, so try again or email me at{" "}
                <a href={`mailto:${links.email}`}>{links.email}</a>.
              </p>
            )}
            <button type="submit" className="btn btn-blue" disabled={busy}>
              {status === "sending" ? "Sending…" : "Fold and send"}
            </button>
          </form>

          <svg ref={planeRef} className="plane" viewBox="-160 -110 320 220" aria-hidden="true">
            {PANES.map((p) => (
              <polygon key={p.color} fill={p.color} />
            ))}
          </svg>

          {status === "sent" && (
            <div className="sent" role="status">
              <h3>It&rsquo;s on its way</h3>
              <p>Thanks, {data.name}. I&rsquo;ll reply to {data.email}.</p>
              <button type="button" className="btn btn-ink" onClick={again}>
                Write another
              </button>
            </div>
          )}
        </div>
      </div>
      <footer className="wrap">© {new Date().getFullYear()} M. Vighnesh Prasad</footer>
    </section>
  );
};

export default Contact;
