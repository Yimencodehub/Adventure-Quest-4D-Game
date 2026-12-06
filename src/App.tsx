import { useEffect, useRef, useState } from 'react';
import { GameOverlayHUD } from './components/GameOverlayHUD';
import { StageModals } from './components/StageModals';
import { TitleOverlay } from './components/TitleOverlay';
import { STAGES } from './game3d/levels';
import { WorldEngine } from './game3d/WorldEngine';
import type {
  AchievementId,
  HeroSkinId,
  HighScoreEntry,
  HudSnapshot,
  PlayerProgression,
  SpeedMode,
  StageRecord,
} from './game3d/types';

const INITIAL_HUD: HudSnapshot = {
  gameState: 'TITLE_MENU',
  stageId: 1,
  stageName: 'Sunlit Sky Isles',
  stageTheme: 'meadow',
  stageProperty: 'L1 · Easy Meadow Intro',
  totalStages: STAGES.length,
  lives: 3,
  maxLives: 3,
  score: 0,
  coins: 0,
  starsCollected: 0,
  totalStars: 3,
  dimension: 'A',
  hasPhasePlatforms: true,
  checkpointReached: false,
  hasShield: false,
  magnetSeconds: 0,
  speedSeconds: 0,
  speedMode: 'normal',
  heroSkin: 'crimson',
  currentSpeed: 0,
  liveRank: 'A',
  playerLevel: 1,
  heroRankTitle: 'Sky Novice',
  xpProgress: 0,
  boostEnergy: 100,
  isSprinting: false,
  isGliding: false,
  chronoSeconds: 0,
  chronoCooldownSeconds: 0,
  isDemoMode: false,
  isRecording: false,
  recordingSeconds: 0,
  castleDistance: 64,
  bannerText: null,
  comboMultiplier: 1,
  bossHp: null,
  bossMaxHp: null,
  muted: false,
  musicTrack: 'auto',
  musicTrackTitle: 'Sunshine Daydream · English Pop',
  customMusicName: null,
  englishVoice: true,
  elapsedSeconds: 0,
  deathReason: '',
  lastSummary: null,
  minimap: {
    playerX: 0,
    playerZ: 0,
    playerYaw: 0,
    castleX: 0,
    castleZ: -64,
    islands: [],
    stars: [],
    enemies: [],
  },
};

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<WorldEngine | null>(null);

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [highScores, setHighScores] = useState<HighScoreEntry[]>(() =>
    WorldEngine.loadHighScores()
  );
  const [unlockedStage, setUnlockedStage] = useState<number>(() =>
    WorldEngine.loadUnlockedStage()
  );
  const [stageRecords, setStageRecords] = useState<Record<number, StageRecord>>(() =>
    WorldEngine.loadStageRecords()
  );
  const [progression, setProgression] = useState<PlayerProgression>(() =>
    WorldEngine.loadProgression()
  );
  const [speedMode, setSpeedMode] = useState<SpeedMode>(() => WorldEngine.loadSpeedMode());
  const [achievements, setAchievements] = useState<AchievementId[]>(() =>
    WorldEngine.loadAchievements()
  );
  const [heroSkin, setHeroSkin] = useState<HeroSkinId>(() => WorldEngine.loadHeroSkin());
  const [webglError, setWebglError] = useState<string | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let engine: WorldEngine;
    try {
      engine = new WorldEngine(
        container,
        (snapshot) => setHud(snapshot),
        (scores, unlocked, records, nextProgress, nextSpeed, nextAchievements, nextSkin) => {
          setHighScores(scores);
          setUnlockedStage(unlocked);
          setStageRecords(records);
          setProgression(nextProgress);
          setSpeedMode(nextSpeed);
          setAchievements(nextAchievements);
          setHeroSkin(nextSkin);
        }
      );
      engineRef.current = engine;
    } catch {
      setWebglError('3D WebGL rendering could not start on this browser or device.');
      return;
    }

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  return (
    <div className="relative w-screen h-[100dvh] overflow-hidden bg-sky-950 select-none">
      {/* Dedicated WebGL Mount Container */}
      <div ref={mountRef} className="w-full h-full touch-none" />

      {webglError && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/95 p-6">
          <div className="max-w-md rounded-2xl border border-rose-500/40 bg-slate-900 p-6 text-center shadow-2xl">
            <h2 className="font-display text-xl font-bold text-white">Graphics Context Unavailable</h2>
            <p className="mt-2 text-sm text-slate-300">{webglError}</p>
            <p className="mt-2 text-xs text-slate-400">
              Enable hardware acceleration or open in a WebGL-capable browser (Chrome, Safari, Firefox, Edge).
            </p>
          </div>
        </div>
      )}

      {/* Title Screen Overlay */}
      {hud.gameState === 'TITLE_MENU' && (
        <TitleOverlay
          unlockedStage={unlockedStage}
          highScores={highScores}
          stageRecords={stageRecords}
          progression={progression}
          speedMode={speedMode}
          heroSkin={heroSkin}
          musicTrack={hud.musicTrack}
          musicTrackTitle={hud.musicTrackTitle}
          customMusicName={hud.customMusicName}
          englishVoice={hud.englishVoice}
          achievements={achievements}
          onSelectSpeed={(mode) => engineRef.current?.setSpeedMode(mode)}
          onSelectSkin={(skinId) => engineRef.current?.setHeroSkin(skinId)}
          onSelectMusic={(trackId) => engineRef.current?.setMusicTrack(trackId)}
          onPreviewStageMusic={(theme) => engineRef.current?.previewStageMusic(theme)}
          onUploadMusic={(file) => engineRef.current?.setCustomMusicFile(file)}
          onToggleVoice={() => engineRef.current?.toggleEnglishVoice()}
          onStartGame={(stageIdx) => engineRef.current?.startNewGame(stageIdx)}
          onStartDemo={(recordVideo, stageIdx) =>
            engineRef.current?.startDemoMode(recordVideo, stageIdx)
          }
        />
      )}

      {/* Screenshot-faithful Floating HUD & Touch Controls */}
      <GameOverlayHUD
        hud={hud}
        onTogglePause={() => {
          if (hud.gameState === 'PAUSED') engineRef.current?.resumeGame();
          else engineRef.current?.pauseGame();
        }}
        onToggleMute={() => engineRef.current?.toggleMute()}
        onToggleDimension={() => engineRef.current?.toggleDimension()}
        onTriggerChrono={() => engineRef.current?.triggerChronoSlow()}
        onToggleRecording={() => engineRef.current?.toggleRecording()}
        onStopDemo={() => engineRef.current?.stopDemoMode()}
        onVirtualInput={(action, active) => engineRef.current?.setVirtualInput(action, active)}
      />

      {/* Modals for Pause / Stage Clear / Game Over / Victory */}
      <StageModals
        hud={hud}
        onResume={() => engineRef.current?.resumeGame()}
        onRestartStage={() => engineRef.current?.restartStage()}
        onNextStage={() => engineRef.current?.nextStage()}
        onSelectStage={(idx) => engineRef.current?.switchStage(idx)}
        onSelectSpeed={(mode) => engineRef.current?.setSpeedMode(mode)}
        onSelectMusic={(trackId) => engineRef.current?.setMusicTrack(trackId)}
        onToggleVoice={() => engineRef.current?.toggleEnglishVoice()}
        onPlayAgain={() => engineRef.current?.startNewGame(0)}
        onReturnToMenu={() => engineRef.current?.returnToMenu()}
      />
    </div>
  );
}
