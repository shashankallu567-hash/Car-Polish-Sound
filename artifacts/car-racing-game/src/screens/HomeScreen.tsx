import { useEffect, useState } from "react";
import { storage } from "../game/storage";
import { getTodaysChallenge } from "../game/constants";
import type { GameMode } from "../game/types";

interface Props {
  username?: string;
  onPlay: (mode: GameMode) => void;
  onShop: () => void;
  onLeaderboard: () => void;
  onAchievements: () => void;
  onSettings: () => void;
}

export default function HomeScreen({ username, onPlay, onShop, onLeaderboard, onAchievements, onSettings }: Props) {
  const [highScore, setHighScore] = useState(0);
  const [totalCoins, setTotalCoins] = useState(0);
  const [dailyAvail, setDailyAvail] = useState(false);
  const [dailyClaimed, setDailyClaimed] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const [challengeDone, setChallengeDone] = useState(false);
  const [challengeProgress, setChallengeProgress] = useState(0);
  const [mode, setMode] = useState<GameMode>("endless");
  const [progression, setProgression] = useState(storage.getProgression());
  const [streak, setStreak] = useState(storage.getDailyStreak());

  const todaysChallenge = getTodaysChallenge();

  useEffect(() => {
    setHighScore(storage.getHighScore());
    setTotalCoins(storage.getTotalCoins());
    const last = storage.getLastDailyReward();
    const today = new Date().toDateString();
    setDailyAvail(last !== today);
    const chalState = storage.getDailyChallengeState();
    setChallengeDone(chalState.date === today && chalState.completed);
    setChallengeProgress(chalState.date === today ? chalState.progress ?? 0 : 0);
    setProgression(storage.getProgression());
    setStreak(storage.getDailyStreak());
  }, []);

  const claimDaily = () => {
    if (!dailyAvail || dailyClaimed) return;
    const reward = 50 + Math.floor(Math.random() * 50);
    const previous = storage.getLastDailyReward();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const nextStreak = previous === yesterday.toDateString() ? storage.getDailyStreak() + 1 : 1;
    storage.addCoins(reward);
    storage.setLastDailyReward(new Date().toDateString());
    storage.setDailyStreak(nextStreak);
    setTotalCoins(storage.getTotalCoins());
    setDailyAvail(false);
    setDailyClaimed(true);
    setStreak(nextStreak);
  };

  const btnStyle = (id: string, primary = false): React.CSSProperties => ({
    padding: "14px 32px",
    fontSize: "clamp(12px, 3.5vw, 15px)",
    fontFamily: "'Orbitron', sans-serif",
    fontWeight: 700,
    letterSpacing: "0.1em",
    border: primary ? "2px solid #FF4500" : "2px solid rgba(0,200,255,0.5)",
    borderRadius: 8,
    background: primary
      ? "linear-gradient(135deg, #FF4500, #FF8C00)"
      : hovered === id
        ? "rgba(0,200,255,0.15)"
        : "rgba(0,200,255,0.07)",
    color: primary ? "#fff" : "#00CCFF",
    cursor: "pointer",
    transition: "all 0.2s ease",
    transform: hovered === id ? "scale(1.04)" : "scale(1)",
    boxShadow: primary
      ? "0 0 20px rgba(255,69,0,0.5)"
      : hovered === id
        ? "0 0 16px rgba(0,200,255,0.4)"
        : "0 0 8px rgba(0,200,255,0.15)",
    width: "100%",
    maxWidth: 280,
    textAlign: "center",
    userSelect: "none",
    WebkitTapHighlightColor: "transparent",
  });

  const modes: { id: GameMode; label: string; detail: string; icon: string }[] = [
    { id: "endless", label: "ENDLESS", detail: "Beat your best", icon: "∞" },
    { id: "time_trial", label: "TIME", detail: "90 second sprint", icon: "⏱" },
    { id: "survival", label: "SURVIVE", detail: "Traffic ramps up", icon: "◆" },
    { id: "daily", label: "DAILY", detail: todaysChallenge.title, icon: "★" },
    { id: "rival", label: "RIVAL", detail: "75 second showdown", icon: "⚑" },
  ];

  return (
    <div style={{
      width: "100%",
      height: "100%",
      background: "linear-gradient(180deg, #0a0a1a 0%, #0d0d2b 100%)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      fontFamily: "'Orbitron', sans-serif",
      color: "#fff",
      overflowY: "auto",
      paddingBottom: 20,
    }}>
      <div style={{
        marginTop: "clamp(20px, 6vh, 50px)",
        fontSize: "clamp(26px, 8vw, 48px)",
        fontWeight: 900,
        letterSpacing: "0.08em",
        textAlign: "center",
        background: "linear-gradient(135deg, #FF4500, #FF8C00, #FFD700)",
        WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent",
        filter: "drop-shadow(0 0 12px rgba(255,69,0,0.6))",
        lineHeight: 1.1,
      }}>
        TURBO RUSH
      </div>

      <div style={{ color: "#00CCFF", fontSize: "clamp(8px, 2.5vw, 11px)", letterSpacing: "0.3em", marginTop: 6, textShadow: "0 0 8px #00CCFF" }}>
        ENDLESS RACING
      </div>

      {username && (
        <div style={{
          marginTop: 10,
          fontSize: "clamp(8px, 2.2vw, 10px)",
          color: "#FF8844",
          letterSpacing: "0.15em",
          background: "rgba(255,100,0,0.08)",
          border: "1px solid rgba(255,100,0,0.2)",
          borderRadius: 20,
          padding: "4px 14px",
          textShadow: "0 0 6px rgba(255,100,0,0.4)",
        }}>
          👤 {username.toUpperCase()}
        </div>
      )}

      <div style={{
        margin: "clamp(16px, 4vh, 30px) 0",
        display: "flex",
        gap: "clamp(16px, 4vw, 32px)",
        padding: "12px 24px",
        background: "rgba(255,255,255,0.04)",
        borderRadius: 10,
        border: "1px solid rgba(255,255,255,0.08)",
      }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: "clamp(7px, 2vw, 10px)", color: "#888", letterSpacing: "0.2em", marginBottom: 2 }}>BEST SCORE</div>
          <div style={{ fontSize: "clamp(16px, 5vw, 22px)", fontWeight: 700, color: "#FFD700", textShadow: "0 0 8px rgba(255,215,0,0.5)" }}>
            {Math.floor(highScore).toLocaleString()}
          </div>
        </div>
         <div style={{ width: 1, background: "rgba(255,255,255,0.1)" }} />
         <div style={{ textAlign: "center" }}>
           <div style={{ fontSize: "clamp(7px, 2vw, 10px)", color: "#888", letterSpacing: "0.2em", marginBottom: 2 }}>STREAK</div>
           <div style={{ fontSize: "clamp(16px, 5vw, 22px)", fontWeight: 700, color: "#FF8844", textShadow: "0 0 8px rgba(255,100,0,0.5)" }}>
             {streak}D
           </div>
         </div>
         <div style={{ width: 1, background: "rgba(255,255,255,0.1)" }} />
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: "clamp(7px, 2vw, 10px)", color: "#888", letterSpacing: "0.2em", marginBottom: 2 }}>COINS</div>
          <div style={{ fontSize: "clamp(16px, 5vw, 22px)", fontWeight: 700, color: "#FFD700", textShadow: "0 0 8px rgba(255,215,0,0.5)" }}>
            🪙 {totalCoins.toLocaleString()}
          </div>
        </div>
      </div>

      <div style={{
        width: "100%", maxWidth: 280, marginBottom: 10,
        background: challengeDone
          ? "rgba(0,200,100,0.08)"
          : "rgba(255,180,0,0.06)",
        border: `1.5px solid ${challengeDone ? "rgba(0,200,100,0.4)" : "rgba(255,180,0,0.35)"}`,
        borderRadius: 12,
        padding: "10px 14px",
        boxShadow: challengeDone
          ? "0 0 14px rgba(0,200,100,0.15)"
          : "0 0 14px rgba(255,180,0,0.12)",
      }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
          <div style={{
            fontSize: "clamp(7px, 2vw, 9px)", letterSpacing: "0.18em",
            color: challengeDone ? "#00CC66" : "#FFB300",
            fontWeight: 700,
          }}>
            {challengeDone ? "✓ CHALLENGE COMPLETE" : "📅 DAILY CHALLENGE"}
          </div>
          <div style={{
            fontSize: "clamp(7px, 2vw, 9px)",
            color: challengeDone ? "#00CC66" : "#FFD700",
            letterSpacing: "0.1em",
            background: challengeDone ? "rgba(0,200,100,0.15)" : "rgba(255,215,0,0.15)",
            border: `1px solid ${challengeDone ? "rgba(0,200,100,0.3)" : "rgba(255,215,0,0.3)"}`,
            borderRadius: 20,
            padding: "2px 8px",
          }}>
            +{todaysChallenge.reward} 🪙
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: "clamp(18px, 5vw, 22px)" }}>{todaysChallenge.icon}</span>
          <div>
            <div style={{
              fontSize: "clamp(9px, 2.8vw, 12px)", fontWeight: 700,
              color: challengeDone ? "#00DD77" : "#fff",
              letterSpacing: "0.06em",
            }}>
              {todaysChallenge.title}
            </div>
            <div style={{
              fontSize: "clamp(7px, 2vw, 9px)",
              color: challengeDone ? "rgba(0,200,100,0.7)" : "rgba(255,255,255,0.5)",
            }}>
              {todaysChallenge.desc}
            </div>
          </div>
        </div>
        <div style={{ marginTop: 8 }}>
          <div style={{ height: 5, borderRadius: 4, overflow: "hidden", background: "rgba(255,255,255,0.1)" }}>
            <div style={{
              width: `${challengeDone ? 100 : Math.min(100, challengeProgress / todaysChallenge.target * 100)}%`,
              height: "100%",
              background: challengeDone ? "#00CC66" : "#FFB300",
              transition: "width 0.4s",
            }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4, fontSize: "clamp(7px, 2vw, 9px)", color: challengeDone ? "#00CC66" : "#777" }}>
            <span>{challengeDone ? "READY FOR TOMORROW" : `${Math.floor(challengeProgress)} / ${todaysChallenge.target}`}</span>
            <span>{challengeDone ? "CLAIMED" : "IN PROGRESS"}</span>
          </div>
        </div>
      </div>

      <div style={{ width: "100%", maxWidth: 280, margin: "0 0 12px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
          <span style={{ color: "#00CCFF", fontSize: "clamp(8px, 2.3vw, 10px)", letterSpacing: "0.16em", fontWeight: 700 }}>DRIVE PROFILE</span>
          <span style={{ color: "#FFD700", fontSize: "clamp(9px, 2.5vw, 12px)", fontWeight: 700 }}>LV {progression.level}</span>
        </div>
        <div style={{ height: 7, borderRadius: 5, background: "rgba(255,255,255,0.08)", overflow: "hidden", border: "1px solid rgba(0,200,255,0.15)" }}>
          <div style={{ width: `${Math.min(100, progression.xp / storage.getXpForNextLevel(progression.level) * 100)}%`, height: "100%", background: "linear-gradient(90deg, #00CCFF, #8B5CF6)", boxShadow: "0 0 10px rgba(0,200,255,0.5)" }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4, fontSize: "clamp(7px, 2vw, 9px)", color: "#667" }}>
          <span>{progression.xp} XP</span>
          <span>{storage.getXpForNextLevel(progression.level)} TO NEXT LEVEL</span>
        </div>
      </div>

      <div style={{ width: "100%", maxWidth: 280, marginBottom: 12 }}>
        <div style={{ color: "#888", fontSize: "clamp(7px, 2vw, 9px)", letterSpacing: "0.16em", marginBottom: 6 }}>SELECT RUN TYPE</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 4 }}>
          {modes.map(item => (
            <button key={item.id} onClick={() => setMode(item.id)} title={item.detail} style={{
              border: `1px solid ${mode === item.id ? "#FF6600" : "rgba(255,255,255,0.12)"}`,
              background: mode === item.id ? "rgba(255,90,0,0.18)" : "rgba(255,255,255,0.04)",
              borderRadius: 7, color: mode === item.id ? "#FFB000" : "#777",
              padding: "7px 2px", cursor: "pointer", fontFamily: "'Orbitron', sans-serif",
              fontSize: "clamp(12px, 3.5vw, 16px)", transition: "all 0.2s",
              boxShadow: mode === item.id ? "0 0 10px rgba(255,90,0,0.25)" : "none",
            }}>
              <div>{item.icon}</div>
              <div style={{ fontSize: "clamp(5px, 1.5vw, 7px)", marginTop: 3, letterSpacing: "0.03em" }}>{item.label}</div>
            </button>
          ))}
        </div>
        <div style={{ textAlign: "center", color: "#FF8844", fontSize: "clamp(7px, 2vw, 9px)", marginTop: 5, letterSpacing: "0.08em" }}>
          {modes.find(item => item.id === mode)?.detail}
        </div>
      </div>

      {(dailyAvail || dailyClaimed) && (
        <button
          style={{
            ...btnStyle("daily"),
            marginBottom: 12,
            background: dailyClaimed
              ? "rgba(0,200,100,0.15)"
              : "linear-gradient(135deg, rgba(255,215,0,0.2), rgba(255,140,0,0.2))",
            border: `2px solid ${dailyClaimed ? "#00CC66" : "#FFD700"}`,
            color: dailyClaimed ? "#00CC66" : "#FFD700",
            boxShadow: `0 0 16px ${dailyClaimed ? "rgba(0,200,100,0.3)" : "rgba(255,215,0,0.4)"}`,
          }}
          onClick={claimDaily}
          onMouseEnter={() => setHovered("daily")}
          onMouseLeave={() => setHovered(null)}
        >
          {dailyClaimed ? "✓ DAILY REWARD CLAIMED!" : "🎁 CLAIM DAILY REWARD"}
        </button>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 12, width: "100%", alignItems: "center", padding: "0 20px" }}>
        <button style={btnStyle("play", true)} onClick={() => onPlay(mode)}
          onMouseEnter={() => setHovered("play")} onMouseLeave={() => setHovered(null)}>
          ▶ PLAY
        </button>
        <button style={btnStyle("shop")} onClick={onShop}
          onMouseEnter={() => setHovered("shop")} onMouseLeave={() => setHovered(null)}>
          🛒 SHOP
        </button>
        <button style={btnStyle("lb")} onClick={onLeaderboard}
          onMouseEnter={() => setHovered("lb")} onMouseLeave={() => setHovered(null)}>
          🏆 LEADERBOARD
        </button>
        <button style={btnStyle("achievements")} onClick={onAchievements}
          onMouseEnter={() => setHovered("achievements")} onMouseLeave={() => setHovered(null)}>
          ★ ACHIEVEMENTS
        </button>
        <button style={btnStyle("settings")} onClick={onSettings}
          onMouseEnter={() => setHovered("settings")} onMouseLeave={() => setHovered(null)}>
          ⚙ SETTINGS
        </button>
      </div>

      <div style={{
        marginTop: "auto",
        paddingTop: 16,
        fontSize: "clamp(8px, 2vw, 10px)",
        color: "rgba(255,255,255,0.2)",
        letterSpacing: "0.15em",
      }}>
        TAP / SWIPE / ARROW KEYS
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&display=swap');
      `}</style>
    </div>
  );
}
