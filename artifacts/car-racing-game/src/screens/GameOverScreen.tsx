import { useEffect, useState } from "react";
import { storage } from "../game/storage";
import { ACHIEVEMENTS } from "../game/constants";
import type { GameStats } from "../game/types";

interface Props {
  stats: GameStats;
  isNewHigh: boolean;
  onRestart: () => void;
  onHome: () => void;
  newAchievements: string[];
}

export default function GameOverScreen({ stats, isNewHigh, onRestart, onHome, newAchievements }: Props) {
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const survived = Math.floor((Date.now() - stats.startTime) / 1000);
  const leaderboard = storage.getLeaderboard().slice(0, 5);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 100);
    return () => clearTimeout(t);
  }, []);

  return (
    <div style={{
      position: "absolute",
      inset: 0,
      background: "rgba(0,0,0,0.82)",
      backdropFilter: "blur(6px)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      fontFamily: "'Orbitron', sans-serif",
      color: "#fff",
      zIndex: 20,
      overflowY: "auto",
      opacity: visible ? 1 : 0,
      transition: "opacity 0.5s ease",
      padding: "20px 16px",
    }}>
      <div style={{
        fontSize: "clamp(24px, 8vw, 40px)",
        fontWeight: 900,
        letterSpacing: "0.1em",
        background: "linear-gradient(135deg, #FF4500, #FF8C00)",
        WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent",
        filter: "drop-shadow(0 0 12px rgba(255,69,0,0.8))",
        marginBottom: 4,
        animation: "crashSlide 0.5s ease-out",
      }}>
        GAME OVER
      </div>

      {isNewHigh && (
        <div style={{
          fontSize: "clamp(10px, 3vw, 13px)",
          color: "#FFD700",
          letterSpacing: "0.2em",
          textShadow: "0 0 10px rgba(255,215,0,0.8)",
          marginBottom: 8,
          animation: "glow 0.8s ease-in-out infinite alternate",
        }}>
          ★ NEW HIGH SCORE ★
        </div>
      )}

      <div style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 10,
        width: "100%",
        maxWidth: 320,
        margin: "16px 0",
      }}>
        {[
          { label: "SCORE", value: Math.floor(stats.score).toLocaleString(), color: "#FFD700" },
          { label: "COINS", value: `🪙 ${stats.coins}`, color: "#FFD700" },
          { label: "NEAR MISS", value: stats.nearMisses, color: "#FF4500" },
          { label: "SURVIVED", value: `${survived}s`, color: "#00CCFF" },
        ].map(({ label, value, color }) => (
          <div key={label} style={{
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: 8,
            padding: "10px 8px",
            textAlign: "center",
          }}>
            <div style={{ fontSize: "clamp(7px, 2vw, 9px)", color: "#888", letterSpacing: "0.15em", marginBottom: 4 }}>{label}</div>
            <div style={{ fontSize: "clamp(16px, 5vw, 20px)", fontWeight: 700, color }}>{value}</div>
          </div>
        ))}
      </div>

      {newAchievements.length > 0 && (
        <div style={{
          width: "100%", maxWidth: 320, marginBottom: 12,
          background: "rgba(255,215,0,0.08)",
          border: "1px solid rgba(255,215,0,0.3)",
          borderRadius: 8,
          padding: "10px 12px",
        }}>
          <div style={{ fontSize: "clamp(8px, 2vw, 10px)", color: "#FFD700", letterSpacing: "0.2em", marginBottom: 6 }}>
            ACHIEVEMENTS UNLOCKED
          </div>
          {newAchievements.map(id => {
            const ach = ACHIEVEMENTS.find(a => a.id === id);
            return ach ? (
              <div key={id} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                <span style={{ fontSize: 16 }}>{ach.icon}</span>
                <div>
                  <div style={{ fontSize: "clamp(8px, 2.5vw, 11px)", fontWeight: 700, color: "#FFD700" }}>{ach.name}</div>
                  <div style={{ fontSize: "clamp(7px, 2vw, 9px)", color: "#888" }}>{ach.desc}</div>
                </div>
              </div>
            ) : null;
          })}
        </div>
      )}

      {leaderboard.length > 0 && (
        <div style={{
          width: "100%", maxWidth: 320, marginBottom: 16,
          background: "rgba(255,255,255,0.04)",
          border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: 8,
          padding: "10px 12px",
        }}>
          <div style={{ fontSize: "clamp(8px, 2vw, 10px)", color: "#888", letterSpacing: "0.2em", marginBottom: 8 }}>TOP SCORES</div>
          {leaderboard.map((e, i) => (
            <div key={i} style={{
              display: "flex", justifyContent: "space-between",
              fontSize: "clamp(9px, 2.5vw, 11px)",
              padding: "3px 0",
              borderBottom: i < leaderboard.length - 1 ? "1px solid rgba(255,255,255,0.06)" : "none",
              color: i === 0 ? "#FFD700" : "#aaa",
            }}>
              <span>#{i + 1} {["🥇","🥈","🥉","",""][i] || ""}</span>
              <span style={{ fontWeight: 700 }}>{Math.floor(e.score).toLocaleString()}</span>
              <span style={{ color: "#666" }}>{e.date}</span>
            </div>
          ))}
        </div>
      )}

      <div style={{ display: "flex", gap: 12, width: "100%", maxWidth: 320 }}>
        <button
          style={btnStyle("#FF4500", true, hovered === "restart")}
          onClick={onRestart}
          onMouseEnter={() => setHovered("restart")}
          onMouseLeave={() => setHovered(null)}
        >
          ↺ RESTART
        </button>
        <button
          style={btnStyle("rgba(0,200,255,0.5)", false, hovered === "home")}
          onClick={onHome}
          onMouseEnter={() => setHovered("home")}
          onMouseLeave={() => setHovered(null)}
        >
          ⌂ HOME
        </button>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&display=swap');
        @keyframes crashSlide {
          from { transform: scale(1.3) rotate(-2deg); opacity: 0; }
          to { transform: scale(1) rotate(0); opacity: 1; }
        }
        @keyframes glow {
          from { text-shadow: 0 0 6px rgba(255,215,0,0.5); }
          to { text-shadow: 0 0 20px rgba(255,215,0,1); }
        }
      `}</style>
    </div>
  );
}

function btnStyle(border: string, primary: boolean, hov: boolean): React.CSSProperties {
  return {
    flex: 1,
    padding: "13px 0",
    fontSize: "clamp(10px, 3vw, 13px)",
    fontFamily: "'Orbitron', sans-serif",
    fontWeight: 700,
    letterSpacing: "0.08em",
    border: `2px solid ${border}`,
    borderRadius: 8,
    background: primary
      ? hov ? "rgba(255,69,0,0.3)" : "rgba(255,69,0,0.15)"
      : hov ? "rgba(0,200,255,0.15)" : "rgba(0,200,255,0.07)",
    color: "#fff",
    cursor: "pointer",
    transition: "all 0.2s",
    transform: hov ? "scale(1.03)" : "scale(1)",
  };
}
