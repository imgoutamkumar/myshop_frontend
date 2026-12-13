import React, { memo } from "react";

const AbstractCuteBackground = memo(() => {
  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none bg-[#FFFBFD]"
      aria-hidden="true"
    >
      {/* 1. Soft Pastel Mesh Base */}
      <div
        className="absolute inset-0 opacity-80"
        style={{
          backgroundImage: `
            radial-gradient(circle at 12% 18%, rgba(255, 214, 230, 0.55) 0%, transparent 45%),
            radial-gradient(circle at 86% 24%, rgba(255, 239, 204, 0.6) 0%, transparent 42%),
            radial-gradient(circle at 76% 78%, rgba(235, 224, 255, 0.5) 0%, transparent 46%),
            radial-gradient(circle at 18% 82%, rgba(220, 247, 236, 0.45) 0%, transparent 44%)
          `,
        }}
      />

      {/* 2. Organic Gently Drifting Pastel Blobs */}
      <div className="animate-blob-a absolute -top-28 -left-24 w-[28rem] h-[28rem] rounded-[42%_58%_64%_36%/45%_42%_58%_55%] bg-[#FFE0EC]/55 blur-3xl" />
      <div className="animate-blob-b absolute top-[30%] -right-28 w-[26rem] h-[26rem] rounded-[58%_42%_38%_62%/52%_60%_40%_48%] bg-[#FFF1CE]/60 blur-3xl" />
      <div className="animate-blob-a absolute -bottom-24 left-[22%] w-[30rem] h-[24rem] rounded-[50%_50%_38%_62%/42%_55%_45%_58%] bg-[#EFE4FF]/50 blur-3xl" />

      {/* 3. Abstract Flowing Loose Yarn Threads & Cute Sparkles */}
      <svg
        className="absolute inset-0 w-full h-full opacity-75"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        {/* Smooth continuous pastel yarn ribbon (top-left to right) */}
        <path
          d="M-80 170 C 210 70, 420 290, 740 160 C 1020 45, 1210 260, 1520 130"
          stroke="#F7C5D8"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeDasharray="10 10"
          opacity="0.7"
        />

        {/* Delicate organic loop yarn line (lower section) */}
        <path
          d="M-60 690 C 240 580, 410 790, 680 680 C 820 620, 770 540, 710 565 C 655 588, 705 690, 880 715 C 1110 745, 1260 610, 1510 660"
          stroke="#E7CEFA"
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.65"
        />

        {/* Soft pastel organic abstract pebbles */}
        <path
          d="M1260 410 C1290 385, 1345 400, 1350 438 C1355 475, 1305 500, 1268 485 C1230 470, 1230 435, 1260 410 Z"
          fill="#FFEAF2"
          opacity="0.85"
        />
        <path
          d="M95 450 C125 430, 168 445, 165 480 C162 512, 118 525, 92 505 C66 485, 68 468, 95 450 Z"
          fill="#FFF4D9"
          opacity="0.9"
        />

        {/* Subtle 4-point Korean Aesthetic Sparkles */}
        <g className="animate-sparkle" style={{ transformOrigin: "210px 210px" }}>
          <path
            d="M210 198 Q210 210 222 210 Q210 210 210 222 Q210 210 198 210 Q210 210 210 198 Z"
            fill="#F4A7BF"
          />
        </g>
        <g
          className="animate-sparkle"
          style={{ transformOrigin: "1210px 230px", animationDelay: "1.4s" }}
        >
          <path
            d="M1210 220 Q1210 230 1220 230 Q1210 230 1210 240 Q1210 230 1200 230 Q1210 230 1210 220 Z"
            fill="#F5C97B"
          />
        </g>
        <g
          className="animate-sparkle"
          style={{ transformOrigin: "1120px 670px", animationDelay: "2.3s" }}
        >
          <path
            d="M1120 660 Q1120 670 1130 670 Q1120 670 1120 680 Q1120 670 1110 670 Q1120 670 1120 660 Z"
            fill="#C7A9F0"
          />
        </g>
      </svg>

      {/* 4. Ultra-Subtle Fine Stitch Dot Texture */}
      <div
        className="absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage: "radial-gradient(#F3C2D3 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />
    </div>
  );
});

export default AbstractCuteBackground;