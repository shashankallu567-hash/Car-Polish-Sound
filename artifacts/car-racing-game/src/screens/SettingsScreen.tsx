import { useState } from "react";
import { audio } from "../game/audio";

interface Props {
  onBack: () => void;
}

export default function SettingsScreen({ onBack }: Props) {
  const [volume, setVolume] = useState(0.6);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const handleVolume = (v: number) => {
    setVolume(v);
    audio.setMasterVolume(v);
  };

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    audio.setEnabled(next);
  };

  return (
    <div style={{
      width: "100%", height: "100%",
      background: "linear-gradient(180deg, #0a0a1a 0%, #0d0d2b 100%)",
      display: "flex", flexDirection: "column", alignItems: "center",
      fontFamily: "'Orbitron', sans-serif", color: "#fff",
      padding: "0 16px 20px",
    }}>
      <div style={{ display: "flex", alignItems: "center", width: "100%", maxWidth: 400, padding: "16px 0 8px" }}>
        <button onClick={onBack} style={backBtn}>← BACK</button>
        <div style={{ flex: 1, textAlign: "center", fontSize: "clamp(14px, 5vw, 20px)", fontWeight: 700, letterSpacing: "0.15em", color: "#00CCFF", textShadow: "0 0 10px #00CCFF" }}>
          SETTINGS
        </div>
      </div>

      <div style={{ width: "100%", maxWidth: 400, marginTop: 20, display: "flex", flexDirection: "column", gap: 20 }}>
        <SettingRow label="SOUND">
          <button
            onClick={handleToggleSound}
            style={{
              padding: "8px 20px",
              fontFamily: "'Orbitron', sans-serif",
              fontSize: "clamp(9px, 2.5vw, 11px)",
              fontWeight: 700,
              letterSpacing: "0.1em",
              border: `2px solid ${soundEnabled ? "#00CC66" : "#FF4444"}`,
              borderRadius: 6,
              background: soundEnabled ? "rgba(0,200,100,0.15)" : "rgba(255,68,68,0.15)",
              color: soundEnabled ? "#00CC66" : "#FF4444",
              cursor: "pointer",
              transition: "all 0.2s",
            }}
          >
            {soundEnabled ? "ON" : "OFF"}
          </button>
        </SettingRow>

        <SettingRow label="VOLUME">
          <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1, maxWidth: 200 }}>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={volume}
              onChange={e => handleVolume(Number(e.target.value))}
              style={{ flex: 1, accentColor: "#00CCFF" }}
            />
            <span style={{ fontSize: "clamp(9px, 2.5vw, 12px)", color: "#00CCFF", minWidth: 30 }}>
              {Math.round(volume * 100)}%
            </span>
          </div>
        </SettingRow>

        <div style={{
          marginTop: 20,
          background: "rgba(255,255,255,0.04)",
          border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: 10,
          padding: "16px",
        }}>
          <div style={{ fontSize: "clamp(8px, 2vw, 10px)", color: "#888", letterSpacing: "0.2em", marginBottom: 12 }}>CONTROLS</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {[
              ["← →", "Move left / right"],
              ["SPACE / SHIFT", "Nitro boost"],
              ["ESC / P", "Pause game"],
              ["SWIPE", "Mobile controls"],
              ["DOUBLE TAP", "Nitro (mobile)"],
            ].map(([key, desc]) => (
              <div key={key} style={{ display: "flex", justifyContent: "space-between", fontSize: "clamp(8px, 2.5vw, 11px)" }}>
                <span style={{
                  background: "rgba(255,255,255,0.08)",
                  border: "1px solid rgba(255,255,255,0.15)",
                  borderRadius: 4,
                  padding: "3px 8px",
                  color: "#00CCFF",
                  letterSpacing: "0.05em",
                }}>
                  {key}
                </span>
                <span style={{ color: "#666" }}>{desc}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&display=swap');`}</style>
    </div>
  );
}

function SettingRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      background: "rgba(255,255,255,0.04)",
      border: "1px solid rgba(255,255,255,0.08)",
      borderRadius: 8,
      padding: "14px 16px",
    }}>
      <div style={{ fontSize: "clamp(9px, 2.5vw, 12px)", letterSpacing: "0.15em", color: "#aaa" }}>{label}</div>
      {children}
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
