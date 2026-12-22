"use client";
import React, { useEffect, useRef, useState } from "react";
import { clamp, smooth } from "@/utils/canvas";

const BOOKS = [["#1d4ff0", 20, 88], ["#ffd23f", 16, 74], ["#c22a1c", 24, 94], ["#f4f1e8", 14, 80], ["#1c7a6b", 20, 86], ["#16225e", 18, 70]];

// Keyboard rows, back to front: [y, side inset, keys]. A key is a character or [name, label, width].
const KEYS = [
  [6, 33, [..."1234567890-=", ["back", "\u232b", 1.6]]],
  [19.5, 28, [["tab", "", 1.4], ..."qwertyuiop[]"]],
  [33, 23, [["caps", "", 1.7], ..."asdfghjkl;", ["enter", "\u21b5", 1.9]]],
  [46.5, 18, [["shift", "", 2.2], ..."zxcvbnm,./", ["shift", "", 2.2]]],
  [60, 13, [["ctrl", "", 1.5], ["alt", "", 1.3], [" ", "", 6.5], ["alt", "", 1.3], ["ctrl", "", 1.5]]],
];

const Keyboard = ({ onKey }) => (
  <svg className="room-keys" viewBox="0 0 342 84" aria-hidden="true">
    <path d="M36 8 H314 L336 80 H8 Z" fill="#4b2a0e" opacity=".28" transform="translate(4 5)" />
    <path d="M34 0 H308 L336 75 V80 H6 V75 Z" fill="#b9c5da" />
    <path d="M34 0 H308 L336 75 H6 Z" fill="#e9eef7" />
    {KEYS.map(([y, inset, row]) => {
      const keys = row.map((k) => (Array.isArray(k) ? k : [k, k.toUpperCase(), 1]));
      const unit = (342 - inset * 2) / keys.reduce((sum, k) => sum + k[2], 0);
      let x = inset;
      return keys.map(([name, label, size], i) => {
        const left = x;
        x += size * unit;
        return (
          <g key={`${y}-${i}`} className="key" onPointerDown={() => onKey(name)}>
            <rect x={left} y={y} width={size * unit} height="13.5" fill="transparent" />
            <rect className="cap" x={left + 1} y={y + 0.5} width={size * unit - 2} height="12" rx="2.5" />
            <text x={left + (size * unit) / 2} y={y + 9.4}>
              {label}
            </text>
          </g>
        );
      });
    })}
  </svg>
);

const DAY = 1440;
const localMinutes = (ms) => {
  const d = new Date(ms);
  return d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60;
};

