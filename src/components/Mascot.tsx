"use client";

const cn = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");

export type MascotMood = "wave" | "happy" | "celebrate" | "sad" | "think" | "alert" | "idle" | "sleepy";

const BODY_ANIM: Record<MascotMood, string> = {
  wave: "m-bob",
  happy: "m-bob",
  celebrate: "m-jump",
  sad: "m-droop",
  think: "m-bob",
  alert: "m-shake",
  idle: "m-bob",
  sleepy: "m-droop"
};

const MOUTH: Record<MascotMood, string> = {
  wave: "M52 78 Q60 86 68 78",
  happy: "M51 77 Q60 88 69 77",
  celebrate: "M50 76 Q60 92 70 76 Z",
  sad: "M52 83 Q60 76 68 83",
  think: "M55 80 Q60 81 65 79",
  alert: "M54 82 Q60 78 66 82",
  idle: "M53 78 Q60 84 67 78",
  sleepy: ""
};

/**
 * "Sathi", StockSathi's own mascot: a cheerful cardboard-box shopkeeper with a teal cap.
 * Original artwork drawn as inline SVG and animated with CSS (see globals.css, m-* classes),
 * so it costs no image requests and honours prefers-reduced-motion.
 */
export function Mascot({ mood = "idle", size = 120, className, label }: { mood?: MascotMood; size?: number; className?: string; label?: string }) {
  const armsUp = mood === "celebrate";
  const brows = mood === "sad" || mood === "alert";
  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      className={cn("shrink-0 overflow-visible", className)}
      role="img"
      aria-label={label ?? "Sathi"}
      data-mood={mood}
    >
      <ellipse cx="60" cy="113" rx="26" ry="4" fill="currentColor" opacity="0.12" />
      <g className={BODY_ANIM[mood]}>
        {/* feet */}
        <rect x="42" y="99" width="14" height="9" rx="4.5" fill="#115e59" />
        <rect x="64" y="99" width="14" height="9" rx="4.5" fill="#115e59" />
        {/* left arm */}
        {armsUp ? (
          <g>
            <path d="M30 70 L16 50" stroke="#b7793a" strokeWidth="6" strokeLinecap="round" />
            <circle cx="15" cy="48" r="5" fill="#f2c98a" stroke="#b7793a" strokeWidth="2" />
          </g>
        ) : (
          <g>
            <path d="M30 72 L18 86" stroke="#b7793a" strokeWidth="6" strokeLinecap="round" />
            <circle cx="17" cy="88" r="5" fill="#f2c98a" stroke="#b7793a" strokeWidth="2" />
          </g>
        )}
        {/* right arm */}
        {mood === "wave" || armsUp ? (
          <g className={mood === "wave" ? "m-wave" : undefined}>
            <path d="M90 70 L104 50" stroke="#b7793a" strokeWidth="6" strokeLinecap="round" />
            <circle cx="105" cy="48" r="5" fill="#f2c98a" stroke="#b7793a" strokeWidth="2" />
          </g>
        ) : (
          <g>
            <path d="M90 72 L102 86" stroke="#b7793a" strokeWidth="6" strokeLinecap="round" />
            <circle cx="103" cy="88" r="5" fill="#f2c98a" stroke="#b7793a" strokeWidth="2" />
          </g>
        )}
        {/* box body */}
        <rect x="28" y="44" width="64" height="58" rx="9" fill="#e9b872" stroke="#b7793a" strokeWidth="2.5" />
        <path d="M28 58 H92" stroke="#b7793a" strokeWidth="2" opacity="0.5" />
        <rect x="53" y="44" width="14" height="14" fill="#f7e3b5" opacity="0.8" />
        {/* cap */}
        <path d="M34 46 Q34 24 60 24 Q86 24 86 46 Z" fill="#0f766e" />
        <path d="M30 46 H96 Q98 50 94 51 H30 Q26 50 30 46 Z" fill="#115e59" />
        <circle cx="60" cy="34" r="5" fill="#f59e0b" />
        <path d="M60 30.5 L61.2 33 L64 33.3 L62 35.2 L62.5 38 L60 36.6 L57.5 38 L58 35.2 L56 33.3 L58.8 33 Z" fill="#fff7d6" />
        {/* brows */}
        {brows && (
          <g stroke="#3b2a1a" strokeWidth="2.2" strokeLinecap="round">
            <path d={mood === "sad" ? "M42 62 L52 58.5" : "M42 61.5 L52 60"} />
            <path d={mood === "sad" ? "M78 62 L68 58.5" : "M78 61.5 L68 60"} />
          </g>
        )}
        {/* eyes */}
        <g className={mood === "sleepy" ? undefined : "m-blink"}>
          {mood === "sleepy" ? (
            <g stroke="#1f2937" strokeWidth="3" strokeLinecap="round" fill="none">
              <path d="M42 68 Q47 73 52 68" />
              <path d="M68 68 Q73 73 78 68" />
            </g>
          ) : mood === "happy" || mood === "celebrate" ? (
            <g stroke="#1f2937" strokeWidth="3" strokeLinecap="round" fill="none">
              <path d="M42 69 Q47 63 52 69" />
              <path d="M68 69 Q73 63 78 69" />
            </g>
          ) : (
            <g>
              <ellipse cx="47" cy="69" rx="5" ry="6" fill="#1f2937" />
              <ellipse cx="73" cy="69" rx="5" ry="6" fill="#1f2937" />
              <circle cx="48.8" cy="66.8" r="1.8" fill="#fff" />
              <circle cx="74.8" cy="66.8" r="1.8" fill="#fff" />
            </g>
          )}
        </g>
        {/* cheeks + mouth */}
        <circle cx="39" cy="78" r="4" fill="#f29e8e" opacity="0.75" />
        <circle cx="81" cy="78" r="4" fill="#f29e8e" opacity="0.75" />
        {mood === "sleepy" ? (
          <ellipse cx="60" cy="81" rx="4.5" ry="5.5" fill="#7c2d12" stroke="#3b2a1a" strokeWidth="2" className="m-yawn" />
        ) : (
          <path d={MOUTH[mood]} stroke="#3b2a1a" strokeWidth="2.6" strokeLinecap="round" fill={mood === "celebrate" ? "#c2410c" : "none"} />
        )}
        {mood === "sad" && <path d="M80 72 q2 5 0 7 q-2 -2 0 -7" fill="#7dd3fc" />}
      </g>
      {mood === "think" && (
        <g className="m-think" fill="#0d9488">
          <circle cx="96" cy="26" r="3" />
          <circle cx="104" cy="20" r="3.5" />
          <circle cx="113" cy="13" r="4" />
        </g>
      )}
      {mood === "sleepy" && (
        <g className="m-zzz" fill="#0d9488" fontWeight="700" fontFamily="system-ui, sans-serif">
          <text x="92" y="32" fontSize="11">z</text>
          <text x="100" y="22" fontSize="14">z</text>
          <text x="110" y="10" fontSize="17">Z</text>
        </g>
      )}
      {mood === "alert" && (
        <g>
          <circle cx="102" cy="22" r="11" fill="#f59e0b" className="m-ring" />
          <circle cx="102" cy="22" r="10" fill="#f59e0b" stroke="#b45309" strokeWidth="1.5" />
          <rect x="100.5" y="14" width="3" height="10" rx="1.5" fill="#fff" />
          <circle cx="102" cy="28" r="1.8" fill="#fff" />
        </g>
      )}
    </svg>
  );
}

