import { storage } from "../game/storage";
import { ACHIEVEMENTS } from "../game/constants";

interface Props {
  onBack: () => void;
}

export default function LeaderboardScreen({ onBack }: Props) {
  const leaderboard = storage.getLeaderboard();
  const achievements = storage.getAchievements();
  const stats = storage.getStats();

  return (
    <div style={{
      width: "100%", height: "100%",
      background: "linear-gradient(180deg, #0a0a1a 0%, #0d0d2b 100%)",
      display: "flex", flexDirection: "column", alignItems: "center",
      fontFamily: "'Orbitron', sans-serif", color: "#fff",
      overflowY: "auto", padding: "0 16px 20px",
    }}>
      <div style={{ display: "flex", alignItems: "center", width: "100%", maxWidth: 400, padding: "16px 0 8px" }}>
        <button onClick={onBack} style={backBtn}>← BACK</button>
        <div style={{ flex: 1, textAlign: "center", fontSize: "clamp(14px, 5vw, 20px)", fontWeight: 700, letterSpacing: "0.15em", color: "#FFD700", textShadow: "0 0 10px rgba(255,215,0,0.6)" }}>
          🏆 RECORDS
        </div>
      </div>

      <div style={{
        width: "100%", maxWidth: 400, marginBottom: 20,
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: 10, padding: "14px",
      }}>
        <div style={{ fontSize: "clamp(8px, 2vw, 10px)", color: "#FFD700", letterSpacing: "0.2em", marginBottom: 12 }}>TOP RUNS</div>
        {leaderboard.length === 0 ? (
          <div style={{ textAlign: "center", color: "#444", fontSize: "clamp(9px, 2.5vw, 12px)", padding: "20px 0" }}>No runs yet. Play to set a record!</div>
        ) : leaderboard.map((e, i) => (
          <div key={i} style={{
            display: "flex", justifyContent: "space-between", alignItems: "center",
            padding: "8px 0",
            borderBottom: i < leaderboard.length - 1 ? "1px solid rgba(255,255,255,0.06)" : "none",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: "clamp(14px, 5vw, 20px)" }}>{["🥇","🥈","🥉","","","","","","",""][i] || ""}</span>
              <span style={{
                fontSize: "clamp(9px, 2.5vw, 12px)",
                color: i === 0 ? "#FFD700" : i === 1 ? "#C0C0C0" : i === 2 ? "#CD7F32" : "#888",
              }}>
                #{i + 1}
              </span>
            </div>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: "clamp(14px, 4vw, 18px)", fontWeight: 700, color: "#fff" }}>{Math.floor(e.score).toLocaleString()}</div>
              <div style={{ fontSize: "clamp(7px, 2vw, 9px)", color: "#666" }}>🪙 {e.coins} coins</div>
            </div>
            <div style={{ fontSize: "clamp(7px, 2vw, 9px)", color: "#555", textAlign: "right" }}>{e.date}</div>
          </div>
        ))}
      </div>

      <div style={{
        width: "100%", maxWidth: 400, marginBottom: 20,
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: 10, padding: "14px",
      }}>
        <div style={{ fontSize: "clamp(8px, 2vw, 10px)", color: "#00CCFF", letterSpacing: "0.2em", marginBottom: 12 }}>STATS</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {[
            { label: "TOTAL RUNS", value: stats.totalRuns },
            { label: "COINS COLLECTED", value: stats.totalCoinsCollected },
            { label: "NEAR MISSES", value: stats.totalNearMisses },
            { label: "NITRO USES", value: stats.totalNitroUses },
          ].map(({ label, value }) => (
            <div key={label} style={{
              background: "rgba(255,255,255,0.04)",
              borderRadius: 8,
              padding: "8px 10px",
              textAlign: "center",
            }}>
              <div style={{ fontSize: "clamp(7px, 1.8vw, 9px)", color: "#666", letterSpacing: "0.15em" }}>{label}</div>
              <div style={{ fontSize: "clamp(14px, 4vw, 18px)", fontWeight: 700, color: "#00CCFF" }}>{value.toLocaleString()}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{
        width: "100%", maxWidth: 400,
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: 10, padding: "14px",
      }}>
        <div style={{ fontSize: "clamp(8px, 2vw, 10px)", color: "#FFD700", letterSpacing: "0.2em", marginBottom: 12 }}>
          ACHIEVEMENTS ({achievements.length}/{ACHIEVEMENTS.length})
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {ACHIEVEMENTS.map(ach => {
            const earned = achievements.includes(ach.id);
            return (
              <div key={ach.id} style={{
                display: "flex", alignItems: "center", gap: 10,
                opacity: earned ? 1 : 0.35,
                padding: "6px 8px",
                background: earned ? "rgba(255,215,0,0.06)" : "transparent",
                borderRadius: 6,
                border: earned ? "1px solid rgba(255,215,0,0.2)" : "1px solid transparent",
              }}>
                <span style={{ fontSize: 20 }}>{ach.icon}</span>
                <div>
                  <div style={{ fontSize: "clamp(9px, 2.5vw, 11px)", fontWeight: 700, color: earned ? "#FFD700" : "#666" }}>{ach.name}</div>
                  <div style={{ fontSize: "clamp(7px, 2vw, 9px)", color: "#555" }}>{ach.desc}</div>
                </div>
                {earned && <div style={{ marginLeft: "auto", color: "#00CC66", fontSize: "clamp(8px, 2.5vw, 11px)" }}>✓</div>}
              </div>
            );
          })}
        </div>
      </div>

      <style>{`@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&display=swap');`}</style>
    </div>
  );
}

const backBtn: React.CSSProperties = {
  background: "transparent",
  border: "1px solid rgba(255,255,255,0.2)",
  borderRadius: 6,
  color: "#888",
  fontFamily: "'Orbitron', sans-serif",
  fontSize: "clamp(8px, 2.5vw, 11px)",
  letterSpacing: "0.1em",
  padding: "6px 10px",
  cursor: "pointer",
};
