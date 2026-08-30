import { useState, useCallback } from "react";
import { storage } from "../game/storage";
import { CAR_SKINS } from "../game/constants";

interface Props {
  onBack: () => void;
}

type Tab = "alltime" | "daily";

const RANK_ICONS = ["", "👑", "🥈", "🥉"];
const RANK_COLORS = ["", "#FFD700", "#C0C0C0", "#CD7F32"];

function getRankDisplay(rank: number) {
  if (rank <= 3) return { icon: RANK_ICONS[rank], color: RANK_COLORS[rank], text: "" };
  return { icon: "", color: "#aaa", text: `${rank}` };
}

export default function LeaderboardScreen({ onBack }: Props) {
  const [tab, setTab] = useState<Tab>("alltime");
  const [tick, setTick] = useState(0);

  const refresh = useCallback(() => setTick(t => t + 1), []);

  const allEntries = storage.getLeaderboard();
  const records = storage.getRecords();
  const today = new Date().toLocaleDateString();
  const entries = tab === "daily"
    ? allEntries.filter(e => e.date === today || !e.isPlayer)
    : allEntries;

  const sorted = [...entries].sort((a, b) => b.score - a.score);
  const playerIdx = sorted.findIndex(e => e.isPlayer);
  const playerRank = playerIdx >= 0 ? playerIdx + 1 : null;
  const top5 = sorted.slice(0, 5);
  const bottom3 = sorted.slice(-3);

  function buildDisplayList() {
    const rows: Array<{ entry: typeof sorted[0]; rank: number; isGap?: boolean }> = [];
    const shown = new Set<number>();

    top5.forEach((e, i) => {
      rows.push({ entry: e, rank: i + 1 });
      shown.add(i);
    });

    if (playerIdx >= 0 && playerIdx < sorted.length) {
      if (!shown.has(playerIdx)) {
        rows.push({ entry: sorted[playerIdx], rank: playerIdx + 1, isGap: true });
        shown.add(playerIdx);
      }
    }

    const bottomStart = Math.max(sorted.length - 3, 5);
    sorted.slice(bottomStart).forEach((e, i) => {
      const absIdx = bottomStart + i;
      if (!shown.has(absIdx)) {
        if (!rows.some(r => r.isGap === undefined && r.rank === absIdx + 1)) {
          rows.push({ entry: e, rank: absIdx + 1, isGap: absIdx > 5 && !shown.has(absIdx - 1) });
          shown.add(absIdx);
        }
      }
    });

    return rows;
  }

  const displayList = buildDisplayList();

  function CarThumb({ carId }: { carId: number }) {
    const skin = CAR_SKINS[carId] ?? CAR_SKINS[0];
    return (
      <img
        src={skin.src}
        alt={skin.name}
        style={{
          width: 38,
          height: 22,
          objectFit: "contain",
          filter: skin.filterHue
            ? `hue-rotate(${skin.filterHue}deg) drop-shadow(0 1px 3px rgba(0,0,0,0.6))`
            : "drop-shadow(0 1px 3px rgba(0,0,0,0.6))",
          imageRendering: "pixelated",
        }}
      />
    );
  }

  return (
    <div style={{
      width: "100%", height: "100%",
      background: "linear-gradient(180deg, #0a0a1a 0%, #0d0d2b 100%)",
      display: "flex", flexDirection: "column", alignItems: "center",
      fontFamily: "'Orbitron', sans-serif", color: "#fff",
      padding: "0 0 20px",
    }}>

      <div style={{
        display: "flex", alignItems: "center", width: "100%",
        padding: "14px 14px 8px",
        borderBottom: "1px solid rgba(255,255,255,0.07)",
      }}>
        <button onClick={onBack} style={closeBtn}>✕</button>
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
          <span style={{ fontSize: "clamp(14px, 4.5vw, 18px)" }}>🏆</span>
          <span style={{
            fontSize: "clamp(13px, 4.5vw, 17px)", fontWeight: 900, letterSpacing: "0.18em",
            color: "#fff", textShadow: "0 0 14px rgba(180,140,255,0.7)",
          }}>LEADERBOARD</span>
        </div>
        <div style={{ width: 36 }} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 5, width: "100%", maxWidth: 420, padding: "0 12px 8px", boxSizing: "border-box" }}>
        {[
          ["DISTANCE", `${Math.floor(records.longestDistance)}m`, "#00CCFF"],
          ["TOP SPEED", `${Math.floor(records.highestSpeed)}`, "#00FFAA"],
          ["COMBO", `×${records.highestCombo}`, "#FF8C00"],
          ["SURVIVAL", `${Math.floor(records.bestSurvivalTime)}s`, "#CC99FF"],
        ].map(([label, value, color]) => (
          <div key={label} style={{ textAlign: "center", padding: "7px 2px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 7 }}>
            <div style={{ color: "#666", fontSize: "clamp(5px, 1.6vw, 7px)", letterSpacing: "0.06em" }}>{label}</div>
            <div style={{ color, fontWeight: 700, fontSize: "clamp(9px, 2.7vw, 12px)", marginTop: 3 }}>{value}</div>
          </div>
        ))}
      </div>

      <div style={{
        display: "flex", gap: 6, padding: "10px 16px 8px", width: "100%",
        maxWidth: 420, boxSizing: "border-box",
      }}>
        {(["alltime", "daily"] as Tab[]).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              flex: 1,
              padding: "8px 0",
              fontSize: "clamp(8px, 2.5vw, 11px)",
              fontFamily: "'Orbitron', sans-serif",
              letterSpacing: "0.14em",
              fontWeight: 700,
              border: "none",
              borderRadius: 8,
              cursor: "pointer",
              transition: "all 0.15s",
              background: tab === t ? "#fff" : "rgba(255,255,255,0.07)",
              color: tab === t ? "#1a0a2e" : "#999",
              boxShadow: tab === t ? "0 2px 12px rgba(255,255,255,0.2)" : "none",
            }}
          >
            {t === "alltime" ? "ALL TIME" : "DAILY"}
          </button>
        ))}
      </div>

      {playerRank && playerRank > 5 && (
        <div style={{
          width: "100%", maxWidth: 420, padding: "0 16px 6px",
          boxSizing: "border-box",
        }}>
          <div style={{
            textAlign: "center",
            fontSize: "clamp(8px, 2.2vw, 10px)",
            color: "rgba(180,140,255,0.7)",
            letterSpacing: "0.1em",
          }}>
            YOUR RANK: #{playerRank} — keep racing to climb the board!
          </div>
        </div>
      )}

      <div style={{
        width: "100%", maxWidth: 420, padding: "0 12px",
        boxSizing: "border-box", flex: 1, overflow: "hidden",
      }}>
        <div style={{
          background: "rgba(30,15,60,0.8)",
          border: "1.5px solid rgba(160,100,255,0.3)",
          borderRadius: 14,
          overflow: "hidden",
          boxShadow: "0 0 30px rgba(120,60,220,0.15)",
        }}>

          <div style={{
            display: "grid",
            gridTemplateColumns: "44px 1fr 48px 68px",
            padding: "7px 12px",
            borderBottom: "1px solid rgba(255,255,255,0.08)",
          }}>
            {["RANK", "PLAYER", "CAR", "SCORE"].map(h => (
              <div key={h} style={{
                fontSize: "clamp(7px, 1.8vw, 9px)",
                color: "rgba(255,255,255,0.35)",
                letterSpacing: "0.12em",
                textAlign: h === "SCORE" ? "right" : h === "CAR" ? "center" : "left",
              }}>{h}</div>
            ))}
          </div>

          {displayList.length === 0 && (
            <div style={{ padding: "24px 12px", textAlign: "center", color: "#444", fontSize: 12 }}>
              No runs yet — play to set a record!
            </div>
          )}

          {displayList.map((row, idx) => {
            const { entry, rank, isGap } = row;
            const isYou = entry.isPlayer;
            const { icon, color, text } = getRankDisplay(rank);

            return (
              <div key={`${rank}-${idx}`}>
                {isGap && (
                  <div style={{
                    textAlign: "center",
                    padding: "3px 0",
                    fontSize: 9,
                    color: "rgba(255,255,255,0.2)",
                    letterSpacing: "0.2em",
                    background: "rgba(0,0,0,0.2)",
                  }}>• • •</div>
                )}
                <div style={{
                  display: "grid",
                  gridTemplateColumns: "44px 1fr 48px 68px",
                  alignItems: "center",
                  padding: "7px 12px",
                  borderBottom: "1px solid rgba(255,255,255,0.045)",
                  background: isYou
                    ? "linear-gradient(90deg, rgba(140,80,255,0.25) 0%, rgba(100,50,200,0.15) 100%)"
                    : rank <= 3 ? "rgba(255,215,0,0.03)" : "transparent",
                  boxShadow: isYou ? "inset 0 0 0 1px rgba(180,140,255,0.25)" : "none",
                  transition: "background 0.2s",
                }}>

                  <div style={{
                    display: "flex", alignItems: "center", justifyContent: "flex-start", gap: 4,
                    minWidth: 0,
                  }}>
                    {icon ? (
                      <span style={{ fontSize: "clamp(14px, 4.5vw, 18px)", lineHeight: 1 }}>{icon}</span>
                    ) : (
                      <span style={{
                        fontSize: "clamp(8px, 2.4vw, 11px)", fontWeight: 700,
                        color: isYou ? "#CC99FF" : color,
                        minWidth: 22, textAlign: "center",
                      }}>{text}</span>
                    )}
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: 6, overflow: "hidden" }}>
                    <span style={{ fontSize: "clamp(9px, 2.8vw, 13px)", lineHeight: 1 }}>{entry.flag}</span>
                    <span style={{
                      fontSize: "clamp(8px, 2.4vw, 11px)", fontWeight: isYou ? 800 : 500,
                      color: isYou ? "#E0C0FF" : rank <= 3 ? "#fff" : "#bbb",
                      letterSpacing: "0.05em",
                      whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                    }}>
                      {isYou ? "You" : entry.playerName}
                    </span>
                  </div>

                  <div style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
                    <CarThumb carId={entry.carId} />
                  </div>

                  <div style={{
                    textAlign: "right",
                    fontSize: "clamp(9px, 2.6vw, 12px)",
                    fontWeight: 700,
                    color: isYou ? "#CC99FF"
                      : rank === 1 ? "#FFD700"
                      : rank === 2 ? "#C0C0C0"
                      : rank === 3 ? "#CD7F32"
                      : "#ccc",
                    letterSpacing: "0.04em",
                  }}>
                    {Math.floor(entry.score).toLocaleString()}
                  </div>

                </div>
              </div>
            );
          })}

          <div style={{
            padding: "10px 12px",
            display: "flex", justifyContent: "center",
          }}>
            <button
              onClick={refresh}
              style={{
                display: "flex", alignItems: "center", gap: 7,
                padding: "8px 28px",
                background: "linear-gradient(135deg, #7B2FBE 0%, #5B1A9A 100%)",
                border: "1.5px solid rgba(180,140,255,0.35)",
                borderRadius: 22,
                color: "#E0C0FF",
                fontFamily: "'Orbitron', sans-serif",
                fontSize: "clamp(8px, 2.5vw, 11px)",
                fontWeight: 700,
                letterSpacing: "0.15em",
                cursor: "pointer",
                boxShadow: "0 0 18px rgba(120,60,220,0.3)",
              }}
            >
              <span style={{ fontSize: 13 }}>↻</span> REFRESH
            </button>
          </div>
        </div>

        <div style={{
          textAlign: "center",
          marginTop: 10,
          fontSize: "clamp(7px, 1.9vw, 9px)",
          color: "rgba(255,255,255,0.25)",
          letterSpacing: "0.06em",
        }}>
          Leaderboard auto-updates when a better score is achieved.
        </div>
      </div>

      <style>{`@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&display=swap');`}</style>
    </div>
  );
}

const closeBtn: React.CSSProperties = {
  background: "rgba(255,255,255,0.07)",
  border: "1.5px solid rgba(255,255,255,0.12)",
  borderRadius: 8,
  color: "#888",
  fontFamily: "sans-serif",
  fontSize: 14,
  width: 32,
  height: 32,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  cursor: "pointer",
  flexShrink: 0,
};
