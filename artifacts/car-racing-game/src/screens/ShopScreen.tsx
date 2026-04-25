import { useState } from "react";
import { CAR_SKINS } from "../game/constants";
import { storage } from "../game/storage";

interface Props {
  onBack: () => void;
}

export default function ShopScreen({ onBack }: Props) {
  const [coins, setCoins] = useState(storage.getTotalCoins());
  const [selected, setSelected] = useState(storage.getSelectedSkin());
  const [unlocked, setUnlocked] = useState(storage.getUnlockedSkins());
  const [message, setMessage] = useState<string | null>(null);

  const buySkin = (id: number, cost: number) => {
    if (!storage.spendCoins(cost)) {
      setMessage("Not enough coins!");
      setTimeout(() => setMessage(null), 2000);
      return;
    }
    storage.unlockSkin(id);
    setUnlocked(storage.getUnlockedSkins());
    setCoins(storage.getTotalCoins());
    setMessage("Unlocked!");
    setTimeout(() => setMessage(null), 2000);
  };

  const selectSkin = (id: number) => {
    storage.setSelectedSkin(id);
    setSelected(id);
  };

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
        <div style={{ flex: 1, textAlign: "center", fontSize: "clamp(14px, 5vw, 20px)", fontWeight: 700, letterSpacing: "0.15em", color: "#00CCFF", textShadow: "0 0 10px #00CCFF" }}>
          GARAGE
        </div>
        <div style={{ fontSize: "clamp(10px, 3vw, 13px)", color: "#FFD700" }}>🪙 {coins}</div>
      </div>

      {message && (
        <div style={{
          padding: "8px 20px", borderRadius: 8,
          background: message.includes("enough") ? "rgba(255,0,0,0.2)" : "rgba(0,200,100,0.2)",
          border: `1px solid ${message.includes("enough") ? "#FF4444" : "#00CC66"}`,
          color: message.includes("enough") ? "#FF4444" : "#00CC66",
          fontSize: "clamp(9px, 2.5vw, 12px)", letterSpacing: "0.1em",
          marginBottom: 12,
        }}>
          {message}
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 14, width: "100%", maxWidth: 400 }}>
        {CAR_SKINS.map(skin => {
          const isUnlocked = unlocked.includes(skin.id);
          const isSelected = selected === skin.id;
          return (
            <div key={skin.id} style={{
              background: isSelected ? "rgba(0,200,255,0.1)" : "rgba(255,255,255,0.04)",
              border: `2px solid ${isSelected ? "#00CCFF" : "rgba(255,255,255,0.1)"}`,
              borderRadius: 12,
              padding: "14px 16px",
              display: "flex",
              alignItems: "center",
              gap: 14,
              boxShadow: isSelected ? "0 0 16px rgba(0,200,255,0.3)" : "none",
              transition: "all 0.2s",
            }}>
              <img
                src={skin.src}
                alt={skin.name}
                style={{
                  width: 48, height: 80,
                  objectFit: "contain",
                  filter: isUnlocked ? "none" : "grayscale(1) opacity(0.4)",
                  transition: "filter 0.3s",
                }}
              />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: "clamp(12px, 4vw, 15px)", fontWeight: 700, letterSpacing: "0.1em" }}>{skin.name}</div>
                {skin.cost === 0 && <div style={{ fontSize: "clamp(8px, 2.5vw, 10px)", color: "#00CC66", letterSpacing: "0.1em", marginTop: 2 }}>FREE</div>}
                {skin.cost > 0 && !isUnlocked && (
                  <div style={{ fontSize: "clamp(8px, 2.5vw, 10px)", color: "#FFD700", marginTop: 2 }}>🪙 {skin.cost}</div>
                )}
                {isUnlocked && <div style={{ fontSize: "clamp(8px, 2.5vw, 10px)", color: "#00CC66", marginTop: 2 }}>✓ UNLOCKED</div>}
              </div>
              {isUnlocked ? (
                <button
                  onClick={() => selectSkin(skin.id)}
                  style={{
                    padding: "8px 14px",
                    fontSize: "clamp(8px, 2.5vw, 10px)",
                    fontFamily: "'Orbitron', sans-serif",
                    fontWeight: 700,
                    border: `2px solid ${isSelected ? "#00CCFF" : "rgba(255,255,255,0.3)"}`,
                    borderRadius: 6,
                    background: isSelected ? "rgba(0,200,255,0.2)" : "transparent",
                    color: isSelected ? "#00CCFF" : "#fff",
                    cursor: isSelected ? "default" : "pointer",
                    letterSpacing: "0.1em",
                    transition: "all 0.2s",
                  }}
                >
                  {isSelected ? "SELECTED" : "SELECT"}
                </button>
              ) : (
                <button
                  onClick={() => buySkin(skin.id, skin.cost)}
                  style={{
                    padding: "8px 14px",
                    fontSize: "clamp(8px, 2.5vw, 10px)",
                    fontFamily: "'Orbitron', sans-serif",
                    fontWeight: 700,
                    border: "2px solid #FFD700",
                    borderRadius: 6,
                    background: "rgba(255,215,0,0.1)",
                    color: "#FFD700",
                    cursor: "pointer",
                    letterSpacing: "0.1em",
                    transition: "all 0.2s",
                  }}
                >
                  BUY
                </button>
              )}
            </div>
          );
        })}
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
