import { Player } from './entities';
import { Level } from './LevelManager';
import { LEVELS } from './levels';
import { SoundEngine } from './sound';
import type {
  GameState,
  HighScoreEntry,
  HudSnapshot,
  InputState,
  LevelSummary,
  StageRecord,
} from './types';

const STORAGE_SCORES_KEY = 'adventure_quest_high_scores_v1';
const STORAGE_UNLOCKED_KEY = 'adventure_quest_unlocked_level_v1';
const STORAGE_STAGE_RECORDS_KEY = 'adventure_quest_stage_records_v1';

export class GameEngine {
  public static readonly CANVAS_WIDTH = 1024;
  public static readonly CANVAS_HEIGHT = 576;

  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private sound: SoundEngine;

  private gameState: GameState = 'TITLE_MENU';
  private currentLevelIdx: number = 0;
  private level: Level;
  private player: Player;

  private score: number = 0;
  private lives: number = 3;
  private readonly maxLives: number = 3;
  private coinsCollectedInLevel: number = 0;
  private enemiesDefeatedInLevel: number = 0;
  private levelElapsedSeconds: number = 0;
  private totalScoreBeforeLevel: number = 0;
  private lastSummary: LevelSummary | null = null;
  private deathReason: string = '';

  private input: InputState = {
    left: false,
    right: false,
    jumpHeld: false,
    jumpPressed: false,
    dashPressed: false,
  };

  private rafId: number | null = null;
  private lastTimestamp: number = 0;
  private hudThrottle: number = 0;
  private onHudChange: (snapshot: HudSnapshot) => void;
  private onPersistenceChange: (
    scores: HighScoreEntry[],
    unlockedLevel: number,
    stageRecords: Record<number, StageRecord>
  ) => void;

