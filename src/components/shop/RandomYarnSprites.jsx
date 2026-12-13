import React, { memo, useEffect, useId, useRef, useState } from "react";

const PALETTES = {
  strawberry: { body: "#FFD6E4", strand: "#F4A4BF", bow: "#FFF2F6", accent: "#FF9EB8" },
  butter: { body: "#FFF0C2", strand: "#EED082", bow: "#FFF9E6", accent: "#FFB3C6" },
  lavender: { body: "#EAE0FF", strand: "#C8B3F5", bow: "#F7F3FF", accent: "#FFA8C5" },
  matcha: { body: "#E3F6E8", strand: "#AEDBB9", bow: "#F4FCF6", accent: "#FFA8BE" },
};

const ACTIONS = [
  { id: "wave", bubble: "hi cutiee ♡" },
  { id: "crochet", bubble: "stitching~" },
  { id: "nap", bubble: "cozy nap..." },
  { id: "sparkle", bubble: "so soft! ✦" },
];

/**
 * Cute Korean-style Yarn Character with 4 Animated Moods
 */
const MiniYarnSpriteSVG = memo(({ paletteKey = "strawberry", action = "wave" }) => {
  const clipId = useId();
  const p = PALETTES[paletteKey] || PALETTES.strawberry;

  return (
    <svg
      viewBox="0 0 110 84"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-[82px] h-[64px] sm:w-[96px] sm:h-[74px] drop-shadow-[0_6px_12px_rgba(232,162,184,0.28)]"
      aria-hidden="true"
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx="55" cy="52" r="27" />
        </clipPath>
      </defs>

      {/* Main Round Yarn Body */}
      <circle cx="55" cy="52" r="27" fill={p.body} stroke="#5C4346" strokeWidth="2.3" />

      {/* Yarn Texture Strands */}
      <g clipPath={`url(#${clipId})`} stroke={p.strand} strokeWidth="2" strokeLinecap="round" opacity="0.85">
        <path d="M26 40 C42 32, 66 32, 84 42" />
        <path d="M26 54 C44 45, 68 46, 84 56" />
        <path d="M40 24 C32 42, 34 62, 46 80" />
        <path d="M70 24 C78 42, 76 62, 64 80" />
      </g>

      {/* Tiny Pastel Bow */}
      <g transform="translate(55, 24)">
        <path d="M0 0 C-8 -7, -14 -1, -10 5 C-7 8, -2 3, 0 1 Z" fill={p.bow} stroke="#5C4346" strokeWidth="1.8" />
        <path d="M0 0 C8 -7, 14 -1, 10 5 C7 8, 2 3, 0 1 Z" fill={p.bow} stroke="#5C4346" strokeWidth="1.8" />
        <circle cx="0" cy="1" r="2.8" fill={p.accent} stroke="#5C4346" strokeWidth="1.8" />
      </g>

      {/* Facial Expressions per Action */}
      {action === "nap" ? (
        <>
          {/* Sleeping curved eyes */}
          <path d="M42 52 Q45.5 55.5 49 52" stroke="#5C4346" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M61 52 Q64.5 55.5 68 52" stroke="#5C4346" strokeWidth="2.1" strokeLinecap="round" />
          <circle cx="55" cy="57" r="1.8" fill="#5C4346" />
          {/* Floating zZz */}
          <text x="80" y="34" fill="#B97B90" fontSize="11" fontWeight="700" className="animate-zzz">
            z
          </text>
          <text
            x="88"
            y="24"
            fill="#D495AB"
            fontSize="9"
            fontWeight="700"
            className="animate-zzz"
            style={{ animationDelay: "0.7s" }}
          >
            z
          </text>
        </>
      ) : action === "sparkle" ? (
        <>
          {/* Happy ^ ^ eyes */}
          <path d="M42 53 Q45.5 48 49 53" stroke="#5C4346" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M61 53 Q64.5 48 68 53" stroke="#5C4346" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M51 57 Q55 61 59 57" stroke="#5C4346" strokeWidth="2" strokeLinecap="round" />
          {/* Little twinkling sparkles */}
          <path d="M22 28 Q22 33 27 33 Q22 33 22 38 Q22 33 17 33 Q22 33 22 28 Z" fill="#F5B841" className="animate-sparkle" />
          <path d="M89 26 Q89 30 93 30 Q89 30 89 34 Q89 30 85 30 Q89 30 89 26 Z" fill="#FF8EB0" className="animate-sparkle" />
        </>
      ) : (
        <>
          {/* Shiny Blinking Eyes */}
          <g className="animate-yarn-blink">
            <circle cx="45.5" cy="51.5" r="3.2" fill="#5C4346" />
            <circle cx="44.5" cy="50.3" r="1.1" fill="#FFFFFF" />
            <circle cx="64.5" cy="51.5" r="3.2" fill="#5C4346" />
            <circle cx="63.5" cy="50.3" r="1.1" fill="#FFFFFF" />
          </g>
          {/* Cat smile */}
          <path d="M51 56 Q53 59 55 56 Q57 59 59 56" stroke="#5C4346" strokeWidth="2" strokeLinecap="round" />
        </>
      )}

      {/* Rosy Cheeks */}
      <ellipse cx="37.5" cy="56" rx="4.2" ry="2.5" fill={p.accent} opacity="0.7" />
      <ellipse cx="72.5" cy="56" rx="4.2" ry="2.5" fill={p.accent} opacity="0.7" />

      {/* Paws / Action Props Resting on Card Edge */}
      {action === "wave" ? (
        <>
          {/* Left paw gripping card */}
          <ellipse cx="38" cy="74" rx="6.5" ry="4.5" fill={p.body} stroke="#5C4346" strokeWidth="2.1" />
          {/* Right paw waving! */}
          <g className="animate-paw-wave">
            <ellipse cx="83" cy="52" rx="6.5" ry="5" transform="rotate(-25 83 52)" fill={p.body} stroke="#5C4346" strokeWidth="2.1" />
          </g>
        </>
      ) : action === "crochet" ? (
        <>
          <ellipse cx="40" cy="74" rx="6" ry="4.5" fill={p.body} stroke="#5C4346" strokeWidth="2.1" />
          <ellipse cx="70" cy="74" rx="6" ry="4.5" fill={p.body} stroke="#5C4346" strokeWidth="2.1" />
          {/* Tiny bobbing crochet hook & yarn loop */}
          <g className="animate-hook-bob">
            <line x1="74" y1="68" x2="94" y2="44" stroke="#E5A96D" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M94 44 C97 41, 93 38, 90 41" stroke="#E5A96D" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M84 56 C92 58, 96 66, 86 71" stroke="#FF8EB0" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        </>
      ) : (
        <>
          {/* Both paws resting neatly on the card border */}
          <ellipse cx="39" cy="74" rx="6.5" ry="4.5" fill={p.body} stroke="#5C4346" strokeWidth="2.1" />
          <ellipse cx="71" cy="74" rx="6.5" ry="4.5" fill={p.body} stroke="#5C4346" strokeWidth="2.1" />
        </>
      )}
    </svg>
  );
});

