import { useEffect, useRef, useState, useCallback } from "react";
import { GAME_WIDTH, GAME_HEIGHT } from "../game/constants";
import {
  tickEngine, movePlayerLeft, movePlayerRight, activateNitro,
  createInitialState
} from "../game/engine";
import type { EngineState } from "../game/engine";
import { renderGame, preloadImages } from "../game/renderer";
import { setupKeyboard, setupSwipe } from "../game/input";
import { audio } from "../game/audio";
import HUD from "./HUD";
import PauseScreen from "./PauseScreen";
import GameOverScreen from "./GameOverScreen";
import { storage, type LeaderboardEntry } from "../game/storage";
import { ACHIEVEMENTS } from "../game/constants";
import type { UpgradeLevels, WeatherMode } from "../game/types";
import { getTodaysChallenge } from "../game/constants";

interface Props {
  skinIndex: number;
  upgrades: UpgradeLevels;
  weather: WeatherMode;
  onHome: () => void;
}

export default function GameCanvas({ skinIndex, upgrades, weather, onHome }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<EngineState>(createInitialState(skinIndex, upgrades, weather));
  const pausedRef = useRef(false);
  const gameOverProcessedRef = useRef(false);
  const animFrameRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const newAchievementsRef = useRef<string[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const [, setTick] = useState(0);
  const forceUpdate = useCallback(() => setTick(t => t + 1), []);

  const moveLeft = useCallback(() => {
    if (pausedRef.current || stateRef.current.isGameOver) return;
    stateRef.current = movePlayerLeft(stateRef.current);
  }, []);

  const moveRight = useCallback(() => {
    if (pausedRef.current || stateRef.current.isGameOver) return;
    stateRef.current = movePlayerRight(stateRef.current);
  }, []);

  const nitro = useCallback(() => {
    if (pausedRef.current || stateRef.current.isGameOver) return;
    stateRef.current = activateNitro(stateRef.current, upgrades);
  }, [upgrades]);

  const pause = useCallback(() => {
    if (stateRef.current.isGameOver) return;
    pausedRef.current = !pausedRef.current;
    if (pausedRef.current) {
      audio.stopEngine();
    } else {
      audio.startEngine(stateRef.current.gameSpeed);
    }
    forceUpdate();
  }, [forceUpdate]);

  const restart = useCallback(() => {
    stateRef.current = createInitialState(skinIndex, upgrades, weather);
    pausedRef.current = false;
    gameOverProcessedRef.current = false;
    newAchievementsRef.current = [];
    audio.startBgMusic();
    audio.startEngine(stateRef.current.gameSpeed);
    forceUpdate();
  }, [skinIndex, upgrades, weather, forceUpdate]);

  const processGameOver = useCallback(() => {
    const s = stateRef.current.stats;
    const score = Math.floor(s.score);
    const coins = s.coins;
    const survived = Math.floor((Date.now() - s.startTime) / 1000);

    storage.addCoins(coins);
    const prevHigh = storage.getHighScore();
    if (score > prevHigh) {
      storage.setHighScore(score);
    }

    const profile = storage.getProfile();
    const entry: LeaderboardEntry = {
      score,
      coins,
      date: new Date().toLocaleDateString(),
      playerName: profile.username || "You",
      flag: "🎮",
      carId: skinIndex,
      isPlayer: true,
    };
    storage.addLeaderboardEntry(entry);

    const prevStats = storage.getStats();
    storage.updateStats({
      totalRuns: prevStats.totalRuns + 1,
      totalNitroUses: prevStats.totalNitroUses + s.nitroUses,
      totalNearMisses: prevStats.totalNearMisses + s.nearMisses,
      totalCoinsCollected: prevStats.totalCoinsCollected + coins,
      totalMagnetCoins: (prevStats.totalMagnetCoins || 0) + stateRef.current.magnetCoinsThisRun,
    });

    const newAch: string[] = [];
    const updatedStats = storage.getStats();
    const check = (id: string, cond: boolean) => {
      if (cond && storage.unlockAchievement(id)) newAch.push(id);
    };

    check("first_run", true);
    check("score_500", score >= 500);
    check("score_2000", score >= 2000);
    check("score_5000", score >= 5000);
    check("coins_50", updatedStats.totalCoinsCollected >= 50);
    check("near_miss_10", updatedStats.totalNearMisses >= 10);
    check("nitro_5", updatedStats.totalNitroUses >= 5);
    check("shield_used", stateRef.current.stats.nearMisses >= 0);
    check("survive_60", survived >= 60);
    check("magnet_used", (updatedStats.totalMagnetCoins || 0) >= 5);

    newAchievementsRef.current = newAch;

    const challenge = getTodaysChallenge();
    const today = new Date().toDateString();
    const chalState = storage.getDailyChallengeState();
    if (chalState.date !== today || !chalState.completed) {
      const s2 = stateRef.current.stats;
      const elapsed = Math.floor((Date.now() - s2.startTime) / 1000);
      let met = false;
      if (challenge.type === "coins")      met = s2.coins >= challenge.target;
      if (challenge.type === "nearmisses") met = s2.nearMisses >= challenge.target;
      if (challenge.type === "survive")    met = elapsed >= challenge.target;
      if (challenge.type === "nitro")      met = s2.nitroUses >= challenge.target;
      if (challenge.type === "combo")      met = stateRef.current.comboMultiplier >= challenge.target;
      if (challenge.type === "score")      met = score >= challenge.target;
      if (met) {
        storage.addCoins(challenge.reward);
        storage.setDailyChallengeState({ date: today, completed: true });
      }
    }
  }, []);

  useEffect(() => {
    preloadImages();
    audio.startBgMusic();

    const cleanup1 = setupKeyboard({ onLeft: moveLeft, onRight: moveRight, onNitro: nitro, onPause: pause });
    const cleanup2 = containerRef.current
      ? setupSwipe(containerRef.current, { onLeft: moveLeft, onRight: moveRight, onNitro: nitro })
      : () => {};

    return () => {
      cleanup1();
      cleanup2();
      audio.stopBgMusic();
      audio.stopEngine();
    };
  }, [moveLeft, moveRight, nitro, pause]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    audio.startEngine(stateRef.current.gameSpeed);

    const loop = (timestamp: number) => {
      const dt = lastTimeRef.current ? Math.min(32, timestamp - lastTimeRef.current) : 16;
      lastTimeRef.current = timestamp;

      if (!pausedRef.current && !stateRef.current.isGameOver) {
        stateRef.current = tickEngine(stateRef.current, dt);
        audio.updateEngineSpeed(stateRef.current.gameSpeed);

        if (stateRef.current.isGameOver && !gameOverProcessedRef.current) {
          gameOverProcessedRef.current = true;
          audio.stopEngine();
          processGameOver();
          forceUpdate();
        }
      }

      renderGame(ctx, stateRef.current, timestamp);
      animFrameRef.current = requestAnimationFrame(loop);
    };

    animFrameRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [forceUpdate, processGameOver]);

  const isPaused = pausedRef.current;
  const isGameOver = stateRef.current.isGameOver;
  const state = stateRef.current;
  const isNewHigh = isGameOver
    ? Math.floor(state.stats.score) > 0 && Math.floor(state.stats.score) >= storage.getHighScore()
    : false;

  const isMobile = typeof window !== "undefined" && (window.innerWidth < 600 || "ontouchstart" in window);

  return (
    <div
      ref={containerRef}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#000",
        overflow: "hidden",
        userSelect: "none",
        WebkitUserSelect: "none",
        touchAction: "none",
      }}
    >
      <div style={{
        position: "relative",
        width: GAME_WIDTH,
        height: GAME_HEIGHT,
        maxWidth: "100vw",
        maxHeight: "100dvh",
        overflow: "hidden",
      }}>
        <canvas
          ref={canvasRef}
          width={GAME_WIDTH}
          height={GAME_HEIGHT}
          style={{ display: "block", width: "100%", height: "100%" }}
        />

        {!isGameOver && (
          <HUD
            state={state}
            onPause={pause}
            onNitro={nitro}
            isMobile={isMobile}
          />
        )}

        {isPaused && !isGameOver && (
          <PauseScreen
            score={state.stats.score}
            onResume={pause}
            onHome={onHome}
          />
        )}

        {isGameOver && (
          <GameOverScreen
            stats={state.stats}
            isNewHigh={isNewHigh}
            onRestart={restart}
            onHome={onHome}
            newAchievements={newAchievementsRef.current}
          />
        )}

        {isMobile && !isPaused && !isGameOver && (
          <div style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: 80,
            display: "flex",
            pointerEvents: "auto",
          }}>
            <button
              onTouchStart={e => { e.preventDefault(); moveLeft(); }}
              onClick={moveLeft}
              style={{ flex: 1, background: "rgba(255,255,255,0.04)", border: "none", color: "rgba(255,255,255,0.3)", fontSize: 28, cursor: "pointer" }}
            >◀</button>
            <button
              onTouchStart={e => { e.preventDefault(); nitro(); }}
              onClick={nitro}
              style={{ width: 80, background: "rgba(255,69,0,0.1)", border: "1px solid rgba(255,69,0,0.3)", color: "#FF4500", fontSize: 24, cursor: "pointer" }}
            >⚡</button>
            <button
              onTouchStart={e => { e.preventDefault(); moveRight(); }}
              onClick={moveRight}
              style={{ flex: 1, background: "rgba(255,255,255,0.04)", border: "none", color: "rgba(255,255,255,0.3)", fontSize: 28, cursor: "pointer" }}
            >▶</button>
          </div>
        )}
      </div>
    </div>
  );
}

const _unused = ACHIEVEMENTS;
void _unused;
