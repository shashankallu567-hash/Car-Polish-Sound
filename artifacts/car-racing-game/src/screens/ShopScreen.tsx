import { useState } from "react";
import { CAR_SKINS, UPGRADES, MAX_UPGRADE_LEVEL } from "../game/constants";
import { storage } from "../game/storage";
import type { UpgradeLevels } from "../game/types";

interface Props {
  onBack: () => void;
}

type Tab = "skins" | "upgrades";

export default function ShopScreen({ onBack }: Props) {
  const [tab, setTab] = useState<Tab>("skins");
  const [coins, setCoins] = useState(storage.getTotalCoins());
  const [selected, setSelected] = useState(storage.getSelectedSkin());
  const [unlocked, setUnlocked] = useState(storage.getUnlockedSkins());
  const [upgrades, setUpgrades] = useState<UpgradeLevels>(storage.getUpgrades());
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);

  const showMsg = (text: string, ok: boolean) => {
    setMessage({ text, ok });
    setTimeout(() => setMessage(null), 2000);
  };

  const buySkin = (id: number, cost: number) => {
    if (!storage.spendCoins(cost)) { showMsg("Not enough coins!", false); return; }
    storage.unlockSkin(id);
    setUnlocked(storage.getUnlockedSkins());
    setCoins(storage.getTotalCoins());
    showMsg("Car unlocked! 🎉", true);
  };

  const selectSkin = (id: number) => {
    storage.setSelectedSkin(id);
    setSelected(id);
  };

  const buyUpgrade = (key: keyof UpgradeLevels) => {
    const level = upgrades[key];
    if (level >= MAX_UPGRADE_LEVEL) { showMsg("Max level reached!", false); return; }
    const cost = UPGRADES[key].costs[level];
    if (!storage.spendCoins(cost)) { showMsg("Not enough coins!", false); return; }
    const next = { ...upgrades, [key]: level + 1 };
    storage.setUpgrades(next);
    setUpgrades(next);
    setCoins(storage.getTotalCoins());
    showMsg(`${UPGRADES[key].name} upgraded to Lv${level + 1}! ✨`, true);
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

      <div style={{ display: "flex", gap: 8, marginBottom: 14, background: "rgba(255,255,255,0.05)", borderRadius: 10, padding: 4, width: "100%", maxWidth: 400 }}>
        {(["skins", "upgrades"] as Tab[]).map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            flex: 1, padding: "8px 0",
            borderRadius: 7, border: "none",
            background: tab === t ? "rgba(0,200,255,0.2)" : "transparent",
            color: tab === t ? "#00CCFF" : "#888",
            fontFamily: "'Orbitron', sans-serif",
            fontSize: "clamp(8px, 2.5vw, 11px)",
            fontWeight: 700, letterSpacing: "0.1em",
            cursor: "pointer",
            boxShadow: tab === t ? "0 0 10px rgba(0,200,255,0.2)" : "none",
            transition: "all 0.2s",
          }}>
            {t === "skins" ? "🚗 CARS" : "⚙️ UPGRADES"}
          </button>
        ))}
      </div>

      {message && (
        <div style={{
          padding: "8px 20px", borderRadius: 8,
          background: message.ok ? "rgba(0,200,100,0.15)" : "rgba(255,0,0,0.15)",
          border: `1px solid ${message.ok ? "#00CC66" : "#FF4444"}`,
          color: message.ok ? "#00CC66" : "#FF4444",
          fontSize: "clamp(9px, 2.5vw, 12px)", letterSpacing: "0.1em",
          marginBottom: 12, width: "100%", maxWidth: 400, textAlign: "center",
        }}>
          {message.text}
        </div>
      )}

      {tab === "skins" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 12, width: "100%", maxWidth: 400 }}>
          {CAR_SKINS.map(skin => {
            const isUnlocked = unlocked.includes(skin.id);
            const isSelected = selected === skin.id;
            return (
              <div key={skin.id} style={{
                background: isSelected ? "rgba(0,200,255,0.08)" : "rgba(255,255,255,0.04)",
                border: `2px solid ${isSelected ? "#00CCFF" : "rgba(255,255,255,0.1)"}`,
                borderRadius: 12, padding: "12px 14px",
                display: "flex", alignItems: "center", gap: 12,
                boxShadow: isSelected ? "0 0 14px rgba(0,200,255,0.25)" : "none",
                transition: "all 0.2s",
              }}>
                <img src={skin.src} alt={skin.name} style={{ width: 40, height: 68, objectFit: "contain", filter: isUnlocked ? (skin.filterHue > 0 ? `hue-rotate(${skin.filterHue}deg) saturate(1.4) brightness(1.1)` : "none") : "grayscale(1) opacity(0.4)", transition: "filter 0.3s" }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: "clamp(11px, 3.5vw, 14px)", fontWeight: 700, letterSpacing: "0.08em" }}>{skin.name}</div>
                  <div style={{ fontSize: "clamp(7px, 2vw, 9px)", color: "#AADDFF", marginTop: 1 }}>{skin.desc}</div>
                  <div style={{ display: "flex", gap: 6, marginTop: 3 }}>
                    <span style={{ fontSize: "clamp(6px, 1.8vw, 8px)", color: "#FF8844" }}>⚡ {(skin.speedMult * 100).toFixed(0)}%</span>
                    <span style={{ fontSize: "clamp(6px, 1.8vw, 8px)", color: "#44FFAA" }}>🔧 {(skin.handlingMult * 100).toFixed(0)}%</span>
                  </div>
                  {skin.cost === 0
                    ? <div style={{ fontSize: "clamp(7px, 2vw, 9px)", color: "#00CC66", marginTop: 2 }}>FREE STARTER</div>
                    : isUnlocked
                      ? <div style={{ fontSize: "clamp(7px, 2vw, 9px)", color: "#00CC66", marginTop: 2 }}>✓ UNLOCKED</div>
                      : <div style={{ fontSize: "clamp(7px, 2vw, 9px)", color: "#FFD700", marginTop: 2 }}>🪙 {skin.cost}</div>
                  }
                </div>
                {isUnlocked ? (
                  <button onClick={() => selectSkin(skin.id)} style={{ ...shopBtn, borderColor: isSelected ? "#00CCFF" : "rgba(255,255,255,0.3)", color: isSelected ? "#00CCFF" : "#fff", background: isSelected ? "rgba(0,200,255,0.15)" : "transparent" }}>
                    {isSelected ? "ACTIVE" : "SELECT"}
                  </button>
                ) : (
                  <button onClick={() => buySkin(skin.id, skin.cost)} style={{ ...shopBtn, borderColor: "#FFD700", color: "#FFD700", background: "rgba(255,215,0,0.08)" }}>
                    BUY
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {tab === "upgrades" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 12, width: "100%", maxWidth: 400 }}>
          {(Object.keys(UPGRADES) as (keyof typeof UPGRADES)[]).map(key => {
            const up = UPGRADES[key];
            const level = upgrades[key];
            const isMax = level >= MAX_UPGRADE_LEVEL;
            const cost = isMax ? 0 : up.costs[level];
            const nextBonus = isMax ? null : up.bonuses[level];
            return (
              <div key={key} style={{
                background: "rgba(255,255,255,0.04)",
                border: `2px solid ${isMax ? "rgba(255,215,0,0.4)" : "rgba(255,255,255,0.1)"}`,
                borderRadius: 12, padding: "14px 16px",
                boxShadow: isMax ? "0 0 12px rgba(255,215,0,0.1)" : "none",
              }}>
                <div style={{ display: "flex", alignItems: "center", marginBottom: 10 }}>
                  <span style={{ fontSize: 22, marginRight: 10 }}>{up.icon}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: "clamp(11px, 3.5vw, 14px)", fontWeight: 700, letterSpacing: "0.08em" }}>{up.name}</div>
                    <div style={{ fontSize: "clamp(7px, 2vw, 9px)", color: "#888", marginTop: 1 }}>{up.desc}</div>
                  </div>
                  <div style={{ fontSize: "clamp(9px, 2.5vw, 11px)", color: isMax ? "#FFD700" : "#00CCFF", fontWeight: 700 }}>
                    {isMax ? "MAX" : `Lv ${level}/${MAX_UPGRADE_LEVEL}`}
                  </div>
                </div>

                <div style={{ display: "flex", gap: 4, marginBottom: 10 }}>
                  {Array.from({ length: MAX_UPGRADE_LEVEL }).map((_, i) => (
                    <div key={i} style={{
                      flex: 1, height: 6, borderRadius: 3,
                      background: i < level
                        ? `linear-gradient(90deg, #00CCFF, #00FFAA)`
                        : "rgba(255,255,255,0.1)",
                      boxShadow: i < level ? "0 0 6px rgba(0,200,255,0.5)" : "none",
                      transition: "all 0.3s",
                    }} />
                  ))}
                </div>

                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ fontSize: "clamp(7px, 2vw, 9px)", color: "#888" }}>
                    {isMax ? "✨ Fully upgraded" : `Next: ${nextBonus !== null ? `+${nextBonus} bonus` : ""}`}
                  </div>
                  {!isMax && (
                    <button onClick={() => buyUpgrade(key)} style={{
                      ...shopBtn,
                      borderColor: coins >= cost ? "#00CCFF" : "rgba(255,100,100,0.4)",
                      color: coins >= cost ? "#00CCFF" : "#FF8888",
                      background: coins >= cost ? "rgba(0,200,255,0.08)" : "transparent",
                    }}>
                      🪙 {cost}
                    </button>
                  )}
                  {isMax && (
                    <div style={{ fontSize: 18 }}>🏆</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <style>{`@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&display=swap');`}</style>
    </div>
  );
}

const backBtn: React.CSSProperties = {
  background: "transparent",
  border: "1px solid rgba(255,255,255,0.2)",
  borderRadius: 6, color: "#888",
  fontFamily: "'Orbitron', sans-serif",
  fontSize: "clamp(8px, 2.5vw, 11px)",
  letterSpacing: "0.1em",
  padding: "6px 10px",
  cursor: "pointer",
};

const shopBtn: React.CSSProperties = {
  padding: "8px 14px",
  fontSize: "clamp(8px, 2.5vw, 10px)",
  fontFamily: "'Orbitron', sans-serif",
  fontWeight: 700,
  border: "2px solid",
  borderRadius: 6,
  cursor: "pointer",
  letterSpacing: "0.1em",
  transition: "all 0.2s",
  whiteSpace: "nowrap",
};