const CONFETTI_COLORS = ["#10b981", "#14b8a6", "#f59e0b", "#f43f5e", "#0ea5e9", "#fbbf24"];

/** A short, self-removing confetti burst (CSS only). Hidden for prefers-reduced-motion. */
export function Confetti({ count = 28 }: { count?: number }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-visible">
      {Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2 + (i % 3) * 0.3;
        const dist = 90 + ((i * 37) % 70);
        const style = {
          background: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
          "--dx": `${Math.cos(angle) * dist}px`,
          "--dy": `${Math.sin(angle) * dist + 60}px`,
          "--rot": `${(i * 97) % 720 - 360}deg`,
          animationDelay: `${(i % 5) * 30}ms`,
          borderRadius: i % 4 === 0 ? "9999px" : undefined
        } as React.CSSProperties;
        return <span key={i} className="confetti-piece" style={style} />;
      })}
    </div>
  );
}

/** Centered mascot with a line of text, for page-level loading and empty screens. */
export function MascotMessage({ mood, title, children, size = 112 }: { mood: MascotMood; title?: React.ReactNode; children?: React.ReactNode; size?: number }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-8 text-center text-slate-500 animate-pop">
      <Mascot mood={mood} size={size} className="text-slate-900" />
      {title && <p className="text-base font-semibold text-slate-800">{title}</p>}
      {children && <div className="max-w-sm text-sm">{children}</div>}
    </div>
  );
}
