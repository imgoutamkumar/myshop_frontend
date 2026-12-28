import { useEffect, useState } from "react";

const BOOP_MESSAGES = [
  "Hehe, that tickles! Still lost though ♡",
  "Oops, tangled another stitch!",
  "Tap me again, or let's head back home ✿",
  "Rolling back to the boutique soon...",
];

const CuteYarn404 = () => {
  const [boopCount, setBoopCount] = useState(0);
  const [isBooped, setIsBooped] = useState(false);

  useEffect(() => {
    if (!isBooped) return;
    const t = setTimeout(() => setIsBooped(false), 1100);
    return () => clearTimeout(t);
  }, [isBooped]);

  const handleBoop = () => {
    setBoopCount((c) => c + 1);
    setIsBooped(true);
  };

  const bubbleText =
    boopCount === 0
      ? null
      : BOOP_MESSAGES[(boopCount - 1) % BOOP_MESSAGES.length];

  return (
    <div className="relative flex flex-col items-center select-none">
      <style>{`
        @keyframes yarnHop {
          0%, 100% { transform: translateY(0) rotate(-3deg) scale(1, 1); }
          18% { transform: translateY(3px) rotate(-1deg) scale(1.05, 0.94); }
          50% { transform: translateY(-13px) rotate(4deg) scale(0.97, 1.04); }
          82% { transform: translateY(2px) rotate(-2deg) scale(1.03, 0.96); }
        }
        @keyframes yarnBoopJump {
          0% { transform: translateY(0) scale(1); }
          25% { transform: translateY(-20px) rotate(-10deg) scale(1.08); }
          55% { transform: translateY(-10px) rotate(8deg) scale(1.03); }
          100% { transform: translateY(0) rotate(0deg) scale(1); }
        }
        @keyframes yarnShadow {
          0%, 100% { transform: scaleX(1); opacity: 0.34; }
          50% { transform: scaleX(0.76); opacity: 0.16; }
        }
        @keyframes yarnBlink {
          0%, 92%, 100% { transform: scaleY(1); }
          96% { transform: scaleY(0.1); }
        }
        @keyframes threadWave {
          0% { stroke-dashoffset: 0; }
          100% { stroke-dashoffset: -48; }
        }
        @keyframes floatHeart {
          0%, 100% { transform: translateY(0px) scale(0.95); opacity: 0.75; }
          50% { transform: translateY(-7px) scale(1.08); opacity: 1; }
        }
        @keyframes digitFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-5px); }
        }
        .yarn-hop {
          animation: yarnHop 2.8s ease-in-out infinite;
          transform-origin: center bottom;
        }
        .yarn-boop {
          animation: yarnBoopJump 0.65s cubic-bezier(0.22, 1, 0.36, 1);
          transform-origin: center bottom;
        }
        .yarn-shadow {
          animation: yarnShadow 2.8s ease-in-out infinite;
          transform-origin: center;
        }
        .yarn-eye {
          animation: yarnBlink 4.2s ease-in-out infinite;
          transform-origin: center;
          transform-box: fill-box;
        }
        .yarn-thread-flow {
          animation: threadWave 2.4s linear infinite;
        }
        .yarn-float-slow {
          animation: floatHeart 3.2s ease-in-out infinite;
        }
        .yarn-digit-left {
          animation: digitFloat 3.6s ease-in-out infinite;
        }
        .yarn-digit-right {
          animation: digitFloat 3.6s ease-in-out 0.6s infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .yarn-hop, .yarn-boop, .yarn-shadow, .yarn-eye,
          .yarn-thread-flow, .yarn-float-slow, .yarn-digit-left, .yarn-digit-right {
            animation: none !important;
          }
        }
      `}</style>

      {/* Playful Reaction Bubble (appears on tap) */}
      <div className="h-7 flex items-center justify-center mb-1">
        {bubbleText ? (
          <span
            key={boopCount}
            className="inline-flex items-center px-3 py-1 rounded-full bg-[#46242E] text-[#FFF5F8] text-[11px] font-bold shadow-sm animate-in fade-in zoom-in-95 duration-200"
          >
            {bubbleText}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-[#F8D7E3] border border-[#E3A6BA] text-[10px] font-bold uppercase tracking-widest text-[#9E385A]">
            ✿ tap the yarn buddy
          </span>
        )}
      </div>

      {/* Interactive 4 - [Yarn Buddy] - 4 Stage */}
      <button
        type="button"
        onClick={handleBoop}
        aria-label="Cute yarn ball animation — tap to bounce"
        className="group relative w-full max-w-[330px] sm:max-w-[380px] focus:outline-none cursor-pointer"
      >
        <svg
          viewBox="0 0 380 205"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-auto overflow-visible"
        >
          <defs>
            <radialGradient id="yarnBallGrad" cx="38%" cy="30%" r="68%">
              <stop offset="0%" stopColor="#F2A3BE" />
              <stop offset="52%" stopColor="#D46087" />
              <stop offset="100%" stopColor="#942C51" />
            </radialGradient>

            <linearGradient id="digitGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#6B2B41" />
              <stop offset="100%" stopColor="#3E1D27" />
            </linearGradient>

            <linearGradient id="needleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FCE7EE" />
              <stop offset="100%" stopColor="#D8A7B8" />
            </linearGradient>
          </defs>

          {/* Ambient Floating Sparkles & Hearts */}
          <g className="yarn-float-slow">
            <path
              d="M116 32 C116 28 122 28 122 32 C122 28 128 28 128 32 C128 36 122 40 122 42 C122 40 116 36 116 32 Z"
              fill={isBooped ? "#D64B76" : "#E587A7"}
            />
            <circle cx="268" cy="36" r="3.5" fill="#F2BE66" />
            <path
              d="M278 55 L280 60 L285 62 L280 64 L278 69 L276 64 L271 62 L276 60 Z"
              fill="#C8557A"
              opacity="0.8"
            />
            <circle cx="102" cy="58" r="2.5" fill="#C8557A" opacity="0.65" />
          </g>

          {/* Unraveling Wavy Yarn Trail across the bottom */}
          <path
            d="M22 172 C58 156, 86 190, 130 176 C162 166, 186 154, 212 168 C242 184, 274 156, 306 172 C324 181, 344 176, 358 164"
            stroke="#DF8CA8"
            strokeWidth="5"
            strokeLinecap="round"
            opacity="0.45"
          />
          <path
            d="M22 172 C58 156, 86 190, 130 176 C162 166, 186 154, 212 168 C242 184, 274 156, 306 172 C324 181, 344 176, 358 164"
            stroke="#B8436A"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray="10 6"
            className="yarn-thread-flow"
          />
          {/* Cute Curly Loose Tail End */}
          <path
            d="M358 164 C368 155, 360 144, 351 151 C345 156, 352 167, 364 166"
            stroke="#B8436A"
            strokeWidth="3.2"
            strokeLinecap="round"
            fill="none"
          />

          {/* Left '4' */}
          <g className="yarn-digit-left">
            <text
              x="62"
              y="144"
              textAnchor="middle"
              fill="url(#digitGrad)"
              fontFamily="Georgia, 'Times New Roman', serif"
              fontWeight="700"
              fontSize="106"
              style={{ filter: "drop-shadow(0 8px 14px rgba(116,32,62,0.18))" }}
            >
              4
            </text>
          </g>

          {/* Right '4' */}
          <g className="yarn-digit-right">
            <text
              x="318"
              y="144"
              textAnchor="middle"
              fill="url(#digitGrad)"
              fontFamily="Georgia, 'Times New Roman', serif"
              fontWeight="700"
              fontSize="106"
              style={{ filter: "drop-shadow(0 8px 14px rgba(116,32,62,0.18))" }}
            >
              4
            </text>
          </g>

          {/* Ground Contact Shadow under the Yarn Ball */}
          <ellipse
            cx="190"
            cy="168"
            rx="46"
            ry="9"
            fill="#6E2841"
            className="yarn-shadow"
          />

          {/* CENTER '0': Cute Animated Yarn Ball Buddy */}
          <g className={isBooped ? "yarn-boop" : "yarn-hop"}>
            {/* Crossed Knitting Needles tucked playfully behind */}
            <g opacity="0.92">
              <line
                x1="142"
                y1="50"
                x2="244"
                y2="132"
                stroke="url(#needleGrad)"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <circle
                cx="140"
                cy="48"
                r="7.5"
                fill="#46242E"
                stroke="#FFE6EE"
                strokeWidth="2"
              />

              <line
                x1="238"
                y1="50"
                x2="136"
                y2="132"
                stroke="url(#needleGrad)"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <circle
                cx="240"
                cy="48"
                r="7.5"
                fill="#C8557A"
                stroke="#FFE6EE"
                strokeWidth="2"
              />
            </g>

            {/* Main Yarn Ball Body */}
            <circle
              cx="190"
              cy="104"
              r="54"
              fill="url(#yarnBallGrad)"
              stroke="#6B223C"
              strokeWidth="2.5"
            />

            {/* Woven Yarn Strand Arcs */}
            <g stroke="#7A2141" strokeWidth="2.2" strokeLinecap="round" opacity="0.38">
              <path d="M144 82 C164 62, 206 60, 236 82" />
              <path d="M138 100 C166 78, 214 78, 242 100" />
              <path d="M142 122 C166 138, 210 140, 236 122" />
              <path d="M158 58 C148 92, 154 128, 174 152" />
              <path d="M222 58 C232 92, 226 128, 206 152" />
            </g>

            {/* Soft Top-Left Highlight */}
            <ellipse
              cx="170"
              cy="76"
              rx="15"
              ry="7"
              transform="rotate(-24 170 76)"
              fill="#FFF5F8"
              opacity="0.32"
            />

            {/* Cute Little Blush Cheeks */}
            <ellipse cx="163" cy="113" rx="8.5" ry="5" fill="#FFABC4" opacity="0.7" />
            <ellipse cx="217" cy="113" rx="8.5" ry="5" fill="#FFABC4" opacity="0.7" />

            {/* Kawaii Face (Blinking normally, Happy `^ ^` when booped!) */}
            {isBooped ? (
              <g stroke="#3B1A24" strokeWidth="3.2" strokeLinecap="round" fill="none">
                <path d="M167 104 Q173 96 179 104" />
                <path d="M201 104 Q207 96 213 104" />
                <path d="M184 114 Q190 122 196 114" />
              </g>
            ) : (
              <g>
                {/* Left Eye */}
                <g className="yarn-eye">
                  <circle cx="173" cy="102" r="5.2" fill="#32151E" />
                  <circle cx="171.2" cy="100" r="1.8" fill="#FFF8FA" />
                </g>
                {/* Right Eye */}
                <g className="yarn-eye">
                  <circle cx="207" cy="102" r="5.2" fill="#32151E" />
                  <circle cx="205.2" cy="100" r="1.8" fill="#FFF8FA" />
                </g>
                {/* Cute 'w' / tiny smile */}
                <path
                  d="M184 113 Q187 117 190 113 Q193 117 196 113"
                  stroke="#32151E"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              </g>
            )}

            {/* Tiny Attached Thread Connecting Ball to Floor Trail */}
            <path
              d="M214 152 C220 162, 214 167, 210 167"
              stroke="#942C51"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </g>
        </svg>
      </button>
    </div>
  );
};

export default CuteYarn404;