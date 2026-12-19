export function Plane() {
  return (
    <svg className="plane" viewBox="0 0 340 120" fill="none" aria-hidden="true">
      <path
        d="M5 91C79 133 184 32 131 29C73 26 126 151 245 62"
        stroke="#7190ef"
        strokeWidth="2"
        strokeDasharray="5 7"
        strokeLinecap="round"
      />
      <g stroke="#2552d7" strokeWidth="2" strokeLinejoin="round">
        <path d="M218 38L323 9L277 96L258 62Z" fill="#608aff" />
        <path d="M258 62L323 9L248 52L246 80Z" fill="#c1d5ff" />
        <path d="M246 80L265 74L258 62Z" fill="#244fc8" />
        <path d="M218 38L323 9L248 52Z" fill="#97baff" />
      </g>
    </svg>
  );
}
export function Paper() {
  return (
    <svg
      width="160"
      height="132"
      viewBox="0 0 160 132"
      fill="none"
      aria-hidden="true"
    >
      <ellipse cx="80" cy="114" rx="55" ry="6" fill="#e5ebfa" />
      <g strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
        <rect
          x="39"
          y="23"
          width="66"
          height="84"
          rx="9"
          transform="rotate(-13 72 65)"
          stroke="#94b2ff"
          fill="#d6e4ff"
        />
        <g transform="rotate(9 86 66)">
          <rect
            x="53"
            y="19"
            width="68"
            height="91"
            rx="9"
            stroke="#6389ef"
            fill="white"
          />
          <path d="M68 38H92" stroke="#4774f1" strokeWidth="5" />
          <path d="M68 51H105M68 60H97" stroke="#c1d2fb" strokeWidth="4" />
          <path
            d="M68 75l3 3 5-6M68 89l3 3 5-6"
            stroke="#4774f1"
            strokeWidth="3"
          />
          <path d="M84 76H104M84 90H98" stroke="#aac1fa" strokeWidth="4" />
        </g>
        <path
          d="M123 5Q124 23 142 24Q124 26 123 43Q120 26 104 24Q120 22 123 5Z"
          fill="#4b77ff"
          stroke="#3864e9"
        />
        <path
          d="M25 65Q26 76 36 77Q26 78 25 89Q24 78 14 77Q24 76 25 65Z"
          fill="#ffd467"
          stroke="#e6a739"
        />
        <path
          d="M30 23l-6-8M23 30l-10-3M138 78l7-4"
          stroke="#85a6ff"
          strokeWidth="3"
        />
      </g>
    </svg>
  );
}
