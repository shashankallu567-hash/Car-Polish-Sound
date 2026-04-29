import { useState } from "react";
import { storage } from "../game/storage";

interface Props {
  onLogin: (username: string) => void;
}

export default function LoginScreen({ onLogin }: Props) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = () => {
    const trimmed = name.trim();
    if (!trimmed) { setError("Enter a username to continue"); return; }
    if (trimmed.length < 2) { setError("At least 2 characters required"); return; }
    if (trimmed.length > 16) { setError("Max 16 characters"); return; }
    storage.setProfile({ username: trimmed, avatar: 0 });
    onLogin(trimmed);
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSubmit();
  };

  return (
    <div style={{
      width: "100%", height: "100%",
      background: "linear-gradient(180deg, #050510 0%, #0a0a20 50%, #0d0520 100%)",
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      fontFamily: "'Orbitron', sans-serif", color: "#fff",
      position: "relative", overflow: "hidden",
    }}>
      <div style={{
        position: "absolute", inset: 0, pointerEvents: "none",
        background: "radial-gradient(ellipse 60% 50% at 50% 50%, rgba(255,100,0,0.06) 0%, transparent 70%)",
      }} />

      <div style={{
        fontSize: "clamp(28px, 10vw, 44px)",
        fontWeight: 900,
        letterSpacing: "0.12em",
        background: "linear-gradient(90deg, #FF4500, #FF8C00, #FFD700)",
        WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent",
        textShadow: "none",
        filter: "drop-shadow(0 0 20px rgba(255,100,0,0.5))",
        marginBottom: 6,
      }}>
        TURBO RUSH
      </div>
      <div style={{ fontSize: "clamp(8px, 2.5vw, 11px)", color: "#FF6600", letterSpacing: "0.35em", marginBottom: 48, opacity: 0.8 }}>
        ENDLESS RACING
      </div>

      <div style={{
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.12)",
        borderRadius: 16,
        padding: "32px 28px",
        width: "100%",
        maxWidth: 320,
        display: "flex",
        flexDirection: "column",
        gap: 16,
        backdropFilter: "blur(10px)",
        boxShadow: "0 8px 40px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.06)",
      }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: "clamp(12px, 4vw, 16px)", fontWeight: 700, letterSpacing: "0.15em", color: "#00CCFF", textShadow: "0 0 12px rgba(0,200,255,0.5)" }}>
            ENTER YOUR NAME
          </div>
          <div style={{ fontSize: "clamp(7px, 2vw, 9px)", color: "#555", marginTop: 4, letterSpacing: "0.1em" }}>
            SAVED LOCALLY · NO ACCOUNT NEEDED
          </div>
        </div>

        <input
          type="text"
          value={name}
          onChange={e => { setName(e.target.value); setError(""); }}
          onKeyDown={handleKey}
          placeholder="YOUR CALLSIGN"
          maxLength={16}
          autoFocus
          style={{
            background: "rgba(0,200,255,0.05)",
            border: `1px solid ${error ? "rgba(255,80,80,0.6)" : "rgba(0,200,255,0.3)"}`,
            borderRadius: 8,
            padding: "12px 16px",
            color: "#fff",
            fontFamily: "'Orbitron', sans-serif",
            fontSize: "clamp(10px, 3vw, 13px)",
            letterSpacing: "0.1em",
            outline: "none",
            textAlign: "center",
            transition: "border-color 0.2s, box-shadow 0.2s",
            boxShadow: error ? "0 0 0 2px rgba(255,80,80,0.2)" : "0 0 0 0 transparent",
            width: "100%",
            boxSizing: "border-box",
          }}
        />

        {error && (
          <div style={{ fontSize: "clamp(7px, 2vw, 9px)", color: "#FF6666", textAlign: "center", letterSpacing: "0.08em", marginTop: -8 }}>
            {error}
          </div>
        )}

        <button
          onClick={handleSubmit}
          style={{
            padding: "14px",
            background: name.trim().length >= 2
              ? "linear-gradient(135deg, #FF4500 0%, #FF8C00 100%)"
              : "rgba(255,255,255,0.06)",
            border: name.trim().length >= 2
              ? "none"
              : "1px solid rgba(255,255,255,0.1)",
            borderRadius: 8,
            color: name.trim().length >= 2 ? "#fff" : "#444",
            fontFamily: "'Orbitron', sans-serif",
            fontSize: "clamp(10px, 3vw, 13px)",
            fontWeight: 700,
            letterSpacing: "0.2em",
            cursor: name.trim().length >= 2 ? "pointer" : "default",
            transition: "all 0.2s",
            boxShadow: name.trim().length >= 2 ? "0 0 20px rgba(255,69,0,0.4)" : "none",
          }}
        >
          START RACING →
        </button>
      </div>

      <div style={{ marginTop: 32, fontSize: "clamp(6px, 1.8vw, 8px)", color: "#333", letterSpacing: "0.15em", textAlign: "center" }}>
        USE ARROW KEYS OR SWIPE TO DRIVE
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&display=swap');
        input::placeholder { color: rgba(255,255,255,0.2); }
        input:focus { border-color: rgba(0,200,255,0.6) !important; box-shadow: 0 0 0 3px rgba(0,200,255,0.1) !important; }
      `}</style>
    </div>
  );
}
