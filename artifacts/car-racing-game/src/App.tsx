import { useState, useCallback } from "react";
import type { GameMode, GameState } from "./game/types";
import { storage } from "./game/storage";
import SplashScreen from "./screens/SplashScreen";
import LoginScreen from "./screens/LoginScreen";
import HomeScreen from "./screens/HomeScreen";
import GameCanvas from "./screens/GameCanvas";
import ShopScreen from "./screens/ShopScreen";
import LeaderboardScreen from "./screens/LeaderboardScreen";
import SettingsScreen from "./screens/SettingsScreen";
import AchievementsScreen from "./screens/AchievementsScreen";

type AppScreen = GameState | "login" | "achievements";

export default function App() {
  const [screen, setScreen] = useState<AppScreen>("splash");
  const [skinIndex, setSkinIndex] = useState(storage.getSelectedSkin());
  const [gameMode, setGameMode] = useState<GameMode>("endless");
  const [gameKey, setGameKey] = useState(0);
  const [username, setUsername] = useState(storage.getProfile().username);

  const afterSplash = useCallback(() => {
    const saved = storage.getProfile().username;
    if (saved && saved.trim().length >= 2) {
      setUsername(saved);
      setScreen("home");
    } else {
      setScreen("login");
    }
  }, []);

  const handleLogin = useCallback((name: string) => {
    setUsername(name);
    setScreen("home");
  }, []);

  const goHome = useCallback(() => {
    setSkinIndex(storage.getSelectedSkin());
    setScreen("home");
  }, []);

  const goPlay = useCallback((mode: GameMode) => {
    setGameMode(mode);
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
        {screen === "splash" && <SplashScreen onDone={afterSplash} />}
        {screen === "login" && <LoginScreen onLogin={handleLogin} />}
        {screen === "home" && (
          <HomeScreen
            username={username}
            onPlay={goPlay}
            onShop={() => setScreen("shop")}
            onLeaderboard={() => setScreen("leaderboard")}
            onAchievements={() => setScreen("achievements")}
            onSettings={() => setScreen("settings")}
          />
        )}
        {screen === "playing" && (
          <GameCanvas
            key={gameKey}
            skinIndex={skinIndex}
            upgrades={storage.getUpgrades()}
            weather={storage.getWeather()}
            mode={gameMode}
            onHome={goHome}
            onGarage={() => setScreen("shop")}
          />
        )}
        {screen === "shop" && <ShopScreen onBack={goHome} />}
        {screen === "leaderboard" && <LeaderboardScreen onBack={goHome} />}
        {screen === "settings" && <SettingsScreen onBack={goHome} />}
        {screen === "achievements" && <AchievementsScreen onBack={goHome} />}
      </div>
    </div>
  );
}
