import React, { memo, useId, useState } from "react";

/**
 * Reusable Cute SVG Yarn Character (with bow, rosy cheeks, blinking eyes)
 */
export const YarnCharacterSVG = memo(({ className = "w-16 h-16", color = "#FFD6E4" }) => {
  const clipId = useId();

  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx="60" cy="60" r="36" />
        </clipPath>
      </defs>

      {/* Soft ground shadow */}
      <ellipse
        cx="60"
        cy="108"
        rx="24"
        ry="5"
        fill="#E5B8C6"
        className="animate-yarn-shadow"
      />

      {/* Bouncing Body Group */}
      <g className="animate-yarn-float">
        {/* Wavy trailing yarn thread */}
        <path
          d="M28 76 C14 78, 12 92, 4 88"
          stroke="#F4A7BF"
          strokeWidth="4"
          strokeLinecap="round"
        />

        {/* Little stubby feet */}
        <ellipse cx="47" cy="94" rx="7" ry="4.5" fill="#F4A7BF" stroke="#5E4548" strokeWidth="2.2" />
        <ellipse cx="73" cy="94" rx="7" ry="4.5" fill="#F4A7BF" stroke="#5E4548" strokeWidth="2.2" />

        {/* Main Yarn Ball */}
        <circle cx="60" cy="60" r="36" fill={color} stroke="#5E4548" strokeWidth="2.5" />

        {/* Yarn Strand Texture Lines (clipped inside circle) */}
        <g clipPath={`url(#${clipId})`} stroke="#F2A9C0" strokeWidth="2.2" strokeLinecap="round" opacity="0.85">
          <path d="M22 44 C42 34, 72 34, 98 48" />
          <path d="M20 58 C44 46, 76 48, 100 62" />
          <path d="M26 78 C46 66, 74 70, 96 82" />
          <path d="M40 22 C30 46, 32 76, 48 98" />
          <path d="M80 22 C90 48, 86 76, 72 98" />
        </g>

        {/* Cute Pastel Ribbon Bow on Top */}
        <g transform="translate(60, 23)">
          <path
            d="M0 0 C-10 -9, -18 -2, -13 6 C-9 10, -2 4, 0 2 Z"
            fill="#FFF0F5"
            stroke="#5E4548"
            strokeWidth="2"
          />
          <path
            d="M0 0 C10 -9, 18 -2, 13 6 C9 10, 2 4, 0 2 Z"
            fill="#FFF0F5"
            stroke="#5E4548"
            strokeWidth="2"
          />
          <circle cx="0" cy="1" r="3.5" fill="#FF9EBB" stroke="#5E4548" strokeWidth="2" />
        </g>

        {/* Kawaii Face */}
        {/* Eyes (with gentle blink) */}
        <g className="animate-yarn-blink">
          <circle cx="48" cy="60" r="4" fill="#5E4548" />
          <circle cx="46.8" cy="58.5" r="1.4" fill="#FFFFFF" />
          <circle cx="72" cy="60" r="4" fill="#5E4548" />
          <circle cx="70.8" cy="58.5" r="1.4" fill="#FFFFFF" />
        </g>

        {/* Rosy Cheeks */}
        <ellipse cx="39" cy="66" rx="5.5" ry="3.2" fill="#FF9EB8" opacity="0.7" />
        <ellipse cx="81" cy="66" rx="5.5" ry="3.2" fill="#FF9EB8" opacity="0.7" />

        {/* Tiny Cat-Smile ("w") */}
        <path
          d="M55 65 Q57.5 68.5 60 65 Q62.5 68.5 65 65"
          stroke="#5E4548"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
});

/**
 * 1. Floating Corner Companion (clicks to scroll to top, talks on hover)
 */
export const FloatingYarnCompanion = memo(() => {
  const messages = ["handmade w/ love ♡", "softest yarn ~", "back to top? ↑"];
  const [msgIndex, setMsgIndex] = useState(0);

  const handleClick = () => {
    setMsgIndex((prev) => (prev + 1) % messages.length);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label="Scroll to top"
      className="group fixed bottom-5 right-5 z-40 flex flex-col items-end focus:outline-none"
    >
      {/* Cute Speech Pill */}
      <span className="mb-1 mr-1 rounded-full bg-white/95 backdrop-blur-sm border border-pink-200 px-3 py-1 text-[11px] font-medium text-[#7A545B] shadow-sm opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 pointer-events-none">
        {messages[msgIndex]}
      </span>

      {/* Character */}
      <div className="transition-transform duration-300 group-hover:scale-110 active:scale-95 drop-shadow-[0_6px_12px_rgba(244,167,191,0.35)]">
        <YarnCharacterSVG className="w-16 h-16 sm:w-20 sm:h-20" />
      </div>
    </button>
  );
});

/**
 * 2. Animated Stitched Divider with a Tiny Rolling Yarn Ball
 */
export const RollingYarnDivider = memo(() => (
  <div
    className="relative w-full h-12 overflow-hidden flex items-center select-none pointer-events-none my-2"
    aria-hidden="true"
  >
    {/* Dashed "stitch" thread */}
    <div className="w-full border-t-2 border-dashed border-pink-200/80" />

    {/* Tiny rolling yarn ball */}
    <div className="absolute left-0 top-1/2 -translate-y-1/2 animate-yarn-stroll">
      <svg viewBox="0 0 40 40" className="w-8 h-8 drop-shadow-sm">
        <circle cx="20" cy="20" r="16" fill="#FFE6EE" stroke="#7A545B" strokeWidth="1.8" />
        <path d="M8 15 C16 11, 26 12, 33 17" stroke="#F4A7BF" strokeWidth="1.8" fill="none" />
        <path d="M7 23 C17 18, 27 21, 34 26" stroke="#F4A7BF" strokeWidth="1.8" fill="none" />
        <circle cx="15" cy="19" r="1.8" fill="#5E4548" />
        <circle cx="25" cy="19" r="1.8" fill="#5E4548" />
        <circle cx="12" cy="22" r="2" fill="#FF9EB8" opacity="0.65" />
        <circle cx="28" cy="22" r="2" fill="#FF9EB8" opacity="0.65" />
      </svg>
    </div>
  </div>
));