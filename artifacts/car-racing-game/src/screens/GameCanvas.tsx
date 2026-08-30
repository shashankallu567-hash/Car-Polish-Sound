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
import { ACHIEVEMENTS, getTodaysChallenge, getChallengeProgress } from "../game/constants";
import type { GameMode, UpgradeLevels, WeatherMode } from "../game/types";

interface Props {
  skinIndex: number;
  upgrades: UpgradeLevels;
  weather: WeatherMode;
  mode: GameMode;
  onHome: () => void;
  onGarage?: () => void;
}

export default function GameCanvas({ skinIndex, upgrades, weather, mode, onHome, onGarage }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<EngineState>(createInitialState(skinIndex, upgrades, weather, mode));
  const pausedRef = useRef(false);
  const gameOverProcessedRef = useRef(false);
  const animFrameRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const newAchievementsRef = useRef<string[]>([]);
  const newHighRef = useRef(false);
  const xpEarnedRef = useRef(0);
  const levelUpRef = useRef(false);
  const challengeProgressRef = useRef(0);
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
    stateRef.current = createInitialState(skinIndex, upgrades, weather, mode);
    pausedRef.current = false;
    gameOverProcessedRef.current = false;
    newAchievementsRef.current = [];
    newHighRef.current = false;
    xpEarnedRef.current = 0;
    levelUpRef.current = false;
    challengeProgressRef.current = 0;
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
    newHighRef.current = score > prevHigh;
    if (newHighRef.current) {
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
      distance: s.distance,
      maxSpeed: s.maxSpeed,
      maxCombo: s.maxCombo,
      survivalTime: survived,
      mode: s.mode,
    };
    storage.addLeaderboardEntry(entry);

    const prevStats = storage.getStats();
    storage.updateStats({
      totalRuns: prevStats.totalRuns + 1,
      totalNitroUses: prevStats.totalNitroUses + s.nitroUses,
      totalShieldUses: prevStats.totalShieldUses + s.shieldUses,
      totalNearMisses: prevStats.totalNearMisses + s.nearMisses,
      totalCoinsCollected: prevStats.totalCoinsCollected + coins,
      totalMagnetCoins: (prevStats.totalMagnetCoins || 0) + stateRef.current.magnetCoinsThisRun,
    });

    const newAch: string[] = [];
    const updatedStats = storage.getStats();
    const check = (id: string, cond: boolean) => {
      if (cond && storage.unlockAchievement(id)) {
        newAch.push(id);
        const achievement = ACHIEVEMENTS.find(item => item.id === id);
        if (achievement) storage.addCoins(achievement.reward);
      }
    };

    check("first_run", true);
    check("score_500", score >= 500);
    check("score_2000", score >= 2000);
    check("score_5000", score >= 5000);
    check("coins_50", updatedStats.totalCoinsCollected >= 50);
    check("near_miss_10", updatedStats.totalNearMisses >= 10);
    check("nitro_5", updatedStats.totalNitroUses >= 5);
    check("shield_used", updatedStats.totalShieldUses >= 1);
    check("survive_60", survived >= 60);
    check("magnet_used", (updatedStats.totalMagnetCoins || 0) >= 5);

    newAchievementsRef.current = newAch;

    const challenge = getTodaysChallenge();
    const today = new Date().toDateString();
    const chalState = storage.getDailyChallengeState();
    const progress = getChallengeProgress(challenge, {
      coins, nearMisses: s.nearMisses, survived, nitroUses: s.nitroUses,
      maxCombo: s.maxCombo, score, driftTime: s.driftTime,
      overtakes: s.overtakes, distance: s.distance,
    });
    challengeProgressRef.current = progress;
    const met = progress >= challenge.target;
    if (chalState.date !== today || !chalState.completed) {
      storage.setDailyChallengeState({ date: today, completed: met, progress });
      if (met && !(chalState.date === today && chalState.completed)) {
        storage.addCoins(challenge.reward);
        audio.playChallengeComplete();
      }
    }

    const xpEarned = Math.max(25, Math.floor(
      score / 5 + s.distance / 20 + coins * 5 + s.nearMisses * 20 + s.overtakes * 15
    ));
    xpEarnedRef.current = xpEarned;
    const levelResult = storage.addXp(xpEarned);
    levelUpRef.current = levelResult.leveledUp;
    if (levelResult.leveledUp) audio.playLevelUp();
    const records = storage.getRecords();
    storage.updateRecords({
      longestDistance: Math.max(records.longestDistance, s.distance),
      highestSpeed: Math.max(records.highestSpeed, s.maxSpeed),
      highestCombo: Math.max(records.highestCombo, s.maxCombo),
      bestSurvivalTime: Math.max(records.bestSurvivalTime, survived),
      totalDriftTime: records.totalDriftTime + s.driftTime,
      totalOvertakes: records.totalOvertakes + s.overtakes,
    });
  }, [mode, skinIndex]);

  useEffect(() => {
    preloadImages();
    const audioSettings = storage.getAudioSettings();
    audio.setMasterVolume(audioSettings.music);
    audio.setSfxVolume(audioSettings.sfx);
    audio.setEngineVolume(audioSettings.engine);
    audio.setEnabled(audioSettings.enabled);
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
        if (stateRef.current.frameCount % 4 === 0) forceUpdate();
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
  const isNewHigh = isGameOver ? newHighRef.current : false;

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
            isNewHigh={newHighRef.current || isNewHigh}
            onRestart={restart}
            onHome={onHome}
            newAchievements={newAchievementsRef.current}
            xpEarned={xpEarnedRef.current}
            levelUp={levelUpRef.current}
            challenge={getTodaysChallenge()}
            challengeProgress={challengeProgressRef.current}
            gameOverReason={state.gameOverReason}
            onGarage={onGarage}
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

