"use client";
import React, { useEffect, useState } from "react";

const BOOKS = [["#1d4ff0", 20, 88], ["#ffd23f", 16, 74], ["#c22a1c", 24, 94], ["#f4f1e8", 14, 80], ["#1c7a6b", 20, 86], ["#16225e", 18, 70]];

// Keyboard rows: [y, height, inset, keys].
const KEYS = [[8, 11, 34, 15], [22, 12, 28, 14], [37, 13, 22, 13], [53, 14, 16, 12]];

// Shows the visitor's own time; set after mount so the server markup matches.
const Clock = () => {
  const [now, setNow] = useState(null);

  useEffect(() => {
    const read = () => setNow(new Date());
    read();
    const id = setInterval(read, 20000);
    return () => clearInterval(id);
  }, []);
  const minutes = now ? now.getHours() * 60 + now.getMinutes() : 610;

  return (
    <g transform="translate(236 58)">
      <circle r="47" fill="#1b2340" />
      <circle r="41" fill="#fff" />
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d="M0 -36 V-30" stroke="#1b2340" strokeWidth={i % 3 ? 2 : 4} transform={`rotate(${i * 30})`} />
      ))}
      <path d="M0 5 V-19" stroke="#1b2340" strokeWidth="5" strokeLinecap="round" transform={`rotate(${minutes / 2})`} />
      <path d="M0 7 V-29" stroke="#1b2340" strokeWidth="3" strokeLinecap="round" transform={`rotate(${minutes * 6})`} />
      <circle r="4" fill="#c22a1c" />
    </g>
  );
};

