import { useState } from "react";
import { audio } from "../game/audio";
import { storage } from "../game/storage";
import type { WeatherMode } from "../game/types";

const WEATHER_OPTIONS: { mode: WeatherMode; label: string; icon: string; color: string }[] = [
  { mode: "clear", label: "CLEAR DAY", icon: "☀️", color: "#FFD700" },
  { mode: "rain", label: "RAIN", icon: "🌧️", color: "#4488FF" },
  { mode: "night", label: "NIGHT", icon: "🌙", color: "#8866FF" },
];

interface Props {
  onBack: () => void;
}

export default function SettingsScreen({ onBack }: Props) {
  const savedAudio = storage.getAudioSettings();
  const [music, setMusic] = useState(savedAudio.music);
  const [sfx, setSfx] = useState(savedAudio.sfx);
  const [engineVolume, setEngineVolume] = useState(savedAudio.engine);
  const [soundEnabled, setSoundEnabled] = useState(savedAudio.enabled);
  const [weather, setWeather] = useState<WeatherMode>(storage.getWeather());

  const handleWeather = (mode: WeatherMode) => {
    setWeather(mode);
    storage.setWeather(mode);
  };

  const saveAudio = (next: { music?: number; sfx?: number; engine?: number; enabled?: boolean }) => {
    const settings = { music, sfx, engine: engineVolume, enabled: soundEnabled, ...next };
    storage.setAudioSettings(settings);
  };

  const handleVolume = (v: number) => {
    setMusic(v);
    audio.setMasterVolume(v);
    saveAudio({ music: v });
  };

  const handleSfx = (v: number) => {
    setSfx(v);
    audio.setSfxVolume(v);
    saveAudio({ sfx: v });
  };

  const handleEngine = (v: number) => {
    setEngineVolume(v);
    audio.setEngineVolume(v);
    saveAudio({ engine: v });
  };

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    audio.setEnabled(next);
    saveAudio({ enabled: next });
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

         <SettingRow label="MUSIC">
          <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1, maxWidth: 200 }}>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
               value={music}
               onChange={e => handleVolume(Number(e.target.value))}
              style={{ flex: 1, accentColor: "#00CCFF" }}
            />
            <span style={{ fontSize: "clamp(9px, 2.5vw, 12px)", color: "#00CCFF", minWidth: 30 }}>
               {Math.round(music * 100)}%
            </span>
          </div>
        </SettingRow>

        <VolumeRow label="SFX" value={sfx} onChange={handleSfx} />
        <VolumeRow label="ENGINE" value={engineVolume} onChange={handleEngine} />

        <div style={{
          background: "rgba(255,255,255,0.04)",
          border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: 8, padding: "14px 16px",
        }}>
          <div style={{ fontSize: "clamp(9px, 2.5vw, 12px)", letterSpacing: "0.15em", color: "#aaa", marginBottom: 10 }}>WEATHER MODE</div>
          <div style={{ display: "flex", gap: 8 }}>
            {WEATHER_OPTIONS.map(opt => (
              <button
                key={opt.mode}
                onClick={() => handleWeather(opt.mode)}
                style={{
                  flex: 1, padding: "10px 4px",
                  border: `2px solid ${weather === opt.mode ? opt.color : "rgba(255,255,255,0.1)"}`,
                  borderRadius: 8,
                  background: weather === opt.mode ? `${opt.color}22` : "transparent",
                  color: weather === opt.mode ? opt.color : "#666",
                  fontFamily: "'Orbitron', sans-serif",
                  fontSize: "clamp(7px, 2vw, 9px)",
                  fontWeight: 700, letterSpacing: "0.06em",
                  cursor: "pointer",
                  transition: "all 0.2s",
                  display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
                  boxShadow: weather === opt.mode ? `0 0 10px ${opt.color}44` : "none",
                }}
              >
                <span style={{ fontSize: 18 }}>{opt.icon}</span>
                {opt.label}
              </button>
            ))}
          </div>
          <div style={{ fontSize: "clamp(7px, 2vw, 9px)", color: "#555", marginTop: 8, textAlign: "center" }}>
            Weather applies on next game start
          </div>
        </div>

        <div style={{
          marginTop: 4,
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

function VolumeRow({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return (
    <SettingRow label={label}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1, maxWidth: 200 }}>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={value}
          onChange={e => onChange(Number(e.target.value))}
          style={{ flex: 1, accentColor: "#00CCFF" }}
        />
        <span style={{ fontSize: "clamp(9px, 2.5vw, 12px)", color: "#00CCFF", minWidth: 30 }}>
          {Math.round(value * 100)}%
        </span>
      </div>
    </SettingRow>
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
