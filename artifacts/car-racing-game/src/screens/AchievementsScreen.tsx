import { useState } from "react";
import { ACHIEVEMENTS } from "../game/constants";
import { storage } from "../game/storage";

interface Props {
  onBack: () => void;
}

export default function AchievementsScreen({ onBack }: Props) {
  const [tick, setTick] = useState(0);
  void tick;
  const unlocked = storage.getAchievements();
  const stats = storage.getStats();
  const records = storage.getRecords();
  const highScore = storage.getHighScore();

  const getProgress = (id: string) => {
    const value = id === "first_run" ? stats.totalRuns
      : id.startsWith("score_") ? highScore
        : id === "coins_50" ? stats.totalCoinsCollected
          : id === "near_miss_10" ? stats.totalNearMisses
            : id === "nitro_5" ? stats.totalNitroUses
              : id === "shield_used" ? stats.totalShieldUses
                : id === "survive_60" ? records.bestSurvivalTime
                  : records.totalDriftTime >= 0 ? stats.totalMagnetCoins : 0;
    const achievement = ACHIEVEMENTS.find(item => item.id === id);
    return Math.min(achievement?.target ?? 1, value);
  };

  return (
    <div style={{
      width: "100%", height: "100%", overflowY: "auto",
      background: "linear-gradient(180deg, #0a0a1a 0%, #0d0d2b 100%)",
      color: "#fff", fontFamily: "'Orbitron', sans-serif", padding: "0 16px 24px",
    }}>
      <div style={{ display: "flex", alignItems: "center", width: "100%", maxWidth: 400, margin: "0 auto", padding: "16px 0 12px" }}>
        <button onClick={onBack} style={backBtn}>← BACK</button>
        <div style={{ flex: 1, textAlign: "center", color: "#FFD700", fontWeight: 900, letterSpacing: "0.14em", fontSize: "clamp(14px, 4.5vw, 19px)" }}>ACHIEVEMENTS</div>
        <div style={{ width: 62 }} />
      </div>

      <div style={{ maxWidth: 400, margin: "0 auto 14px", padding: "12px 14px", border: "1px solid rgba(255,215,0,0.25)", borderRadius: 10, background: "rgba(255,215,0,0.06)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "clamp(8px, 2.2vw, 10px)", letterSpacing: "0.12em", color: "#aaa" }}>
          <span>DRIVER MILESTONES</span><span style={{ color: "#FFD700" }}>{unlocked.length}/{ACHIEVEMENTS.length}</span>
        </div>
        <div style={{ height: 6, marginTop: 8, borderRadius: 5, overflow: "hidden", background: "rgba(255,255,255,0.1)" }}>
          <div style={{ height: "100%", width: `${unlocked.length / ACHIEVEMENTS.length * 100}%`, background: "linear-gradient(90deg, #FF8C00, #FFD700)" }} />
        </div>
      </div>

      <div style={{ maxWidth: 400, margin: "0 auto", display: "flex", flexDirection: "column", gap: 9 }}>
        {ACHIEVEMENTS.map(item => {
          const isUnlocked = unlocked.includes(item.id);
          const progress = getProgress(item.id);
          return (
            <div key={item.id} style={{
              display: "flex", alignItems: "center", gap: 11, padding: "11px 12px",
              borderRadius: 10, border: `1px solid ${isUnlocked ? "rgba(255,215,0,0.4)" : "rgba(255,255,255,0.1)"}`,
              background: isUnlocked ? "rgba(255,175,0,0.1)" : "rgba(255,255,255,0.04)",
              opacity: isUnlocked ? 1 : 0.72,
            }}>
              <div style={{ width: 38, height: 38, borderRadius: "50%", display: "grid", placeItems: "center", fontSize: 20, background: isUnlocked ? "rgba(255,180,0,0.2)" : "rgba(255,255,255,0.07)", filter: isUnlocked ? "none" : "grayscale(1)" }}>{isUnlocked ? item.icon : "?"}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 6 }}>
                  <span style={{ color: isUnlocked ? "#FFD700" : "#bbb", fontSize: "clamp(9px, 2.8vw, 12px)", fontWeight: 700, letterSpacing: "0.06em" }}>{item.name}</span>
                  <span style={{ color: isUnlocked ? "#00CC66" : "#777", fontSize: "clamp(7px, 2vw, 9px)" }}>{isUnlocked ? "UNLOCKED" : `${Math.floor(progress)}/${item.target}`}</span>
                </div>
                <div style={{ color: "#777", fontSize: "clamp(7px, 2vw, 9px)", marginTop: 3 }}>{item.desc}</div>
                {!isUnlocked && <div style={{ height: 4, marginTop: 7, borderRadius: 4, overflow: "hidden", background: "rgba(255,255,255,0.08)" }}><div style={{ width: `${progress / item.target * 100}%`, height: "100%", background: "#8B5CF6" }} /></div>}
              </div>
              <div style={{ color: "#FFD700", fontSize: "clamp(7px, 2vw, 9px)", whiteSpace: "nowrap" }}>+{item.reward}</div>
            </div>
          );
        })}
      </div>

      <button onClick={() => setTick(value => value + 1)} style={{ display: "block", margin: "16px auto 0", ...backBtn, color: "#00CCFF", borderColor: "rgba(0,200,255,0.4)" }}>↻ REFRESH PROGRESS</button>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&display=swap');`}</style>
    </div>
  );
}

const backBtn: React.CSSProperties = {
  background: "transparent", border: "1px solid rgba(255,255,255,0.2)",
  borderRadius: 6, color: "#888", fontFamily: "'Orbitron', sans-serif",
  fontSize: "clamp(8px, 2.5vw, 11px)", letterSpacing: "0.1em",
  padding: "7px 10px", cursor: "pointer",
};