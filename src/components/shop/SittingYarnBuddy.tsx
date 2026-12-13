import React, { memo, useId, useState } from "react";
import { cn } from "@/lib/utils";

export type YarnPalette = "strawberry" | "butter" | "lavender" | "peach";

interface SittingYarnBuddyProps {
  palette?: YarnPalette;
  position?: "left" | "center" | "right";
  bubbleText?: string;
  className?: string;
}

const PALETTES: Record<
  YarnPalette,
  { body: string; strand: string; bow: string; cheek: string; shoe: string }
> = {
  strawberry: {
    body: "#FFD6E4",
    strand: "#F3A3BE",
    bow: "#FFF4F8",
    cheek: "#FF9AB7",
    shoe: "#F4A7BF",
  },
  butter: {
    body: "#FFF0C2",
    strand: "#EBD085",
    bow: "#FFFBF0",
    cheek: "#FFB0C4",
    shoe: "#F5CA82",
  },
  lavender: {
    body: "#EAE0FF",
    strand: "#C6B0F5",
    bow: "#F8F4FF",
    cheek: "#FFA8C8",
    shoe: "#C9B3F2",
  },
  peach: {
    body: "#FFE2D4",
    strand: "#F2B69B",
    bow: "#FFF5F0",
    cheek: "#FF9CB0",
    shoe: "#F5B59C",
  },
};

const POSITIONS = {
  left: "left-4",
  center: "left-1/2 -translate-x-1/2",
  right: "right-14", // Leaves room for top-right heart button!
};