// Shows the visitor's own time until they drag a hand; onTime reports the minutes since midnight on show.
const Clock = ({ onTime }) => {
  const [now, setNow] = useState(null);
  const [shift, setShift] = useState(0);
  const drag = useRef(null);
  // The markup from the server cannot know the time, so it starts at ten past ten.
  const minutes = now === null ? 610 : (((localMinutes(now) + shift) % DAY) + DAY) % DAY;
  const whole = Math.floor(minutes);

  useEffect(() => {
    const read = () => setNow(Date.now());
    const first = setTimeout(read, 0);
    const id = setInterval(read, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);
  useEffect(() => {
    onTime(whole);
  }, [onTime, whole]);

  const angle = (e) => {
    const b = e.currentTarget.getBoundingClientRect();
    return (Math.atan2(e.clientX - b.left - b.width / 2, b.top + b.height / 2 - e.clientY) * 180) / Math.PI;
  };
  const turn = (a, b) => ((((a - b) % 360) + 540) % 360) - 180;
  const grab = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const at = angle(e);
    const hour = Math.abs(turn(at, minutes / 2)) < Math.abs(turn(at, minutes * 6));
    drag.current = { at, rate: hour ? 2 : 1 / 6 };
  };
  const move = (e) => {
    if (!drag.current) return;
    const at = angle(e);
    const by = turn(at, drag.current.at) * drag.current.rate;
    drag.current.at = at;
    setShift((was) => was + by);
  };
  const drop = () => {
    drag.current = null;
  };
  const nudge = (e) => {
    const by = { ArrowUp: 15, ArrowRight: 15, ArrowDown: -15, ArrowLeft: -15, PageUp: 60, PageDown: -60 }[e.key];
    if (!by) return;
    e.preventDefault();
    setShift(shift + by);
  };
  const text = `${String(Math.floor(whole / 60)).padStart(2, "0")}:${String(whole % 60).padStart(2, "0")}`;

  return (
    <div className="room-clock">
      <svg
        viewBox="-50 -50 100 100"
        role="slider"
        tabIndex={0}
        aria-label="Office clock. Turn the hands to change the time of day"
        aria-valuemin={0}
        aria-valuemax={DAY - 1}
        aria-valuenow={whole}
        aria-valuetext={text}
        onPointerDown={grab}
        onPointerMove={move}
        onPointerUp={drop}
        onPointerCancel={drop}
        onKeyDown={nudge}
      >
        <circle r="48" fill="#1b2340" />
        <circle r="42" fill="#fff" />
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d="M0 -37 V-31" stroke="#1b2340" strokeWidth={i % 3 ? 2 : 4} transform={`rotate(${i * 30})`} />
        ))}
        <path d="M0 5 V-20" stroke="#1b2340" strokeWidth="6" strokeLinecap="round" transform={`rotate(${minutes / 2})`} />
        <path d="M0 7 V-31" stroke="#1b2340" strokeWidth="3.5" strokeLinecap="round" transform={`rotate(${whole * 6})`} />
        <path d="M0 9 V-34" stroke="#c22a1c" strokeWidth="1.5" transform={`rotate(${now === null ? 0 : new Date(now).getSeconds() * 6})`} />
        <circle r="4" fill="#c22a1c" />
      </svg>
      {Math.abs(shift) > 0.5 && (
        <button type="button" onClick={() => setShift(0)}>
          Back to now
        </button>
      )}
    </div>
  );
};

// Plays a class once per click: the key restarts the animation.
const useTaps = () => {
  const [taps, setTaps] = useState(0);
  return [taps, () => setTaps(taps + 1)];
};

