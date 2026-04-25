import { useEffect, useState } from "react";

interface Props {
  onDone: () => void;
}

export default function SplashScreen({ onDone }: Props) {
  const [phase, setPhase] = useState<"logo" | "tagline" | "ready">("logo");
  const [opacity, setOpacity] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setOpacity(1), 100);
    const t2 = setTimeout(() => setPhase("tagline"), 1200);
    const t3 = setTimeout(() => setPhase("ready"), 2200);
    const t4 = setTimeout(() => onDone(), 3400);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); };
  }, [onDone]);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: "linear-gradient(135deg, #0a0a1a 0%, #0d0d2b 50%, #120012 100%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'Orbitron', sans-serif",
        opacity,
        transition: "opacity 0.6s ease",
        userSelect: "none",
        cursor: "none",
      }}
    >
      <div style={{
        fontSize: "clamp(28px, 8vw, 52px)",
        fontWeight: 900,
        letterSpacing: "0.08em",
        textAlign: "center",
        background: "linear-gradient(135deg, #FF4500 0%, #FF8C00 40%, #FFD700 100%)",
        WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent",
        filter: "drop-shadow(0 0 20px rgba(255,69,0,0.8))",
        animation: "logoSlide 0.8s ease-out",
        lineHeight: 1.1,
      }}>
        TURBO<br />RUSH
      </div>

      <div style={{
        marginTop: 16,
        fontSize: "clamp(10px, 3vw, 14px)",
        color: "#00CCFF",
        letterSpacing: "0.35em",
        opacity: phase !== "logo" ? 1 : 0,
        transition: "opacity 0.6s ease",
        textShadow: "0 0 10px #00CCFF",
        textTransform: "uppercase",
      }}>
        Endless Racing
      </div>

      <div style={{
        marginTop: 40,
        display: "flex",
        gap: 8,
        opacity: phase === "ready" ? 1 : 0,
        transition: "opacity 0.5s ease",
      }}>
        {[0, 1, 2].map(i => (
          <div key={i} style={{
            width: 10,
            height: 10,
            borderRadius: "50%",
            background: "#FF4500",
            animation: `bounce 0.6s ${i * 0.15}s infinite alternate`,
            boxShadow: "0 0 8px #FF4500",
          }} />
        ))}
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&display=swap');
        @keyframes logoSlide {
          from { transform: translateY(-30px) scale(0.8); opacity: 0; }
          to { transform: translateY(0) scale(1); opacity: 1; }
        }
        @keyframes bounce {
          from { transform: translateY(0); opacity: 0.4; }
          to { transform: translateY(-8px); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
