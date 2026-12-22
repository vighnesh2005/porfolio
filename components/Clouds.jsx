import React from "react";

const STEPS = [[0, 0, 62, 7], [6, -7, 48, 8], [12, -14, 32, 8], [18, -20, 18, 7], [38, -11, 14, 6]];
const TONES = ["#8cc4ff", "#d6ebff", "#ffffff"];

// The pixel clouds from the education street, drifting through other sections too.
// Each cloud is [left %, top %, width px, drift seconds].
const Clouds = ({ at }) => (
  <div className="pixel-clouds" aria-hidden="true">
    {at.map(([left, top, width, time]) => (
      <svg key={`${left}-${top}`} viewBox="0 -26 64 34" shapeRendering="crispEdges" style={{ left: `${left}%`, top: `${top}%`, width, animationDuration: `${time}s` }}>
        {TONES.map((fill, n) => STEPS.map(([x, y, w, h], i) => <rect key={`${n}-${i}`} x={x + n} y={y - n * 1.5} width={w - n * 2} height={h} fill={fill} />))}
      </svg>
    ))}
  </div>
);

export default Clouds;
