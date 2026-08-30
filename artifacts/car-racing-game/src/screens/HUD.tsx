import { NITRO_COOLDOWN, NITRO_DURATION, GAME_WIDTH } from "../game/constants";
import type { EngineState } from "../game/engine";

interface Props {
  state: EngineState;
  onPause: () => void;
  onNitro: () => void;
  isMobile: boolean;
}

export default function HUD({ state, onPause, onNitro, isMobile }: Props) {
  const { stats, player, gameSpeed } = state;
  const now = Date.now();

  const nitroCooldownLeft = Math.max(0, player.nitroCooldownEnd - now);
  const nitroTimeLeft = player.isNitroActive ? Math.max(0, player.nitroEndTime - now) : 0;
  const nitroProgress = player.isNitroActive
    ? nitroTimeLeft / NITRO_DURATION
    : nitroCooldownLeft > 0
      ? 1 - nitroCooldownLeft / NITRO_COOLDOWN
      : 1;
  const nitroReady = !player.isNitroActive && nitroCooldownLeft === 0;

  const speedPct = Math.min(1, (gameSpeed - 4) / 16);
  const elapsed = Math.floor((now - stats.startTime) / 1000);
  const modeLabel = stats.mode === "endless" ? "ENDLESS RUN"
    : stats.mode === "time_trial" ? `TIME TRIAL • ${Math.max(0, 90 - elapsed)}s`
      : stats.mode === "survival" ? "SURVIVAL • RISING"
        : stats.mode === "daily" ? "DAILY RUN"
          : `RIVAL RACE • ${Math.max(0, 75 - elapsed)}s`;

  return (
    <div style={{
      position: "absolute",
      top: 0,
      left: 0,
      width: "100%",
      pointerEvents: "none",
      zIndex: 10,
      fontFamily: "'Orbitron', sans-serif",
      color: "#fff",
    }}>
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        padding: "10px 12px 0",
        gap: 8,
      }}>
        <div style={{
          background: "rgba(0,0,0,0.6)",
          borderRadius: 8,
          padding: "6px 12px",
          border: "1px solid rgba(255,255,255,0.1)",
          minWidth: 80,
        }}>
          <div style={{ fontSize: "clamp(7px, 1.8vw, 9px)", color: "#888", letterSpacing: "0.2em" }}>SCORE</div>
          <div style={{
            fontSize: "clamp(14px, 4vw, 18px)", fontWeight: 700,
            background: "linear-gradient(90deg, #FFD700, #FF8C00)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          }}>
            {Math.floor(stats.score).toLocaleString()}
          </div>
        </div>

        <div style={{
          background: "rgba(0,0,0,0.6)",
          borderRadius: 8,
          padding: "4px 8px",
          border: "1px solid rgba(255,255,255,0.1)",
          textAlign: "center",
        }}>
          <div style={{ fontSize: "clamp(7px, 1.8vw, 9px)", color: "#888", letterSpacing: "0.15em" }}>SPEED</div>
          <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 2 }}>
            <div style={{
              width: 60,
              height: 6,
              background: "rgba(255,255,255,0.1)",
              borderRadius: 3,
              overflow: "hidden",
            }}>
              <div style={{
                width: `${speedPct * 100}%`,
                height: "100%",
                background: `linear-gradient(90deg, #00FF88, ${speedPct > 0.7 ? "#FF4500" : "#FFCC00"})`,
                transition: "width 0.3s",
                boxShadow: `0 0 6px ${speedPct > 0.7 ? "#FF4500" : "#00FF88"}`,
              }} />
            </div>
            <span style={{ fontSize: "clamp(8px, 2vw, 10px)", color: "#00FF88", minWidth: 24 }}>
              {Math.floor(gameSpeed * 15)}
            </span>
          </div>
        </div>

        <div style={{
          background: "rgba(0,0,0,0.6)",
          borderRadius: 8,
          padding: "6px 12px",
          border: "1px solid rgba(255,215,0,0.3)",
          minWidth: 70,
        }}>
          <div style={{ fontSize: "clamp(7px, 1.8vw, 9px)", color: "#888", letterSpacing: "0.2em" }}>COINS</div>
          <div style={{ fontSize: "clamp(14px, 4vw, 18px)", fontWeight: 700, color: "#FFD700" }}>
            🪙 {stats.coins}
          </div>
        </div>

        <button
          style={{
            background: "rgba(0,0,0,0.6)",
            border: "1px solid rgba(255,255,255,0.2)",
            borderRadius: 8,
            padding: "8px 12px",
            color: "#fff",
            fontSize: 16,
            cursor: "pointer",
            pointerEvents: "auto",
            fontFamily: "'Orbitron', sans-serif",
          }}
          onClick={onPause}
        >
          ⏸
        </button>
      </div>
      <div style={{ textAlign: "center", marginTop: 5, color: "rgba(255,255,255,0.48)", fontSize: "clamp(7px, 1.8vw, 9px)", letterSpacing: "0.15em" }}>
        {modeLabel}
      </div>

      {player.isShielded && (
        <div style={{
          textAlign: "center",
          marginTop: 4,
          fontSize: "clamp(8px, 2vw, 10px)",
          color: "#00FFFF",
          letterSpacing: "0.2em",
          textShadow: "0 0 8px #00FFFF",
          animation: "pulseBadge 0.8s ease-in-out infinite alternate",
        }}>
          🛡 SHIELD ACTIVE
        </div>
      )}
      {player.isSlowMo && (
        <div style={{
          textAlign: "center",
          marginTop: 4,
          fontSize: "clamp(8px, 2vw, 10px)",
          color: "#FF00FF",
          letterSpacing: "0.2em",
          textShadow: "0 0 8px #FF00FF",
          animation: "pulseBadge 0.8s ease-in-out infinite alternate",
        }}>
          ⏱ SLOW MOTION
        </div>
      )}
      {player.isMagnetActive && (
        <div style={{
          textAlign: "center",
          marginTop: 4,
          fontSize: "clamp(8px, 2vw, 10px)",
          color: "#CC88FF",
          letterSpacing: "0.2em",
          textShadow: "0 0 8px #CC88FF",
          animation: "pulseBadge 0.6s ease-in-out infinite alternate",
        }}>
          🧲 MAGNET ACTIVE
        </div>
      )}

      {state.comboMultiplier > 1 && (
        <div style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          marginTop: 5,
        }}>
          <div style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            background: "rgba(255,80,0,0.15)",
            border: `2px solid rgba(255,${state.comboMultiplier >= 4 ? 215 : 100},0,0.7)`,
            borderRadius: 20,
            padding: "3px 14px",
            boxShadow: `0 0 ${12 + state.comboMultiplier * 4}px rgba(255,80,0,0.5)`,
            animation: "pulseBadge 0.4s ease-in-out infinite alternate",
          }}>
            <span style={{ fontSize: "clamp(10px, 3vw, 14px)" }}>
              {state.comboMultiplier >= 5 ? "🔥" : state.comboMultiplier >= 3 ? "⚡" : "💥"}
            </span>
            <span style={{
              fontSize: "clamp(9px, 2.5vw, 13px)",
              fontWeight: 900,
              color: state.comboMultiplier >= 5 ? "#FFD700" : state.comboMultiplier >= 3 ? "#FF8C00" : "#FF4500",
              letterSpacing: "0.15em",
              textShadow: `0 0 10px currentColor`,
            }}>
              ×{state.comboMultiplier} COMBO
            </span>
            <span style={{ fontSize: "clamp(7px, 1.8vw, 9px)", color: "rgba(255,255,255,0.4)", letterSpacing: "0.08em" }}>
              {["", "▮▯▯▯", "▮▮▯▯", "▮▮▮▯", "▮▮▮▮"][state.comboMultiplier - 1] ?? "▮▮▮▮"}
            </span>
          </div>
        </div>
      )}

      {isMobile && (
        <div style={{
          position: "absolute",
          bottom: -GAME_WIDTH * 0.12,
          left: "50%",
          transform: "translateX(-50%)",
          pointerEvents: "auto",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 4,
        }}>
          <button
            onClick={onNitro}
            style={{
              width: 70,
              height: 70,
              borderRadius: "50%",
              background: nitroReady
                ? "linear-gradient(135deg, #FF4500, #FF8C00)"
                : player.isNitroActive
                  ? "linear-gradient(135deg, #FF8C00, #FFD700)"
                  : "rgba(255,255,255,0.1)",
              border: `3px solid ${nitroReady ? "#FF4500" : player.isNitroActive ? "#FFD700" : "rgba(255,255,255,0.2)"}`,
              fontSize: 24,
              cursor: "pointer",
              boxShadow: nitroReady ? "0 0 20px rgba(255,69,0,0.8)" : "none",
              transition: "all 0.2s",
            }}
          >
            ⚡
          </button>
          <div style={{
            width: 70,
            height: 5,
            background: "rgba(255,255,255,0.1)",
            borderRadius: 3,
            overflow: "hidden",
          }}>
            <div style={{
              width: `${nitroProgress * 100}%`,
              height: "100%",
              background: player.isNitroActive ? "#FFD700" : "#FF4500",
              transition: "width 0.1s",
            }} />
          </div>
        </div>
      )}

      {!isMobile && (
        <div style={{
          position: "absolute",
          bottom: -50,
          right: 12,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end",
          gap: 4,
        }}>
          <div style={{
            fontSize: "clamp(7px, 1.5vw, 9px)",
            color: nitroReady ? "#FF4500" : "#888",
            letterSpacing: "0.1em",
            textShadow: nitroReady ? "0 0 6px #FF4500" : "none",
          }}>
            ⚡ NITRO {nitroReady ? "READY" : player.isNitroActive ? "ACTIVE" : "CHARGING..."}
          </div>
          <div style={{
            width: 80,
            height: 5,
            background: "rgba(255,255,255,0.1)",
            borderRadius: 3,
            overflow: "hidden",
          }}>
            <div style={{
              width: `${nitroProgress * 100}%`,
              height: "100%",
              background: player.isNitroActive ? "#FFD700" : nitroReady ? "#FF4500" : "#FF6600",
              transition: "width 0.1s",
              boxShadow: nitroReady ? "0 0 6px #FF4500" : "none",
            }} />
          </div>
        </div>
      )}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&display=swap');
        @keyframes pulseBadge {
          from { opacity: 0.7; }
          to { opacity: 1; }
        }
      `}</style>
    </div>
  );
}
