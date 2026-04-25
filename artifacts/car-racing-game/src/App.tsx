import { useState, useCallback } from "react";
import type { GameState } from "./game/types";
import { storage } from "./game/storage";
import SplashScreen from "./screens/SplashScreen";
import HomeScreen from "./screens/HomeScreen";
import GameCanvas from "./screens/GameCanvas";
import ShopScreen from "./screens/ShopScreen";
import LeaderboardScreen from "./screens/LeaderboardScreen";
import SettingsScreen from "./screens/SettingsScreen";

export default function App() {
  const [screen, setScreen] = useState<GameState>("splash");
  const [skinIndex, setSkinIndex] = useState(storage.getSelectedSkin());
  const [gameKey, setGameKey] = useState(0);

  const goHome = useCallback(() => {
    setSkinIndex(storage.getSelectedSkin());
    setScreen("home");
  }, []);

  const goPlay = useCallback(() => {
    setSkinIndex(storage.getSelectedSkin());
    setGameKey(k => k + 1);
    setScreen("playing");
  }, []);

  return (
    <div style={{
      width: "100vw",
      height: "100dvh",
      overflow: "hidden",
      background: "#000",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }}>
      <div style={{
        width: "min(420px, 100vw)",
        height: "min(700px, 100dvh)",
        position: "relative",
        overflow: "hidden",
        background: "#0a0a1a",
      }}>
        {screen === "splash" && <SplashScreen onDone={() => setScreen("home")} />}
        {screen === "home" && (
          <HomeScreen
            onPlay={goPlay}
            onShop={() => setScreen("shop")}
            onLeaderboard={() => setScreen("leaderboard")}
            onSettings={() => setScreen("settings")}
          />
        )}
        {screen === "playing" && (
          <GameCanvas
            key={gameKey}
            skinIndex={skinIndex}
            upgrades={storage.getUpgrades()}
            weather={storage.getWeather()}
            onHome={goHome}
          />
        )}
        {screen === "shop" && <ShopScreen onBack={goHome} />}
        {screen === "leaderboard" && <LeaderboardScreen onBack={goHome} />}
        {screen === "settings" && <SettingsScreen onBack={goHome} />}
      </div>
    </div>
  );
}
