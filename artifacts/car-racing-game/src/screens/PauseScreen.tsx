interface Props {
  score: number;
  onResume: () => void;
  onHome: () => void;
}

export default function PauseScreen({ score, onResume, onHome }: Props) {
  return (
    <div style={{
      position: "absolute",
      inset: 0,
      background: "rgba(0,0,0,0.75)",
      backdropFilter: "blur(4px)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "'Orbitron', sans-serif",
      color: "#fff",
      zIndex: 20,
    }}>
      <div style={{
        fontSize: "clamp(22px, 7vw, 36px)",
        fontWeight: 900,
        letterSpacing: "0.12em",
        color: "#00CCFF",
        textShadow: "0 0 20px rgba(0,200,255,0.6)",
        marginBottom: 8,
      }}>
        PAUSED
      </div>

      <div style={{
        fontSize: "clamp(10px, 3vw, 13px)",
        color: "#888",
        letterSpacing: "0.1em",
        marginBottom: 32,
      }}>
        SCORE: {Math.floor(score).toLocaleString()}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 14, width: "100%", alignItems: "center", padding: "0 20%" }}>
        <button style={btnStyle("#00CCFF")} onClick={onResume}>▶ RESUME</button>
        <button style={btnStyle("rgba(255,255,255,0.3)")} onClick={onHome}>⌂ HOME</button>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&display=swap');
      `}</style>
    </div>
  );
}

function btnStyle(borderColor: string): React.CSSProperties {
  return {
    padding: "13px 28px",
    fontSize: "clamp(11px, 3.5vw, 14px)",
    fontFamily: "'Orbitron', sans-serif",
    fontWeight: 700,
    letterSpacing: "0.1em",
    border: `2px solid ${borderColor}`,
    borderRadius: 8,
    background: "rgba(255,255,255,0.05)",
    color: "#fff",
    cursor: "pointer",
    width: "100%",
    maxWidth: 240,
    transition: "all 0.2s",
  };
}