/** The office around the monitor: window, shelf, desk and the things on it. */
const OfficeRoom = ({ lit, onLamp, minutes, onTime, onKey, onMouse }) => {
  const [sips, setSips] = useState(0);
  const [leaves, shake] = useTaps();
  const [clicks, click] = useTaps();
  const [book, setBook] = useState(null);
  const [side, setSide] = useState("left");
  const press = (button) => {
    setSide(button);
    click();
    onMouse(button === "left" ? -1 : 1);
  };

  // The sky follows the clock; with the lamp off it is always night.
  const hour = minutes / 60;
  const dusk = lit ? clamp(smooth(17.75, 19.5, hour) + 1 - smooth(5, 6.75, hour)) : 1;
  const arc = (from) => {
    const k = clamp((((hour - from + 24) % 24) / 12), 0, 1);
    return `translate(${40 + k * 390} ${270 - Math.sin(k * Math.PI) * 205})`;
  };
  const moonlit = hour >= 18 || hour < 6;

  return (
  <div className="room" style={{ "--dusk": dusk }}>
    <svg className="room-window" aria-hidden="true" viewBox="0 0 470 360">
      <defs>
        <linearGradient id="o-sky" x2="0" y2="1">
          <stop stopColor="#5fa8ff" />
          <stop offset="1" stopColor="#e2f1ff" />
        </linearGradient>
        <linearGradient id="o-glass" x2="1" y2="1">
          <stop offset=".3" stopColor="#fff" stopOpacity="0" />
          <stop offset=".31" stopColor="#fff" stopOpacity=".34" />
          <stop offset=".46" stopColor="#fff" stopOpacity=".12" />
          <stop offset=".47" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="o-dark" x2="0" y2="1">
          <stop stopColor="#050a2c" />
          <stop offset="1" stopColor="#27418f" />
        </linearGradient>
        <mask id="o-city">
          <path d="M0 330 V236 H40 V206 H78 V250 H104 V182 H142 V238 H176 V214 H214 V256 H246 V190 H270 V172 H292 V244 H330 V212 H372 V252 H404 V198 H440 V330 Z M10 330 V276 H56 V252 H94 V290 H130 V244 H168 V282 H206 V262 H238 V296 H282 V238 H318 V284 H356 V266 H392 V294 H424 V256 H470 V330 Z" fill="#fff" />
        </mask>
        <clipPath id="o-pane">
          <path d="M16 16 H454 V330 H16 Z" />
        </clipPath>
      </defs>
      <path d="M0 0 H470 V346 H0 Z" fill="#fff" />
      <g clipPath="url(#o-pane)">
        <path d="M16 16 H454 V330 H16 Z" fill="url(#o-sky)" />
        <circle r="22" fill="#fff3b0" transform={arc(6)} opacity={moonlit ? 0 : 1 - dusk} />
        <g className="room-night">
          <path d="M16 16 H454 V330 H16 Z" fill="url(#o-dark)" />
          {Array.from({ length: 34 }, (_, i) => (
            <circle key={i} className="star" cx={22 + ((i * 137.5) % 428)} cy={22 + ((i * 61.8) % 190)} r={i % 5 ? 1.3 : 2.2} fill="#fff" style={{ animationDelay: `${-(i % 7) * 0.6}s` }} />
          ))}
          <g transform={moonlit ? arc(18) : "translate(340 84)"}>
            <path d="M8 -20 A21 21 0 1 0 20 10 A17 17 0 0 1 8 -20 Z" fill="#fff6d6" />
          </g>
        </g>
        <g className="room-cloud" fill="#fff" opacity=".92">
          <path d="M40 112 a20 20 0 0 1 26 -20 a30 30 0 0 1 56 4 a18 18 0 0 1 14 34 H50 a18 18 0 0 1 -10 -18 Z" />
          <path d="M250 74 a14 14 0 0 1 20 -13 a22 22 0 0 1 40 4 a12 12 0 0 1 8 24 H258 a12 12 0 0 1 -8 -15 Z" />
        </g>
        <path d="M0 330 V236 H40 V206 H78 V250 H104 V182 H142 V238 H176 V214 H214 V256 H246 V190 H270 V172 H292 V244 H330 V212 H372 V252 H404 V198 H440 V330 Z" fill="#a9c8ee" />
        <path d="M10 330 V276 H56 V252 H94 V290 H130 V244 H168 V282 H206 V262 H238 V296 H282 V238 H318 V284 H356 V266 H392 V294 H424 V256 H470 V330 Z" fill="#7ba6db" />
        <path className="room-night" d="M16 170 H454 V330 H16 Z" fill="#0a1238" opacity=".72" mask="url(#o-city)" />
        <path className="panes" d="M66 262 h6 m8 0 h6 m-20 14 h6 m8 0 h6 M140 256 h6 m8 0 h6 m-20 14 h6 m8 0 h6 m-20 14 h6 M290 250 h6 m8 0 h6 m-20 14 h6 m8 0 h6 m-20 14 h6 m8 0 h6" strokeWidth="6" />
        <path d="M16 16 H454 V330 H16 Z" fill="url(#o-glass)" />
      </g>
      <path d="M235 16 V330 M16 120 H454" stroke="#fff" strokeWidth="10" />
      <path d="M240 16 V330 M16 126 H454" stroke="#b5c6e2" strokeWidth="2" />
      <path d="M16 16 H454 V330 H16 Z" fill="none" stroke="#b5c6e2" strokeWidth="3" />
      <path d="M-8 340 H478 V356 H-8 Z" fill="#f6f9ff" />
      <path d="M0 356 H470" stroke="#a3b6d6" strokeWidth="5" />
    </svg>

    <Clock onTime={onTime} />

    <svg className="room-shelf" viewBox="0 0 330 260" aria-hidden="true">
      {BOOKS.map(([fill, w, h], i) => {
        const x = 128 + BOOKS.slice(0, i).reduce((sum, b) => sum + b[1] + 2, 0);
        return (
          <g key={fill} className={book === i ? "book out" : "book"} onClick={() => setBook(book === i ? null : i)}>
            <rect x={x} y={236 - h} width={w} height={h} rx="2" fill={fill} />
            <path d={`M${x + 3} ${252 - h} h${w - 6} M${x + 3} 222 h${w - 6}`} stroke="#fff" strokeOpacity=".55" strokeWidth="3" />
          </g>
        );
      })}
      <path d="M264 236 l-4 -30 h42 l-4 30 Z" fill="#fff" />
      <g fill="#2f8f63">
        <path className="sway" d="M280 208 C262 190 262 166 270 150 C284 168 286 188 281 208 Z" />
        <path className="sway" d="M281 208 C284 184 298 170 314 166 C312 188 300 202 282 208 Z" />
      </g>
      <path d="M60 236 H330 V247 H60 Z" fill="#b97c42" />
      <path d="M60 247 H330 V252 H60 Z" fill="#7d4c20" />
      <path d="M70 254 H320 V260 H70 Z" fill="#1b2340" opacity=".12" />
    </svg>

    <div className="room-desk" />

    <button type="button" className="room-lamp" aria-label="Desk lamp" aria-pressed={lit} onClick={onLamp}>
    <svg viewBox="0 0 180 300" aria-hidden="true">
      <defs>
        <linearGradient id="o-beam" x2="0" y2="1">
          <stop stopColor="#fff1b8" stopOpacity=".85" />
          <stop offset="1" stopColor="#fff1b8" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path className="beam" d="M92 84 L168 122 L176 290 H34 Z" fill="url(#o-beam)" />
      <ellipse cx="56" cy="288" rx="50" ry="10" fill="#4b2a0e" opacity=".3" />
      <path d="M54 280 L24 168 L104 74" fill="none" stroke="#1b2340" strokeWidth="8" strokeLinejoin="round" />
      <circle cx="24" cy="168" r="9" fill="#ffd23f" />
      <path d="M14 280 a40 12 0 0 1 80 0 Z" fill="#1b2340" />
      <path d="M94 58 C120 48 156 62 172 116 L84 92 C80 78 84 64 94 58 Z" fill="#ffd23f" />
      <path className="bulb" d="M84 92 L172 116 L170 122 L83 98 Z" />
    </svg>
    </button>

    <button type="button" className="room-plant" aria-label="Shake the plant" onClick={shake}>
    <svg key={leaves} className={leaves ? "shake" : undefined} viewBox="0 0 150 300" aria-hidden="true">
      <ellipse cx="76" cy="288" rx="52" ry="10" fill="#4b2a0e" opacity=".3" />
      <g fill="#1f7a53">
        <path className="sway" d="M72 206 C20 176 4 126 14 78 C54 106 78 152 78 206 Z" />
        <path className="sway" d="M76 206 C84 140 108 98 142 82 C150 134 124 184 82 208 Z" />
      </g>
      <g fill="#36a672">
        <path className="sway" d="M74 206 C46 148 50 76 78 28 C104 82 104 150 80 206 Z" />
        <path className="sway" d="M74 208 C52 186 28 178 4 182 C16 206 44 216 74 212 Z" />
        <path className="sway" d="M80 208 C98 184 124 174 148 178 C138 204 110 216 80 212 Z" />
      </g>
      <path d="M30 204 H124 L114 280 a12 10 0 0 1 -12 8 H52 a12 10 0 0 1 -12 -8 Z" fill="#fff" />
      <path d="M96 204 H124 L114 280 a12 10 0 0 1 -12 8 H86 Z" fill="#cdd8ea" />
      <path d="M26 198 H128 V214 H26 Z" fill="#eaf0fa" />
      {leaves > 0 && [[40, 0], [78, 0.12], [112, 0.05]].map(([x, d]) => <path key={x} className="leaf" d={`M${x} 120 q9 -7 16 2 q-9 7 -16 -2 Z`} fill="#36a672" style={{ animationDelay: `${d}s` }} />)}
    </svg>
    </button>

    <svg className="room-notes" viewBox="0 0 190 84" aria-hidden="true">
      <path d="M26 10 H168 L184 74 H8 Z" fill="#4b2a0e" opacity=".25" transform="translate(3 6)" />
      <path d="M26 6 H168 L184 70 H8 Z" fill="#fffbe8" />
      <text x="95" y="34">everything here</text>
      <text x="95" y="60">works, click it!</text>
    </svg>

    <Keyboard onKey={onKey} />

    {/* Left button: previous tool. Right button, or a real right click: next tool. */}
    <div
      className="room-mouse"
      onContextMenu={(e) => {
        e.preventDefault();
        press("right");
      }}
    >
      <svg key={clicks} className={clicks ? `clicked ${side}` : undefined} viewBox="362 6 60 74" aria-hidden="true">
        <ellipse cx="393" cy="50" rx="27" ry="27" fill="#4b2a0e" opacity=".28" />
        <path d="M366 42 a24 32 0 0 1 48 0 V52 a24 22 0 0 1 -48 0 Z" fill="#f7f9fd" stroke="#b9c5da" />
        <path className="left" d="M389 11 a24 32 0 0 0 -23 31 H389 Z" />
        <path className="right" d="M391 11 a24 32 0 0 1 23 31 H391 Z" />
        <path d="M390 12 V42 M366 42 H414" stroke="#b9c5da" strokeWidth="1.5" />
        <path d="M390 19 V29" stroke="#5a6785" strokeWidth="5" strokeLinecap="round" />
      </svg>
      <button type="button" aria-label="Left mouse button: previous tool" onClick={() => press("left")} />
      <button type="button" aria-label="Right mouse button: next tool" onClick={() => press("right")} />
    </div>

    <button type="button" className="room-mug" aria-label={sips % 4 === 3 ? "Refill the coffee" : "Sip the coffee"} onClick={() => setSips(sips + 1)}>
    <svg key={sips} className={sips ? "sip" : undefined} viewBox="0 0 74 104" aria-hidden="true">
      {sips % 4 < 3 && (
        <>
          <path className="steam" d="M26 36 C18 26 34 20 26 8" />
          <path className="steam" d="M40 36 C32 26 48 20 40 8" />
        </>
      )}
      <ellipse cx="38" cy="96" rx="32" ry="7" fill="#4b2a0e" opacity=".32" />
      <path d="M54 58 C76 54 76 84 52 82" fill="none" stroke="#1d4ff0" strokeWidth="7" />
      <path d="M8 48 H58 V86 a12 10 0 0 1 -12 10 H20 a12 10 0 0 1 -12 -10 Z" fill="#1d4ff0" />
      <path d="M42 48 H58 V86 a12 10 0 0 1 -12 10 H40 Z" fill="#1338b8" />
      <ellipse cx="33" cy="48" rx="25" ry="7" fill="#dfe8ff" />
      <ellipse cx="33" cy="49" rx="20" ry="4.5" fill="#b9c8e8" />
      {sips % 4 < 3 && <ellipse cx="33" cy={49 + (sips % 4) * 0.9} rx={20 - (sips % 4) * 3} ry={4.5 - (sips % 4) * 0.9} fill="#4a2614" />}
    </svg>
    </button>
  </div>
  );
};

export default OfficeRoom;