/**
 * 1. CardPeeker — Place inside any `relative` card or section wrapper.
 *    Randomly appears at different positions along the top edge, does a cute action,
 *    and pauses completely when scrolled off-screen.
 */
export const CardPeeker = memo(({ palette = "strawberry", initialDelay = 1200 }) => {
  const anchorRef = useRef(null);
  const [inView, setInView] = useState(false);
  const [visible, setVisible] = useState(false);
  const [leftPct, setLeftPct] = useState(74);
  const [actionIdx, setActionIdx] = useState(0);
  const [hearts, setHearts] = useState(0);

  // Pause timers when card is off-screen (huge performance win)
  useEffect(() => {
    const el = anchorRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Randomized peek-in / action / hide / relocate loop
  useEffect(() => {
    if (!inView) return;
    let timer;

    const showCharacter = () => {
      // Pick a safe random spot along the card top edge (10% to 78%)
      setLeftPct(Math.floor(10 + Math.random() * 68));
      setActionIdx(Math.floor(Math.random() * ACTIONS.length));
      setVisible(true);

      // Stay visible for 4.5s – 7.5s
      const stayMs = 4500 + Math.random() * 3000;
      timer = setTimeout(() => {
        setVisible(false);
        // Hide for 4s – 8.5s before popping up at a new spot
        const hideMs = 4000 + Math.random() * 4500;
        timer = setTimeout(showCharacter, hideMs);
      }, stayMs);
    };

    timer = setTimeout(showCharacter, initialDelay + Math.random() * 1500);
    return () => clearTimeout(timer);
  }, [inView, initialDelay]);

  const currentAction = ACTIONS[actionIdx];

  const handleTap = () => {
    setHearts((h) => h + 1);
    setActionIdx(3); // Switch to happy sparkle expression on click!
  };

  return (
    <div
      ref={anchorRef}
      className="pointer-events-none absolute -top-[58px] sm:-top-[66px] inset-x-0 h-[76px] z-20"
    >
      <div
        style={{ left: `${leftPct}%` }}
        className={`absolute bottom-0 transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
          visible
            ? "opacity-100 translate-y-2 scale-100"
            : "opacity-0 translate-y-7 scale-75 pointer-events-none"
        }`}
      >
        <button
          type="button"
          onClick={handleTap}
          aria-label="Cute yarn character"
          className={`group relative flex flex-col items-center focus:outline-none ${
            visible ? "pointer-events-auto cursor-pointer" : "pointer-events-none"
          }`}
        >
          {/* Floating Heart Burst on Tap */}
          {hearts > 0 && (
            <span
              key={hearts}
              className="animate-heart-pop pointer-events-none absolute -top-4 text-sm text-[#FF7DA8]"
            >
              ♡ ✦
            </span>
          )}

          {/* Tiny Korean Speech Pill */}
          <span className="mb-0.5 rounded-full bg-white/95 backdrop-blur-sm border border-pink-200 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-[#8A5A67] shadow-sm whitespace-nowrap transition-transform duration-300 group-hover:-translate-y-0.5">
            {currentAction.bubble}
          </span>

          <MiniYarnSpriteSVG paletteKey={palette} action={currentAction.id} />
        </button>
      </div>
    </div>
  );
});

/**
 * 2. RandomEdgePeeker — Periodically peeks in from a random left or right
 *    screen edge at a random vertical height, then ducks back out.
 */
export const RandomEdgePeeker = memo(() => {
  const [state, setState] = useState({
    visible: false,
    side: "right",
    topPct: 45,
    palette: "lavender",
  });

  useEffect(() => {
    const paletteKeys = Object.keys(PALETTES);
    let timer;

    const triggerPeek = () => {
      setState({
        visible: true,
        side: Math.random() > 0.5 ? "right" : "left",
        topPct: Math.floor(24 + Math.random() * 48), // 24% - 72% height
        palette: paletteKeys[Math.floor(Math.random() * paletteKeys.length)],
      });

      // Peek for 4.5s, then hide for 10s – 18s
      timer = setTimeout(() => {
        setState((prev) => ({ ...prev, visible: false }));
        timer = setTimeout(triggerPeek, 10000 + Math.random() * 8000);
      }, 4500);
    };

    timer = setTimeout(triggerPeek, 6000);
    return () => clearTimeout(timer);
  }, []);

  const isRight = state.side === "right";

  return (
    <div
      style={{ top: `${state.topPct}%` }}
      aria-hidden="true"
      className={`pointer-events-none fixed z-30 hidden sm:block transition-all duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
        isRight ? "right-0" : "left-0"
      } ${
        state.visible
          ? isRight
            ? "translate-x-4 -rotate-90 opacity-100"
            : "-translate-x-4 rotate-90 opacity-100"
          : isRight
          ? "translate-x-24 -rotate-90 opacity-0"
          : "-translate-x-24 rotate-90 opacity-0"
      }`}
    >
      <MiniYarnSpriteSVG paletteKey={state.palette} action="wave" />
    </div>
  );
});