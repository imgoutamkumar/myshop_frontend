import  { useId  } from "react";
import { memo, useCallback, useEffect, useRef, useState } from "react";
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


// 2. Rolling Yarn Buddy Divider (walks across the divider, reacts to clicks)

// import React, { memo, useCallback, useEffect, useRef, useState } from "react";

const EMOTES = [
  "wave",
  "dance",
  "love",
  "jump",
  "wink",
  "shy",
  "proud",
  "cool",
  "sit",
  "curious",
  "sleepy",
];

const MOVE_STYLES = ["walk", "walk", "skip", "float"];

const BOOP_MESSAGES = ["hi! ♡", "*boop*", "cozy! ✿", "yay! ✦", "soft~"];

const pickRandom = (list, exclude) => {
  const pool = exclude ? list.filter((item) => item !== exclude) : list;
  return pool[Math.floor(Math.random() * pool.length)];
};

export const RollingYarnDivider = memo(() => {
  const [position, setPosition] = useState(20);
  const [direction, setDirection] = useState(1); // 1 = right, -1 = left
  const [moveStyle, setMoveStyle] = useState(null); // null | "walk" | "skip" | "float"
  const [travelMs, setTravelMs] = useState(2400);
  const [mood, setMood] = useState("wave");
  const [bubble, setBubble] = useState(null);

  const posRef = useRef(20);
  const moodRef = useRef("wave");
  const timerRef = useRef(null);
  const bubbleTimerRef = useRef(null);
  const reducedMotionRef = useRef(false);

  const scheduleNextAction = useCallback(() => {
    if (reducedMotionRef.current) return;

    // Pick a fresh destination across the divider at least 20% away
    let nextPos = posRef.current;
    for (let i = 0; i < 8; i++) {
      const candidate = Math.floor(10 + Math.random() * 80);
      if (Math.abs(candidate - posRef.current) >= 20) {
        nextPos = candidate;
        break;
      }
    }

    const distance = Math.abs(nextPos - posRef.current);
    const nextMove = pickRandom(MOVE_STYLES);
    const speedFactor = nextMove === "skip" ? 28 : nextMove === "float" ? 36 : 32;
    const duration = Math.round(1200 + distance * speedFactor);

    setDirection(nextPos >= posRef.current ? 1 : -1);
    setTravelMs(duration);
    setMoveStyle(nextMove);
    setMood("idle");
    moodRef.current = "idle";
    setPosition(nextPos);
    posRef.current = nextPos;

    // Arrive -> stop and perform a random cute gesture + face expression
    timerRef.current = setTimeout(() => {
      setMoveStyle(null);
      const nextMood = pickRandom(EMOTES, moodRef.current);
      setMood(nextMood);
      moodRef.current = nextMood;

      const pauseMs = 2600 + Math.floor(Math.random() * 1700);
      timerRef.current = setTimeout(() => {
        scheduleNextAction();
      }, pauseMs);
    }, duration + 100);
  }, []);

  useEffect(() => {
    const mq =
      typeof window !== "undefined"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;

    reducedMotionRef.current = Boolean(mq?.matches);

    if (reducedMotionRef.current) {
      setPosition(50);
      posRef.current = 50;
      setMood("wave");
      return;
    }

    timerRef.current = setTimeout(() => {
      scheduleNextAction();
    }, 900);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (bubbleTimerRef.current) clearTimeout(bubbleTimerRef.current);
    };
  }, [scheduleNextAction]);

  // Interactive click/tap easter egg
  const handlePoke = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (bubbleTimerRef.current) clearTimeout(bubbleTimerRef.current);

    setMoveStyle(null);
    const funMoods = ["love", "jump", "dance", "cool", "shy"];
    const nextMood = pickRandom(funMoods, moodRef.current);
    setMood(nextMood);
    moodRef.current = nextMood;

    setBubble(pickRandom(BOOP_MESSAGES));
    bubbleTimerRef.current = setTimeout(() => setBubble(null), 1500);

    if (!reducedMotionRef.current) {
      timerRef.current = setTimeout(() => {
        scheduleNextAction();
      }, 2400);
    }
  };

  const isMoving = Boolean(moveStyle);
  const eyeShiftX = isMoving ? direction * 1.8 : 0;

  // Overall vertical / bounce class on the character wrapper
  const stageClass =
    moveStyle === "float"
      ? "yb-float"
      : moveStyle === "skip"
      ? "yb-skip"
      : moveStyle === "walk"
      ? "yb-walk-bob"
      : mood === "jump"
      ? "yb-jump"
      : mood === "dance"
      ? "yb-dance"
      : mood === "sit"
      ? "translate-y-[5px]"
      : mood === "sleepy"
      ? "yb-breathe translate-y-[3px]"
      : mood === "shy"
      ? "yb-shy-wiggle"
      : mood === "proud"
      ? "yb-proud"
      : mood === "curious"
      ? "yb-curious"
      : "yb-breathe";

  // Subtle lean while traveling
  const travelLean =
    moveStyle === "walk" || moveStyle === "skip"
      ? direction === 1
        ? "rotate-[5deg]"
        : "-rotate-[5deg]"
      : moveStyle === "float"
      ? direction === 1
        ? "rotate-[8deg]"
        : "-rotate-[8deg]"
      : "rotate-0";

  return (
    <div
      className="relative w-full h-24 flex items-end select-none pointer-events-none my-1 overflow-x-clip overflow-y-visible"
      aria-hidden="true"
    >
      {/* Self-contained keyframe animations */}
      <style>{`
        @keyframes ybWalkBob {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-3px); }
        }
        @keyframes ybSkip {
          0%, 100% { transform: translateY(0px) scale(1.04, 0.96); }
          45% { transform: translateY(-10px) scale(0.96, 1.05); }
        }
        @keyframes ybFloat {
          0%, 100% { transform: translateY(-7px); }
          50% { transform: translateY(-13px); }
        }
        @keyframes ybBreathe {
          0%, 100% { transform: scale(1, 1); }
          50% { transform: scale(1.025, 0.975); }
        }
        @keyframes ybJump {
          0%, 100% { transform: translateY(0px) scale(1.06, 0.93); }
          45% { transform: translateY(-14px) scale(0.94, 1.07); }
        }
        @keyframes ybDance {
          0%, 100% { transform: translateY(0px) rotate(-7deg); }
          25% { transform: translateY(-4px) rotate(0deg); }
          50% { transform: translateY(0px) rotate(7deg); }
          75% { transform: translateY(-4px) rotate(0deg); }
        }
        @keyframes ybShyWiggle {
          0%, 100% { transform: rotate(-3deg); }
          50% { transform: rotate(3deg); }
        }
        @keyframes ybProud {
          0%, 100% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-2px) scale(1.04); }
        }
        @keyframes ybCurious {
          0%, 100% { transform: rotate(0deg); }
          30%, 70% { transform: rotate(-11deg); }
        }
        @keyframes ybLegLeft {
          0%, 100% { transform: rotate(-28deg); }
          50% { transform: rotate(28deg); }
        }
        @keyframes ybLegRight {
          0%, 100% { transform: rotate(28deg); }
          50% { transform: rotate(-28deg); }
        }
        @keyframes ybKickLeft {
          0%, 100% { transform: rotate(-12deg); }
          50% { transform: rotate(20deg); }
        }
        @keyframes ybKickRight {
          0%, 100% { transform: rotate(20deg); }
          50% { transform: rotate(-12deg); }
        }
        @keyframes ybArmSwingL {
          0%, 100% { transform: rotate(24deg); }
          50% { transform: rotate(-24deg); }
        }
        @keyframes ybArmSwingR {
          0%, 100% { transform: rotate(-24deg); }
          50% { transform: rotate(24deg); }
        }
        @keyframes ybWaveR {
          0%, 100% { transform: rotate(-10deg); }
          30% { transform: rotate(-38deg); }
          65% { transform: rotate(10deg); }
        }
        @keyframes ybDanceArmL {
          0%, 100% { transform: rotate(-30deg); }
          50% { transform: rotate(20deg); }
        }
        @keyframes ybDanceArmR {
          0%, 100% { transform: rotate(20deg); }
          50% { transform: rotate(-30deg); }
        }
        @keyframes ybBlink {
          0%, 91%, 100% { transform: scaleY(1); }
          95% { transform: scaleY(0.1); }
        }
        @keyframes ybFloatParticle {
          0% { transform: translateY(5px) scale(0.6); opacity: 0; }
          30% { opacity: 1; }
          100% { transform: translateY(-12px) scale(1.08); opacity: 0; }
        }
        @keyframes ybPulseHeart {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.16); }
        }
        @keyframes ybSunglassesDrop {
          0% { transform: translateY(-10px); opacity: 0; }
          100% { transform: translateY(0px); opacity: 1; }
        }
        @keyframes ybBubblePop {
          0% { transform: translate(-50%, 6px) scale(0.75); opacity: 0; }
          20% { transform: translate(-50%, 0px) scale(1.04); opacity: 1; }
          85% { transform: translate(-50%, -2px) scale(1); opacity: 1; }
          100% { transform: translate(-50%, -8px) scale(0.95); opacity: 0; }
        }

        .yb-walk-bob { animation: ybWalkBob 0.36s ease-in-out infinite; }
        .yb-skip { animation: ybSkip 0.48s ease-in-out infinite; }
        .yb-float { animation: ybFloat 1.9s ease-in-out infinite; }
        .yb-breathe { transform-origin: 44px 66px; animation: ybBreathe 2.4s ease-in-out infinite; }
        .yb-jump { transform-origin: 44px 68px; animation: ybJump 0.68s ease-in-out infinite; }
        .yb-dance { transform-origin: 44px 68px; animation: ybDance 0.8s ease-in-out infinite; }
        .yb-shy-wiggle { transform-origin: 44px 68px; animation: ybShyWiggle 0.9s ease-in-out infinite; }
        .yb-proud { transform-origin: 44px 68px; animation: ybProud 1.3s ease-in-out infinite; }
        .yb-curious { transform-origin: 44px 62px; animation: ybCurious 2.1s ease-in-out infinite; }

        .yb-leg-l { transform-origin: 37px 63px; animation: ybLegLeft 0.38s ease-in-out infinite; }
        .yb-leg-r { transform-origin: 51px 63px; animation: ybLegRight 0.38s ease-in-out infinite; }
        .yb-kick-l { transform-origin: 37px 63px; animation: ybKickLeft 0.85s ease-in-out infinite; }
        .yb-kick-r { transform-origin: 51px 63px; animation: ybKickRight 0.85s ease-in-out infinite; }

        .yb-arm-l { transform-origin: 27px 50px; animation: ybArmSwingL 0.38s ease-in-out infinite; }
        .yb-arm-r { transform-origin: 61px 50px; animation: ybArmSwingR 0.38s ease-in-out infinite; }
        .yb-wave-r { transform-origin: 60px 49px; animation: ybWaveR 0.65s ease-in-out infinite; }
        .yb-dance-arm-l { transform-origin: 27px 50px; animation: ybDanceArmL 0.6s ease-in-out infinite; }
        .yb-dance-arm-r { transform-origin: 61px 50px; animation: ybDanceArmR 0.6s ease-in-out infinite; }

        .yb-blink { transform-origin: 44px 47px; animation: ybBlink 3.8s ease-in-out infinite; }
        .yb-particle { animation: ybFloatParticle 1.5s ease-out infinite; }
        .yb-particle-slow { animation: ybFloatParticle 1.9s ease-out 0.35s infinite; }
        .yb-heart-pulse { transform-origin: 44px 56px; animation: ybPulseHeart 0.85s ease-in-out infinite; }
        .yb-shades { animation: ybSunglassesDrop 0.32s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        .yb-bubble { animation: ybBubblePop 1.5s ease-out forwards; }
      `}</style>

      {/* Dashed stitch thread along the floor where the yarn buddy walks */}
      <div className="absolute inset-x-0 bottom-4 border-t-2 border-dashed border-pink-200/90" />

      {/* Horizontal traveler */}
      <div
        className="absolute bottom-1.5 -translate-x-1/2 will-change-[left]"
        style={{
          left: `${position}%`,
          transition: `left ${travelMs}ms cubic-bezier(0.45, 0.05, 0.55, 0.95)`,
        }}
      >
        {/* Interactive micro speech bubble on click */}
        {bubble && (
          <div className="yb-bubble absolute -top-6 left-1/2 whitespace-nowrap px-2.5 py-0.5 rounded-full bg-[#FFFDF7] border border-pink-200 text-[10px] font-semibold text-[#C9718B] shadow-sm pointer-events-none">
            {bubble}
          </div>
        )}

        {/* Ground contact shadow right on the stitch line */}
        <div
          className={`absolute left-1/2 bottom-2 -translate-x-1/2 h-1.5 rounded-full bg-[#C9718B]/35 blur-[2px] transition-all duration-300 ${
            moveStyle === "float" || mood === "jump"
              ? "w-7 opacity-40"
              : "w-10 opacity-75"
          }`}
        />

        {/* Clickable yarn buddy */}
        <button
          type="button"
          tabIndex={-1}
          onClick={handlePoke}
          className={`pointer-events-auto cursor-pointer bg-transparent border-0 p-0 focus:outline-none transition-transform duration-300 ${travelLean}`}
        >
          <svg
            viewBox="0 0 88 88"
            className={`w-[78px] h-[78px] overflow-visible drop-shadow-[0_4px_7px_rgba(201,113,139,0.2)] ${stageClass}`}
          >
            {/* ==================== FLOATING EMOTE PARTICLES ==================== */}
            {mood === "love" && (
              <>
                <path
                  className="yb-particle"
                  d="M27 24 C27 24 22 20.6 22 18 C22 16.5 23.2 15.4 24.6 15.4 C25.6 15.4 26.5 16 27 16.9 C27.5 16 28.4 15.4 29.4 15.4 C30.8 15.4 32 16.5 32 18 C32 20.6 27 24 27 24 Z"
                  fill="#FF8FAB"
                />
                <path
                  className="yb-particle-slow"
                  d="M61 20 C61 20 57 17.4 57 15.3 C57 14.1 57.9 13.2 59 13.2 C59.8 13.2 60.6 13.7 61 14.4 C61.4 13.7 62.2 13.2 63 13.2 C64.1 13.2 65 14.1 65 15.3 C65 17.4 61 20 61 20 Z"
                  fill="#FFB3C6"
                />
              </>
            )}

            {mood === "dance" && (
              <>
                <text
                  x="19"
                  y="24"
                  fontSize="13"
                  fontWeight="700"
                  fill="#E88AA8"
                  className="yb-particle"
                >
                  ♪
                </text>
                <text
                  x="61"
                  y="21"
                  fontSize="13"
                  fontWeight="700"
                  fill="#F4A7BF"
                  className="yb-particle-slow"
                >
                  ♫
                </text>
              </>
            )}

            {(mood === "wave" || mood === "wink" || mood === "jump" || mood === "cool") && (
              <>
                <path
                  className="yb-particle"
                  d="M64 14 L65.4 18 L69.4 19.4 L65.4 20.8 L64 24.8 L62.6 20.8 L58.6 19.4 L62.6 18 Z"
                  fill="#F7C97E"
                />
                <circle
                  cx="24"
                  cy="21"
                  r="2"
                  fill="#F4A7BF"
                  className="yb-particle-slow"
                />
              </>
            )}

            {mood === "proud" && (
              /* Cute tiny golden crown */
              <g className="yb-particle">
                <path
                  d="M36 24 L38 15 L44 20 L50 15 L52 24 Z"
                  fill="#FFE08A"
                  stroke="#C98A3A"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <circle cx="44" cy="14" r="1.4" fill="#FF9EB8" />
              </g>
            )}

            {mood === "curious" && (
              <text
                x="59"
                y="24"
                fontSize="15"
                fontWeight="800"
                fill="#C9718B"
                className="yb-particle"
              >
                ?
              </text>
            )}

            {mood === "sleepy" && (
              <>
                <text
                  x="57"
                  y="26"
                  fontSize="11"
                  fontWeight="700"
                  fill="#B88B99"
                  className="yb-particle"
                >
                  z
                </text>
                <text
                  x="65"
                  y="19"
                  fontSize="9"
                  fontWeight="700"
                  fill="#D4A6B4"
                  className="yb-particle-slow"
                >
                  z
                </text>
              </>
            )}

            {mood === "shy" && (
              <g className="yb-particle">
                <path
                  d="M60 22 C60 19, 63 17, 63 17 C63 17, 66 19, 66 22 C66 23.7 64.7 25 63 25 C61.3 25 60 23.7 60 22 Z"
                  fill="#BAE6FD"
                  stroke="#7DD3FC"
                  strokeWidth="1"
                />
              </g>
            )}

            {/* ==================== LITTLE LEGS & FEET ==================== */}
            {/* Left Leg */}
            <g
              className={
                moveStyle === "walk" || moveStyle === "skip"
                  ? "yb-leg-l"
                  : mood === "sit" || moveStyle === "float"
                  ? "yb-kick-l"
                  : mood === "dance"
                  ? "yb-leg-l"
                  : ""
              }
            >
              {mood === "jump" ? (
                <path
                  d="M37 64 Q32 71 29 69"
                  stroke="#6E484F"
                  strokeWidth="4.4"
                  strokeLinecap="round"
                  fill="none"
                />
              ) : mood === "sit" ? (
                <path
                  d="M37 64 Q36 72 32 75"
                  stroke="#6E484F"
                  strokeWidth="4.4"
                  strokeLinecap="round"
                  fill="none"
                />
              ) : (
                <path
                  d={
                    mood === "shy"
                      ? "M38 64 L39 74 Q39 76 41.5 76"
                      : "M37 64 L37 74 Q37 76 34.5 76"
                  }
                  stroke="#6E484F"
                  strokeWidth="4.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              )}
              {/* Soft inner leg highlight */}
              {mood === "jump" ? (
                <path
                  d="M37 64 Q32 71 29 69"
                  stroke="#FFD6E4"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  fill="none"
                />
              ) : mood === "sit" ? (
                <path
                  d="M37 64 Q36 72 32 75"
                  stroke="#FFD6E4"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  fill="none"
                />
              ) : (
                <path
                  d={
                    mood === "shy"
                      ? "M38 64 L39 74 Q39 76 41.5 76"
                      : "M37 64 L37 74 Q37 76 34.5 76"
                  }
                  stroke="#FFD6E4"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              )}
            </g>

            {/* Right Leg */}
            <g
              className={
                moveStyle === "walk" || moveStyle === "skip"
                  ? "yb-leg-r"
                  : mood === "sit" || moveStyle === "float"
                  ? "yb-kick-r"
                  : mood === "dance"
                  ? "yb-leg-r"
                  : ""
              }
            >
              {mood === "jump" ? (
                <path
                  d="M51 64 Q56 71 59 69"
                  stroke="#6E484F"
                  strokeWidth="4.4"
                  strokeLinecap="round"
                  fill="none"
                />
              ) : mood === "sit" ? (
                <path
                  d="M51 64 Q52 72 56 75"
                  stroke="#6E484F"
                  strokeWidth="4.4"
                  strokeLinecap="round"
                  fill="none"
                />
              ) : (
                <path
                  d={
                    mood === "shy"
                      ? "M50 64 L49 74 Q49 76 46.5 76"
                      : "M51 64 L51 74 Q51 76 53.5 76"
                  }
                  stroke="#6E484F"
                  strokeWidth="4.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              )}
              {mood === "jump" ? (
                <path
                  d="M51 64 Q56 71 59 69"
                  stroke="#FFD6E4"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  fill="none"
                />
              ) : mood === "sit" ? (
                <path
                  d="M51 64 Q52 72 56 75"
                  stroke="#FFD6E4"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  fill="none"
                />
              ) : (
                <path
                  d={
                    mood === "shy"
                      ? "M50 64 L49 74 Q49 76 46.5 76"
                      : "M51 64 L51 74 Q51 76 53.5 76"
                  }
                  stroke="#FFD6E4"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              )}
            </g>

            {/* ==================== BACK / SIDE ARMS ==================== */}
            {/* Left Arm (when not in front-of-body gestures like love/shy) */}
            {mood !== "love" && mood !== "shy" && (
              <g
                className={
                  isMoving
                    ? "yb-arm-l"
                    : mood === "dance"
                    ? "yb-dance-arm-l"
                    : ""
                }
              >
                {mood === "jump" || mood === "dance" ? (
                  <>
                    <path
                      d="M27 48 Q19 41 18 33"
                      stroke="#6E484F"
                      strokeWidth="4.6"
                      strokeLinecap="round"
                      fill="none"
                    />
                    <path
                      d="M27 48 Q19 41 18 33"
                      stroke="#FFE6EE"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      fill="none"
                    />
                  </>
                ) : mood === "proud" || mood === "cool" ? (
                  /* Confident hand on hip */
                  <>
                    <path
                      d="M27 49 Q18 53 26 59"
                      stroke="#6E484F"
                      strokeWidth="4.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      fill="none"
                    />
                    <path
                      d="M27 49 Q18 53 26 59"
                      stroke="#FFE6EE"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      fill="none"
                    />
                  </>
                ) : (
                  /* Relaxed / swinging arm */
                  <>
                    <path
                      d="M27 50 Q21 55 22 60"
                      stroke="#6E484F"
                      strokeWidth="4.6"
                      strokeLinecap="round"
                      fill="none"
                    />
                    <path
                      d="M27 50 Q21 55 22 60"
                      stroke="#FFE6EE"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      fill="none"
                    />
                  </>
                )}
              </g>
            )}

            {/* Right Arm (when not in front-of-body gestures like love/shy/curious) */}
            {mood !== "love" && mood !== "shy" && mood !== "curious" && (
              <g
                className={
                  isMoving
                    ? "yb-arm-r"
                    : mood === "wave"
                    ? "yb-wave-r"
                    : mood === "dance"
                    ? "yb-dance-arm-r"
                    : ""
                }
              >
                {mood === "wave" || mood === "jump" || mood === "dance" || mood === "wink" ? (
                  /* Raised waving / cheering / greeting arm */
                  <>
                    <path
                      d="M61 48 Q69 41 70 33"
                      stroke="#6E484F"
                      strokeWidth="4.6"
                      strokeLinecap="round"
                      fill="none"
                    />
                    <path
                      d="M61 48 Q69 41 70 33"
                      stroke="#FFE6EE"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      fill="none"
                    />
                  </>
                ) : mood === "proud" ? (
                  /* Confident hand on hip */
                  <>
                    <path
                      d="M61 49 Q70 53 62 59"
                      stroke="#6E484F"
                      strokeWidth="4.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      fill="none"
                    />
                    <path
                      d="M61 49 Q70 53 62 59"
                      stroke="#FFE6EE"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      fill="none"
                    />
                  </>
                ) : (
                  /* Relaxed / swinging arm */
                  <>
                    <path
                      d="M61 50 Q67 55 66 60"
                      stroke="#6E484F"
                      strokeWidth="4.6"
                      strokeLinecap="round"
                      fill="none"
                    />
                    <path
                      d="M61 50 Q67 55 66 60"
                      stroke="#FFE6EE"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      fill="none"
                    />
                  </>
                )}
              </g>
            )}

            {/* ==================== YARN TAIL & TOP TUFT ==================== */}
            {/* Loose trailing yarn tail */}
            <path
              d={
                direction === 1
                  ? "M26 57 C18 60, 15 55, 11 58"
                  : "M62 57 C70 60, 73 55, 77 58"
              }
              stroke="#E89EB5"
              strokeWidth="2.3"
              strokeLinecap="round"
              fill="none"
            />
            {/* Cute curly yarn tuft (ahoge) on top of head */}
            <path
              d="M44 30 C43 24, 49 23, 48 27 C47.5 28.5, 45.5 29, 44 30"
              stroke="#E89EB5"
              strokeWidth="2.4"
              strokeLinecap="round"
              fill="none"
            />

            {/* ==================== MAIN YARN BALL BODY ==================== */}
            <circle
              cx="44"
              cy="48"
              r="18"
              fill="#FFE6EE"
              stroke="#6E484F"
              strokeWidth="2"
            />
            {/* Soft top sheen highlight */}
            <ellipse
              cx="38"
              cy="37"
              rx="6.5"
              ry="3.2"
              transform="rotate(-18 38 37)"
              fill="#FFF7FA"
              opacity="0.85"
            />
            {/* Decorative pastel yarn strand curves */}
            <path
              d="M28 42 C37 35, 50 36, 61 43"
              stroke="#F4A7BF"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M27 53 C38 48, 50 50, 61 56"
              stroke="#F4A7BF"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M34 32 C41 35, 49 34, 55 36"
              stroke="#F4A7BF"
              strokeWidth="1.6"
              strokeLinecap="round"
              fill="none"
              opacity="0.7"
            />

            {/* ==================== ROSY CHEEKS ==================== */}
            <ellipse
              cx="33.5"
              cy="51.5"
              rx={mood === "shy" || mood === "love" ? "3.6" : "2.6"}
              ry="1.8"
              fill="#FF8FAB"
              opacity={mood === "shy" || mood === "love" ? "0.9" : "0.6"}
            />
            <ellipse
              cx="54.5"
              cy="51.5"
              rx={mood === "shy" || mood === "love" ? "3.6" : "2.6"}
              ry="1.8"
              fill="#FF8FAB"
              opacity={mood === "shy" || mood === "love" ? "0.9" : "0.6"}
            />

            {/* ==================== FACIAL EXPRESSIONS ==================== */}
            <g transform={`translate(${eyeShiftX}, 0)`}>
              {/* EYES */}
              {(mood === "idle" ||
                mood === "curious" ||
                mood === "sit" ||
                mood === "shy") && (
                <g className="yb-blink">
                  <circle cx="38" cy="47.5" r="2.4" fill="#543D3F" />
                  <circle cx="37.2" cy="46.6" r="0.85" fill="#FFFFFF" />
                  <circle cx="50" cy="47.5" r="2.4" fill="#543D3F" />
                  <circle cx="49.2" cy="46.6" r="0.85" fill="#FFFFFF" />
                </g>
              )}

              {(mood === "wave" ||
                mood === "dance" ||
                mood === "jump" ||
                mood === "proud") && (
                <>
                  <path
                    d="M35.2 48 Q38 44 40.8 48"
                    stroke="#543D3F"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    fill="none"
                  />
                  <path
                    d="M47.2 48 Q50 44 52.8 48"
                    stroke="#543D3F"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    fill="none"
                  />
                </>
              )}

              {mood === "love" && (
                /* Sparkly starry eyes */
                <>
                  <circle cx="38" cy="47.5" r="2.7" fill="#543D3F" />
                  <circle cx="37.1" cy="46.4" r="1.05" fill="#FFFFFF" />
                  <circle cx="39.1" cy="48.5" r="0.55" fill="#FFD6E4" />
                  <circle cx="50" cy="47.5" r="2.7" fill="#543D3F" />
                  <circle cx="49.1" cy="46.4" r="1.05" fill="#FFFFFF" />
                  <circle cx="51.1" cy="48.5" r="0.55" fill="#FFD6E4" />
                </>
              )}

              {mood === "wink" && (
                <>
                  <circle cx="38" cy="47.5" r="2.4" fill="#543D3F" />
                  <circle cx="37.2" cy="46.6" r="0.85" fill="#FFFFFF" />
                  <path
                    d="M47.2 47.6 Q50 44.6 52.8 47.6"
                    stroke="#543D3F"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    fill="none"
                  />
                </>
              )}

              {mood === "sleepy" && (
                <>
                  <path
                    d="M35.4 47.2 Q38 50.2 40.6 47.2"
                    stroke="#543D3F"
                    strokeWidth="2"
                    strokeLinecap="round"
                    fill="none"
                  />
                  <path
                    d="M47.4 47.2 Q50 50.2 52.6 47.2"
                    stroke="#543D3F"
                    strokeWidth="2"
                    strokeLinecap="round"
                    fill="none"
                  />
                </>
              )}

              {mood === "cool" && (
                /* Stylish pastel-rose sunglasses */
                <g className="yb-shades">
                  <rect
                    x="33.5"
                    y="44.2"
                    width="9.5"
                    height="6.2"
                    rx="2.6"
                    fill="#543D3F"
                  />
                  <rect
                    x="45"
                    y="44.2"
                    width="9.5"
                    height="6.2"
                    rx="2.6"
                    fill="#543D3F"
                  />
                  <line
                    x1="43"
                    y1="46.8"
                    x2="45"
                    y2="46.8"
                    stroke="#543D3F"
                    strokeWidth="1.8"
                  />
                  {/* Lens shine */}
                  <line
                    x1="35.6"
                    y1="48.8"
                    x2="38.2"
                    y2="45.8"
                    stroke="#FFB3C6"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                  <line
                    x1="47.1"
                    y1="48.8"
                    x2="49.7"
                    y2="45.8"
                    stroke="#FFB3C6"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                </g>
              )}

              {/* MOUTHS */}
              {(mood === "idle" || mood === "sit") && (
                <path
                  d="M41.6 52 Q44 54.4 46.4 52"
                  stroke="#543D3F"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  fill="none"
                />
              )}

              {(mood === "wave" || mood === "jump" || mood === "dance") && (
                <path
                  d="M40.8 51.2 Q44 56.8 47.2 51.2 Z"
                  fill="#F284A3"
                  stroke="#543D3F"
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />
              )}

              {(mood === "wink" || mood === "love" || mood === "proud") && (
                <path
                  d="M40.2 52 Q42.1 54.4 44 52 Q45.9 54.4 47.8 52"
                  stroke="#543D3F"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  fill="none"
                />
              )}

              {mood === "cool" && (
                <path
                  d="M41.5 52.8 Q44.8 53.6 47.4 51.4"
                  stroke="#543D3F"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  fill="none"
                />
              )}

              {mood === "shy" && (
                <path
                  d="M41.2 52.8 Q42.6 51.4 44 52.8 Q45.4 54.2 46.8 52.8"
                  stroke="#543D3F"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  fill="none"
                />
              )}

              {mood === "curious" && (
                <circle
                  cx="44"
                  cy="52.6"
                  r="1.9"
                  fill="none"
                  stroke="#543D3F"
                  strokeWidth="1.7"
                />
              )}

              {mood === "sleepy" && (
                <circle cx="44" cy="52.4" r="1.4" fill="#543D3F" />
              )}
            </g>

            {/* ==================== FRONT-OF-BODY GESTURES & PROPS ==================== */}
            {/* Love: both hands hugging a glowing pink heart */}
            {mood === "love" && (
              <g className="yb-heart-pulse">
                <path
                  d="M44 63 C44 63 36.5 58.2 36.5 54.2 C36.5 52 38.2 50.4 40.3 50.4 C41.9 50.4 43.3 51.3 44 52.6 C44.7 51.3 46.1 50.4 47.7 50.4 C49.8 50.4 51.5 52 51.5 54.2 C51.5 58.2 44 63 44 63 Z"
                  fill="#FF7597"
                  stroke="#6E484F"
                  strokeWidth="1.4"
                />
                <circle
                  cx="37"
                  cy="56.5"
                  r="3"
                  fill="#FFE6EE"
                  stroke="#6E484F"
                  strokeWidth="1.6"
                />
                <circle
                  cx="51"
                  cy="56.5"
                  r="3"
                  fill="#FFE6EE"
                  stroke="#6E484F"
                  strokeWidth="1.6"
                />
              </g>
            )}

            {/* Shy: tiny paws covering rosy cheeks */}
            {mood === "shy" && (
              <>
                <circle
                  cx="35"
                  cy="54"
                  r="3.1"
                  fill="#FFE6EE"
                  stroke="#6E484F"
                  strokeWidth="1.6"
                />
                <circle
                  cx="53"
                  cy="54"
                  r="3.1"
                  fill="#FFE6EE"
                  stroke="#6E484F"
                  strokeWidth="1.6"
                />
              </>
            )}

            {/* Curious: thinking hand resting near chin */}
            {mood === "curious" && (
              <g>
                <path
                  d="M60 51 Q58 58 51 56"
                  stroke="#6E484F"
                  strokeWidth="4.4"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M60 51 Q58 58 51 56"
                  stroke="#FFE6EE"
                  strokeWidth="2"
                  strokeLinecap="round"
                  fill="none"
                />
              </g>
            )}
          </svg>
        </button>
      </div>
    </div>
  );
});

RollingYarnDivider.displayName = "RollingYarnDivider";