/** The office around the monitor: window, shelf, desk and the things on it. */
const OfficeRoom = () => (
  <div className="room" aria-hidden="true">
    <svg className="room-window" viewBox="0 0 470 360">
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
        <clipPath id="o-pane">
          <path d="M16 16 H454 V330 H16 Z" />
        </clipPath>
      </defs>
      <path d="M0 0 H470 V346 H0 Z" fill="#fff" />
      <g clipPath="url(#o-pane)">
        <path d="M16 16 H454 V330 H16 Z" fill="url(#o-sky)" />
        <g className="room-cloud" fill="#fff" opacity=".92">
          <path d="M40 112 a20 20 0 0 1 26 -20 a30 30 0 0 1 56 4 a18 18 0 0 1 14 34 H50 a18 18 0 0 1 -10 -18 Z" />
          <path d="M250 74 a14 14 0 0 1 20 -13 a22 22 0 0 1 40 4 a12 12 0 0 1 8 24 H258 a12 12 0 0 1 -8 -15 Z" />
        </g>
        <path d="M0 330 V236 H40 V206 H78 V250 H104 V182 H142 V238 H176 V214 H214 V256 H246 V190 H270 V172 H292 V244 H330 V212 H372 V252 H404 V198 H440 V330 Z" fill="#a9c8ee" />
        <path d="M10 330 V276 H56 V252 H94 V290 H130 V244 H168 V282 H206 V262 H238 V296 H282 V238 H318 V284 H356 V266 H392 V294 H424 V256 H470 V330 Z" fill="#7ba6db" />
        <path d="M66 262 h6 m8 0 h6 m-20 14 h6 m8 0 h6 M140 256 h6 m8 0 h6 m-20 14 h6 m8 0 h6 m-20 14 h6 M290 250 h6 m8 0 h6 m-20 14 h6 m8 0 h6 m-20 14 h6 m8 0 h6" stroke="#e6f2ff" strokeWidth="6" />
        <path d="M16 16 H454 V330 H16 Z" fill="url(#o-glass)" />
      </g>
      <path d="M235 16 V330 M16 120 H454" stroke="#fff" strokeWidth="10" />
      <path d="M240 16 V330 M16 126 H454" stroke="#b5c6e2" strokeWidth="2" />
      <path d="M16 16 H454 V330 H16 Z" fill="none" stroke="#b5c6e2" strokeWidth="3" />
      <path d="M-8 340 H478 V356 H-8 Z" fill="#f6f9ff" />
      <path d="M0 356 H470" stroke="#a3b6d6" strokeWidth="5" />
    </svg>

    <svg className="room-shelf" viewBox="0 0 330 260">
      <Clock />
      {BOOKS.map(([fill, w, h], i) => {
        const x = 128 + BOOKS.slice(0, i).reduce((sum, b) => sum + b[1] + 2, 0);
        return (
          <g key={fill}>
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

    <svg className="room-lamp" viewBox="0 0 180 300">
      <defs>
        <linearGradient id="o-beam" x2="0" y2="1">
          <stop stopColor="#fff1b8" stopOpacity=".85" />
          <stop offset="1" stopColor="#fff1b8" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M92 84 L168 122 L176 290 H34 Z" fill="url(#o-beam)" />
      <ellipse cx="56" cy="288" rx="50" ry="10" fill="#4b2a0e" opacity=".3" />
      <path d="M54 280 L24 168 L104 74" fill="none" stroke="#1b2340" strokeWidth="8" strokeLinejoin="round" />
      <circle cx="24" cy="168" r="9" fill="#ffd23f" />
      <path d="M14 280 a40 12 0 0 1 80 0 Z" fill="#1b2340" />
      <path d="M94 58 C120 48 156 62 172 116 L84 92 C80 78 84 64 94 58 Z" fill="#ffd23f" />
      <path d="M84 92 L172 116 L170 122 L83 98 Z" fill="#d99f12" />
    </svg>

    <svg className="room-plant" viewBox="0 0 150 300">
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
    </svg>

    <svg className="room-notes" viewBox="0 0 170 62">
      <path d="M26 12 H150 L166 54 H8 Z" fill="#4b2a0e" opacity=".25" transform="translate(3 6)" />
      <path d="M26 8 H150 L166 50 H8 Z" fill="#fff" />
      <path d="M38 18 H138 M34 28 H142 M30 38 H108" stroke="#9db7e8" strokeWidth="3" />
      <path d="M120 44 L160 14" stroke="#c22a1c" strokeWidth="6" strokeLinecap="round" />
      <path d="M120 44 L126 39.500" stroke="#1b2340" strokeWidth="6" strokeLinecap="round" />
    </svg>

    <svg className="room-keys" viewBox="0 0 430 84">
      <path d="M36 8 H314 L336 80 H8 Z" fill="#4b2a0e" opacity=".28" transform="translate(4 5)" />
      <path d="M34 2 H312 L334 72 V77 H8 V72 Z" fill="#c4cedf" />
      <path d="M34 2 H312 L334 72 H8 Z" fill="#eef2f9" />
      {KEYS.map(([y, h, inset, n]) => {
        const w = (342 - inset * 2 + 4) / n;
        return Array.from({ length: n }, (_, i) => <rect key={`${y}-${i}`} x={inset + i * w} y={y} width={w - 4} height={h} rx="2.500" fill={y === 53 && i > 2 && i < 8 ? "#dfe7f4" : "#fff"} stroke="#b9c5da" />);
      })}
      <ellipse cx="392" cy="50" rx="27" ry="27" fill="#4b2a0e" opacity=".28" />
      <path d="M366 42 a24 32 0 0 1 48 0 V52 a24 22 0 0 1 -48 0 Z" fill="#f7f9fd" stroke="#b9c5da" />
      <path d="M390 12 V34" stroke="#b9c5da" strokeWidth="2" />
      <path d="M390 19 V29" stroke="#5a6785" strokeWidth="5" strokeLinecap="round" />
    </svg>

    <svg className="room-mug" viewBox="0 0 74 104">
      <path className="steam" d="M26 36 C18 26 34 20 26 8" />
      <path className="steam" d="M40 36 C32 26 48 20 40 8" />
      <ellipse cx="38" cy="96" rx="32" ry="7" fill="#4b2a0e" opacity=".32" />
      <path d="M54 58 C76 54 76 84 52 82" fill="none" stroke="#1d4ff0" strokeWidth="7" />
      <path d="M8 48 H58 V86 a12 10 0 0 1 -12 10 H20 a12 10 0 0 1 -12 -10 Z" fill="#1d4ff0" />
      <path d="M42 48 H58 V86 a12 10 0 0 1 -12 10 H40 Z" fill="#1338b8" />
      <ellipse cx="33" cy="48" rx="25" ry="7" fill="#dfe8ff" />
      <ellipse cx="33" cy="49" rx="20" ry="4.500" fill="#4a2614" />
    </svg>
  </div>
);

export default OfficeRoom;