export const SittingYarnBuddy = memo(
  ({
    palette = "strawberry",
    position = "left",
    bubbleText = "so cozy ♡",
    className,
  }: SittingYarnBuddyProps) => {
    const clipId = useId();
    const [hearts, setHearts] = useState(0);
    const p = PALETTES[palette];

    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setHearts((h) => h + 1);
        }}
        aria-label="Cute sitting yarn character"
        className={cn(
          "group/sitter absolute -top-[50px] z-40 flex flex-col items-center focus:outline-none cursor-pointer select-none",
          POSITIONS[position],
          className
        )}
      >
        {/* Heart pop on click */}
        {hearts > 0 && (
          <span
            key={hearts}
            className="animate-heart-pop pointer-events-none absolute -top-4 text-xs font-bold text-[#FF7DA8]"
          >
            ♡ ✦
          </span>
        )}

        {/* Cute hover speech bubble */}
        <span className="pointer-events-none mb-0.5 rounded-full bg-white/95 backdrop-blur-sm border border-pink-200 px-2 py-0.5 text-[10px] font-semibold text-[#8A5A67] shadow-sm opacity-0 translate-y-1 group-hover/sitter:opacity-100 group-hover/sitter:translate-y-0 transition-all duration-300 whitespace-nowrap">
          {bubbleText}
        </span>

        {/* Sitting SVG: y=56 aligns right onto the card's top border so legs dangle over! */}
        <svg
          viewBox="0 0 110 82"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-[74px] h-[56px] sm:w-[82px] sm:h-[62px] drop-shadow-[0_4px_8px_rgba(232,162,184,0.3)] transition-transform duration-300 group-hover/sitter:scale-105"
          aria-hidden="true"
        >
          <defs>
            <clipPath id={clipId}>
              <circle cx="55" cy="36" r="23" />
            </clipPath>
          </defs>

          {/* Dangling Left Leg (swings gently over card top edge) */}
          <g className="animate-leg-left">
            <path
              d="M44 55 C42 63, 40 69, 41 73"
              stroke={p.body}
              strokeWidth="7.5"
              strokeLinecap="round"
            />
            <path
              d="M44 55 C42 63, 40 69, 41 73"
              stroke="#5C4346"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
            {/* Tiny sock/foot */}
            <ellipse
              cx="40.5"
              cy="74"
              rx="5.2"
              ry="3.6"
              fill={p.shoe}
              stroke="#5C4346"
              strokeWidth="2"
            />
          </g>

          {/* Dangling Right Leg (swings opposite to left leg) */}
          <g className="animate-leg-right">
            <path
              d="M66 55 C68 63, 70 69, 69 73"
              stroke={p.body}
              strokeWidth="7.5"
              strokeLinecap="round"
            />
            <path
              d="M66 55 C68 63, 70 69, 69 73"
              stroke="#5C4346"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
            {/* Tiny sock/foot */}
            <ellipse
              cx="69.5"
              cy="74"
              rx="5.2"
              ry="3.6"
              fill={p.shoe}
              stroke="#5C4346"
              strokeWidth="2"
            />
          </g>

          {/* Sitting Chubby Yarn Body */}
          <g className="animate-sit-breath">
            {/* Soft little loose yarn tail */}
            <path
              d="M34 46 C23 47, 21 55, 14 52"
              stroke={p.strand}
              strokeWidth="3"
              strokeLinecap="round"
            />

            {/* Main Yarn Ball */}
            <circle
              cx="55"
              cy="36"
              r="23"
              fill={p.body}
              stroke="#5C4346"
              strokeWidth="2.2"
            />

            {/* Yarn Strand Lines */}
            <g
              clipPath={`url(#${clipId})`}
              stroke={p.strand}
              strokeWidth="1.9"
              strokeLinecap="round"
              opacity="0.85"
            >
              <path d="M30 27 C45 20, 65 20, 80 28" />
              <path d="M30 39 C46 31, 66 32, 80 41" />
              <path d="M43 12 C36 28, 38 44, 48 60" />
              <path d="M67 12 C74 28, 72 44, 62 60" />
            </g>

            {/* Cute Ribbon Bow on Head */}
            <g transform="translate(55, 13)">
              <path
                d="M0 0 C-7 -6, -13 -1, -9 4 C-6 7, -2 2.5, 0 1 Z"
                fill={p.bow}
                stroke="#5C4346"
                strokeWidth="1.7"
              />
              <path
                d="M0 0 C7 -6, 13 -1, 9 4 C6 7, 2 2.5, 0 1 Z"
                fill={p.bow}
                stroke="#5C4346"
                strokeWidth="1.7"
              />
              <circle
                cx="0"
                cy="1"
                r="2.4"
                fill={p.cheek}
                stroke="#5C4346"
                strokeWidth="1.7"
              />
            </g>

            {/* Blinking Kawaii Eyes */}
            <g className="animate-yarn-blink">
              <circle cx="46.5" cy="36" r="2.8" fill="#5C4346" />
              <circle cx="45.6" cy="35" r="1" fill="#FFFFFF" />
              <circle cx="63.5" cy="36" r="2.8" fill="#5C4346" />
              <circle cx="62.6" cy="35" r="1" fill="#FFFFFF" />
            </g>

            {/* Rosy Cheeks */}
            <ellipse cx="39.5" cy="40" rx="3.8" ry="2.2" fill={p.cheek} opacity="0.72" />
            <ellipse cx="70.5" cy="40" rx="3.8" ry="2.2" fill={p.cheek} opacity="0.72" />

            {/* Happy "w" Smile */}
            <path
              d="M51.5 39.5 Q53.2 42 55 39.5 Q56.8 42 58.5 39.5"
              stroke="#5C4346"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </g>

          {/* Little Hands Gripping / Resting on the Card Edge */}
          <ellipse
            cx="37"
            cy="55.5"
            rx="5.2"
            ry="3.6"
            fill={p.body}
            stroke="#5C4346"
            strokeWidth="2"
          />
          <ellipse
            cx="73"
            cy="55.5"
            rx="5.2"
            ry="3.6"
            fill={p.body}
            stroke="#5C4346"
            strokeWidth="2"
          />
        </svg>
      </button>
    );
  }
);