  constructor(
    canvas: HTMLCanvasElement,
    onHudChange: (snapshot: HudSnapshot) => void,
    onPersistenceChange: (
      scores: HighScoreEntry[],
      unlockedLevel: number,
      stageRecords: Record<number, StageRecord>
    ) => void
  ) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not acquire 2D canvas context.');
    }
    this.ctx = context;
    this.sound = new SoundEngine(false);
    this.onHudChange = onHudChange;
    this.onPersistenceChange = onPersistenceChange;

    this.level = new Level(LEVELS[0]);
    this.player = new Player(this.level.activeSpawnX, this.level.activeSpawnY);

    this.bindEvents();
    this.emitHud();
    this.emitPersistence();
    this.renderFrame();
  }

  public static loadHighScores(): HighScoreEntry[] {
    try {
      const raw = localStorage.getItem(STORAGE_SCORES_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  public static loadUnlockedLevel(): number {
    try {
      const raw = localStorage.getItem(STORAGE_UNLOCKED_KEY);
      const parsed = raw ? Number.parseInt(raw, 10) : 1;
      return Number.isFinite(parsed) ? Math.max(1, Math.min(LEVELS.length, parsed)) : 1;
    } catch {
      return 1;
    }
  }

  public static loadStageRecords(): Record<number, StageRecord> {
    try {
      const raw = localStorage.getItem(STORAGE_STAGE_RECORDS_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  }

  private saveStageRecord(
    levelId: number,
    stars: number,
    stageScore: number,
    timeSeconds: number
  ): void {
    const records = GameEngine.loadStageRecords();
    const prev = records[levelId];
    records[levelId] = {
      stars: Math.max(prev?.stars ?? 0, stars),
      bestScore: Math.max(prev?.bestScore ?? 0, stageScore),
      bestTimeSeconds:
        prev && prev.bestTimeSeconds > 0
          ? Math.min(prev.bestTimeSeconds, timeSeconds)
          : timeSeconds,
    };
    try {
      localStorage.setItem(STORAGE_STAGE_RECORDS_KEY, JSON.stringify(records));
    } catch {
      // Ignore storage quota errors
    }
    this.emitPersistence();
  }

  private saveScore(victory: boolean): void {
    const existing = GameEngine.loadHighScores();
    const entry: HighScoreEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      score: this.score,
      levelReached: this.level.config.id,
      victory,
      dateIso: new Date().toISOString(),
    };
    const updated = [...existing, entry]
      .sort((a, b) => b.score - a.score)
      .slice(0, 6);
    try {
      localStorage.setItem(STORAGE_SCORES_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage quota errors
    }
    this.emitPersistence();
  }

  private unlockLevel(levelId: number): void {
    const current = GameEngine.loadUnlockedLevel();
    if (levelId > current) {
      try {
        localStorage.setItem(STORAGE_UNLOCKED_KEY, String(Math.min(LEVELS.length, levelId)));
      } catch {
        // Ignore storage errors
      }
      this.emitPersistence();
    }
  }

  private emitPersistence(): void {
    this.onPersistenceChange(
      GameEngine.loadHighScores(),
      GameEngine.loadUnlockedLevel(),
      GameEngine.loadStageRecords()
    );
  }

  private bindEvents(): void {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
  }

  public destroy(): void {
    this.stopLoop();
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', ' '].includes(e.key)) {
      if (this.gameState === 'PLAYING' || this.gameState === 'PAUSED') {
        e.preventDefault();
      }
    }

    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      this.input.left = true;
    }
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      this.input.right = true;
    }
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') {
      if (!this.input.jumpHeld) {
        this.input.jumpPressed = true;
      }
      this.input.jumpHeld = true;
    }
    if ((e.key === 'Shift' || e.key === 'k' || e.key === 'K') && !e.repeat) {
      this.input.dashPressed = true;
    }
    if ((e.key === 'p' || e.key === 'P' || e.key === 'Escape') && !e.repeat) {
      if (this.gameState === 'PLAYING') {
        this.pauseGame();
      } else if (this.gameState === 'PAUSED') {
        this.resumeGame();
      }
    }
    if ((e.key === 'r' || e.key === 'R') && !e.repeat) {
      if (this.gameState === 'PLAYING' || this.gameState === 'PAUSED') {
        this.restartCurrentLevel();
      }
    }
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      this.input.left = false;
    }
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      this.input.right = false;
    }
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') {
      this.input.jumpHeld = false;
    }
  };

  public setVirtualInput(action: 'left' | 'right' | 'jump' | 'dash', active: boolean): void {
    if (action === 'left') this.input.left = active;
    if (action === 'right') this.input.right = active;
    if (action === 'jump') {
      if (active && !this.input.jumpHeld) {
        this.input.jumpPressed = true;
      }
      this.input.jumpHeld = active;
    }
    if (action === 'dash' && active) {
      this.input.dashPressed = true;
    }
  }

  public startNewGame(startLevelIndex = 0): void {
    this.score = 0;
    this.lives = this.maxLives;
    this.lastSummary = null;
    this.deathReason = '';
    this.loadLevel(startLevelIndex);
    this.gameState = 'PLAYING';
    this.emitHud();
    this.startLoop();
  }

  public restartCurrentLevel(): void {
    this.score = this.totalScoreBeforeLevel;
    this.lives = this.maxLives;
    this.deathReason = '';
    this.loadLevel(this.currentLevelIdx);
    this.gameState = 'PLAYING';
    this.emitHud();
    this.startLoop();
  }

  public nextLevel(): void {
    if (this.currentLevelIdx + 1 < LEVELS.length) {
      this.loadLevel(this.currentLevelIdx + 1);
      this.gameState = 'PLAYING';
      this.emitHud();
      this.startLoop();
    } else {
      this.gameState = 'VICTORY';
      this.sound.playVictory();
      this.saveScore(true);
      this.emitHud();
    }
  }

  public pauseGame(): void {
    if (this.gameState !== 'PLAYING') return;
    this.gameState = 'PAUSED';
    this.stopLoop();
    this.emitHud();
  }

  public resumeGame(): void {
    if (this.gameState !== 'PAUSED') return;
    this.gameState = 'PLAYING';
    this.emitHud();
    this.startLoop();
  }

  public returnToMenu(): void {
    this.stopLoop();
    this.clearInputs();
    this.gameState = 'TITLE_MENU';
    this.loadLevel(0);
    this.renderFrame();
    this.emitHud();
  }

  public toggleMute(): boolean {
    const muted = this.sound.toggleMute();
    this.emitHud();
    return muted;
  }

  private clearInputs(): void {
    this.input.left = false;
    this.input.right = false;
    this.input.jumpHeld = false;
    this.input.jumpPressed = false;
    this.input.dashPressed = false;
  }

  private loadLevel(index: number): void {
    this.currentLevelIdx = Math.max(0, Math.min(LEVELS.length - 1, index));
    this.totalScoreBeforeLevel = this.score;
    this.level = new Level(LEVELS[this.currentLevelIdx]);
    this.player = new Player(this.level.activeSpawnX, this.level.activeSpawnY);
    this.coinsCollectedInLevel = 0;
    this.enemiesDefeatedInLevel = 0;
    this.levelElapsedSeconds = 0;
    this.clearInputs();
  }

  private handlePlayerLossOfLife(reason: string): void {
    this.lives -= 1;
    if (this.lives <= 0) {
      this.deathReason = reason;
      this.gameState = 'GAME_OVER';
      this.stopLoop();
      this.sound.playGameOver();
      this.saveScore(false);
      this.emitHud();
      return;
    }

    this.player.health = this.player.maxHealth;
    this.player.respawnAt(this.level.activeSpawnX, this.level.activeSpawnY);
    this.emitHud();
  }

  private handleGoalReached(): void {
    this.stopLoop();
    this.clearInputs();

    const healthBonus = Math.round(this.player.health * 2);
    this.score += healthBonus + 200;

    const totalCoins = this.level.coins.length;
    const elapsedRounded = Math.round(this.levelElapsedSeconds);
    let starsEarned = 1;
    if (totalCoins === 0 || this.coinsCollectedInLevel / totalCoins >= 0.6) {
      starsEarned += 1;
    }
    if (elapsedRounded <= this.level.config.parTimeSeconds || this.player.health >= 75) {
      starsEarned += 1;
    }

    const stageScore = this.score - this.totalScoreBeforeLevel;

    const summary: LevelSummary = {
      levelId: this.level.config.id,
      levelName: this.level.config.name,
      scoreEarned: stageScore,
      coinsCollected: this.coinsCollectedInLevel,
      totalCoins,
      enemiesDefeated: this.enemiesDefeatedInLevel,
      healthBonus,
      starsEarned,
      timeSeconds: elapsedRounded,
    };
    this.lastSummary = summary;
    this.saveStageRecord(this.level.config.id, starsEarned, stageScore, elapsedRounded);

    if (this.currentLevelIdx + 1 >= LEVELS.length) {
      this.gameState = 'VICTORY';
      this.sound.playVictory();
      this.saveScore(true);
    } else {
      this.unlockLevel(this.level.config.id + 1);
      this.gameState = 'LEVEL_COMPLETE';
      this.sound.playLevelComplete();
    }

    this.emitHud();
  }

  private startLoop(): void {
    this.stopLoop();
    this.lastTimestamp = performance.now();
    this.rafId = requestAnimationFrame(this.tick);
  }

  private stopLoop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private tick = (timestamp: number): void => {
    const rawDt = (timestamp - this.lastTimestamp) / 1000;
    this.lastTimestamp = timestamp;
    const dt = Math.min(0.033, Math.max(0.001, rawDt));

    if (this.gameState === 'PLAYING') {
      this.levelElapsedSeconds += dt;
      this.level.update(
        dt,
        this.player,
        this.input,
        this.sound,
        GameEngine.CANVAS_WIDTH,
        {
          onScore: (points) => {
            this.score += points;
            this.emitHud();
          },
          onCoinCollected: () => {
            this.coinsCollectedInLevel += 1;
          },
          onEnemyDefeated: () => {
            this.enemiesDefeatedInLevel += 1;
          },
          onCheckpointReached: () => {
            this.emitHud();
          },
          onPlayerHurt: (reason) => {
            if (this.player.health <= 0) {
              this.handlePlayerLossOfLife(reason);
            } else {
              this.emitHud();
            }
          },
          onPlayerFell: () => {
            this.handlePlayerLossOfLife('Fell into a chasm');
          },
          onGoalReached: () => {
            this.handleGoalReached();
          },
        }
      );

      this.input.jumpPressed = false;
      this.input.dashPressed = false;
      this.renderFrame();

      this.hudThrottle += dt;
      if (this.hudThrottle >= 0.15) {
        this.hudThrottle = 0;
        this.emitHud();
      }
    }

    if (this.gameState === 'PLAYING') {
      this.rafId = requestAnimationFrame(this.tick);
    }
  };

  private renderFrame(): void {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.level.render(this.ctx, this.player);
  }

  private emitHud(): void {
    const boss = this.level.getBoss();
    const showBossBar =
      boss !== null && Math.abs(this.player.x - boss.x) < 750;

    this.onHudChange({
      gameState: this.gameState,
      levelId: this.level.config.id,
      levelName: this.level.config.name,
      totalLevels: LEVELS.length,
      health: this.player.health,
      maxHealth: this.player.maxHealth,
      lives: this.lives,
      maxLives: this.maxLives,
      score: this.score,
      coinsCollected: this.coinsCollectedInLevel,
      totalCoins: this.level.coins.length,
      enemiesDefeated: this.enemiesDefeatedInLevel,
      elapsedSeconds: Math.floor(this.levelElapsedSeconds),
      checkpointReached: this.level.checkpointReached,
      muted: this.sound.isMuted(),
      hasShield: this.player.hasShield,
      magnetSeconds: Math.ceil(this.player.magnetTimer),
      dashReadyPct: Math.round(
        (1 - this.player.dashCooldown / this.player.maxDashCooldown) * 100
      ),
      comboMultiplier: this.level.comboMultiplier,
      comboTimerPct: Math.round(
        (this.level.comboTimer / this.level.maxComboTime) * 100
      ),
      bossName: showBossBar ? 'Obsidian Warden' : null,
      bossHp: showBossBar && boss ? boss.hp : null,
      bossMaxHp: showBossBar && boss ? boss.maxHp : null,
      portalLocked: this.level.isPortalLocked(),
      lastSummary: this.lastSummary,
      deathReason: this.deathReason,
    });
  }
}
