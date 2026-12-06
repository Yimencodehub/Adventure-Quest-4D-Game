import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { SoundEngine } from '../game/sound';
import {
  applyHeroSkin,
  createBeamHazardModel,
  createBoostRingModel,
  createBumperModel,
  createCastleGoalGroup,
  createCheckpointGroup,
  createCoinGroup,
  createConveyorPlatformGroup,
  createCrateGroup,
  createCrumblePlatformGroup,
  createFloatingIslandGroup,
  createHeroModel,
  createKoopaEnemyModel,
  createMushroomEnemyModel,
  createPendulumHazardModel,
  createPhase4DGroup,
  createPowerUp3DModel,
  createPulsePlatformGroup,
  createQuestionBlockGroup,
  createSentinelEnemyModel,
  createSpikeClusterModel,
  createSpringPadModel,
  createStarGroup,
  createUpdraftVentModel,
  createWoodenBridgeGroup,
  type HeroRig,
} from './models';
import { ACHIEVEMENTS, STAGES } from './levels';
import { createProceduralTextures, type ProceduralTextureSet } from './textures';
import type {
  AchievementId,
  DimensionPhase,
  GameState,
  HeroSkinId,
  HighScoreEntry,
  HudSnapshot,
  MusicTrackId,
  PlatformDef,
  PlayerProgression,
  PowerUpKind3D,
  RankGrade,
  SpeedMode,
  StageConfig,
  StageRecord,
  StageSummary,
  VirtualInputState,
} from './types';

const STORAGE_SCORES_KEY = 'aq4d_high_scores_v1';
const STORAGE_UNLOCKED_KEY = 'aq4d_unlocked_stage_v1';
const STORAGE_STAGE_RECORDS_KEY = 'aq4d_stage_records_v1';
const STORAGE_PROGRESS_KEY = 'aq4d_progression_v1';
const STORAGE_SPEED_KEY = 'aq4d_speed_mode_v1';
const STORAGE_ACHIEVEMENTS_KEY = 'aq4d_achievements_v1';
const STORAGE_SKIN_KEY = 'aq4d_hero_skin_v1';
const STORAGE_MUSIC_KEY = 'aq4d_music_track_v1';
const STORAGE_VOICE_KEY = 'aq4d_english_voice_v1';

const SPEED_MULTIPLIERS: Record<SpeedMode, number> = {
  normal: 1.0,
  fast: 1.3,
  turbo: 1.6,
};

const RANK_ORDER: Record<RankGrade, number> = {
  S: 4,
  A: 3,
  B: 2,
  C: 1,
};

const HERO_RANK_TITLES = [
  'Sky Novice',
  'Cloud Runner',
  'Wind Striker',
  'Star Knight',
  'Astral Champion',
  'Sky Sovereign',
];

function computeProgressionFromXp(totalXp: number): PlayerProgression {
  let level = 1;
  let remaining = Math.max(0, Math.floor(totalXp));
  let needed = 150;
  while (remaining >= needed && level < 50) {
    remaining -= needed;
    level += 1;
    needed = 150 + (level - 1) * 100;
  }
  const titleIdx = Math.min(HERO_RANK_TITLES.length - 1, Math.floor((level - 1) / 2));
  return {
    xp: Math.max(0, Math.floor(totalXp)),
    level,
    heroRankTitle: HERO_RANK_TITLES[titleIdx],
    xpIntoLevel: remaining,
    xpForNextLevel: needed,
  };
}

const _camTarget = new THREE.Vector3();
const _camDesiredPos = new THREE.Vector3();
const _moveVec = new THREE.Vector3();
const _forwardVec = new THREE.Vector3();
const _rightVec = new THREE.Vector3();

interface RuntimePlatform {
  def: PlatformDef;
  group: THREE.Group;
  x: number;
  y: number;
  z: number;
  dx: number;
  dy: number;
  dz: number;
  phase: number;
  phaseMaterial?: THREE.MeshStandardMaterial;
  pulseMaterial?: THREE.MeshStandardMaterial;
  pulseActive?: boolean;
  beltTexture?: THREE.CanvasTexture;
  waterfallMesh?: THREE.Mesh | null;
  crumbleState?: 'idle' | 'shaking' | 'fallen';
  crumbleTimer?: number;
}

interface RuntimeQuestionBlock {
  x: number;
  y: number;
  z: number;
  reward: 'coin' | 'star' | 'heart';
  used: boolean;
  bounceTimer: number;
  group: THREE.Group;
  mesh: THREE.Mesh;
}

interface RuntimeCrate {
  x: number;
  y: number;
  z: number;
  coins: number;
  broken: boolean;
  group: THREE.Group;
}

interface RuntimeCoin {
  x: number;
  y: number;
  z: number;
  collected: boolean;
  group: THREE.Group;
}

interface RuntimeStar {
  id: number;
  x: number;
  y: number;
  z: number;
  collected: boolean;
  group: THREE.Group;
}

interface RuntimePowerUp {
  x: number;
  y: number;
  z: number;
  kind: PowerUpKind3D;
  collected: boolean;
  group: THREE.Group;
}

interface RuntimeSpring {
  x: number;
  y: number;
  z: number;
  bounceAnim: number;
  group: THREE.Group;
  cap: THREE.Mesh;
}

interface RuntimeBoostRing {
  x: number;
  y: number;
  z: number;
  cooldown: number;
  group: THREE.Group;
}

interface RuntimeEnemy {
  kind: 'mushroom' | 'koopa' | 'sentinel' | 'warden';
  isBoss: boolean;
  x: number;
  y: number;
  baseY: number;
  z: number;
  patrolAxis: 'x' | 'z';
  patrolMin: number;
  patrolMax: number;
  speed: number;
  dir: 1 | -1;
  hp: number;
  maxHp: number;
  alive: boolean;
  hitFlash: number;
  shootCooldown: number;
  group: THREE.Group;
}

interface RuntimeParticle {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
}

interface RuntimeProjectile {
  mesh: THREE.Mesh;
  x: number;
  y: number;
  z: number;
  vx: number;
  vz: number;
  life: number;
}

interface RuntimeSpike {
  x: number;
  y: number;
  z: number;
  group: THREE.Group;
}

interface RuntimeBeam {
  x: number;
  y: number;
  z: number;
  length: number;
  speed: number;
  angle: number;
  group: THREE.Group;
}

interface RuntimeUpdraft {
  x: number;
  y: number;
  z: number;
  height: number;
  group: THREE.Group;
}

interface RuntimePendulum {
  x: number;
  y: number;
  z: number;
  pivotHeight: number;
  axis: 'x' | 'z';
  maxAngle: number;
  speed: number;
  phase: number;
  group: THREE.Group;
  arm: THREE.Group;
}

interface RuntimeBumper {
  x: number;
  y: number;
  z: number;
  force: number;
  cooldown: number;
  group: THREE.Group;
}

interface DemoWaypoint {
  x: number;
  y: number;
  z: number;
  phase?: DimensionPhase;
  movingPlatformId?: string;
  pulsePlatformId?: string;
  useChrono?: boolean;
}

export class WorldEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private textures: ProceduralTextureSet;
  private sound: SoundEngine;
  private isSoftwareGl: boolean;

  private stageRoot: THREE.Group = new THREE.Group();
  private skyClouds: THREE.Group = new THREE.Group();
  private distantMountains: THREE.Group = new THREE.Group();
  private hemiLight!: THREE.HemisphereLight;
  private sunLight!: THREE.DirectionalLight;
  private mtnMat!: THREE.MeshStandardMaterial;
  private cloudMat!: THREE.MeshStandardMaterial;
  private hero: HeroRig;

  private gameState: GameState = 'TITLE_MENU';
  private stageIdx: number = 0;
  private stageConfig: StageConfig = STAGES[0];
  private dimension: DimensionPhase = 'A';

  // Player physics
  private px = 0;
  private py = 0.5;
  private pz = 3;
  private vx = 0;
  private vy = 0;
  private vz = 0;
  private heroYaw = 0;
  private camYaw = 0;
  private onGround = false;
  private jumpsLeft = 2;
  private coyoteTimer = 0;
  private invulnTimer = 0;
  private attackTimer = 0;
  private attackCooldown = 0;
  private isSlamming = false;
  private animTime = 0;
  private standingPlatform: RuntimePlatform | null = null;

  // Buffs & Combo & Camera Shake & Speed/Level/Boost/Banner
  private hasShield = false;
  private magnetTimer = 0;
  private speedTimer = 0;
  private speedMode: SpeedMode = WorldEngine.loadSpeedMode();
  private heroSkin: HeroSkinId = WorldEngine.loadHeroSkin();
  private musicTrack: MusicTrackId = WorldEngine.loadMusicTrack();
  private englishVoice: boolean = WorldEngine.loadEnglishVoice();
  private progression: PlayerProgression = WorldEngine.loadProgression();
  private achievements: AchievementId[] = WorldEngine.loadAchievements();
  private stageXpGained = 0;
  private boostEnergy = 100;
  private isSprinting = false;
  private isGliding = false;
  private nextCoinHeartGoal = 50;
  private bannerText: string | null = null;
  private bannerTimer = 0;
  private sprintParticleTimer = 0;
  private glideParticleTimer = 0;
  private comboMultiplier = 1;
  private comboTimer = 0;
  private shakeTimer = 0;
  private chronoTimer = 0;
  private chronoCooldown = 0;

  // Demo Auto-Play & Gameplay Video Recorder
  private isDemoMode = false;
  private demoWaypoints: DemoWaypoint[] = [];
  private demoWaypointIdx = 0;
  private demoAutoRecording = false;
  private demoChronoUsed = false;
  private windParticleTimer = 0;
  private isRecording = false;
  private recordingSeconds = 0;
  private mediaRecorder: MediaRecorder | null = null;
  private recordedChunks: Blob[] = [];
  private recordingStream: MediaStream | null = null;

  // Pointer drag camera orbit state (multi-touch safe)
  private draggingCam = false;
  private activeCamPointerId: number | null = null;
  private lastPointerX = 0;

  // Game stats
  private lives = 3;
  private readonly maxLives = 3;
  private score = 0;
  private stageStartScore = 0;
  private coins = 0;
  private starsCollected = 0;
  private enemiesDefeated = 0;
  private elapsedSeconds = 0;
  private checkpointReached = false;
  private spawnPos = { x: 0, y: 0.5, z: 3 };
  private deathReason = '';
  private lastSummary: StageSummary | null = null;

  // Entities
  private platforms: RuntimePlatform[] = [];
  private questionBlocks: RuntimeQuestionBlock[] = [];
  private crates: RuntimeCrate[] = [];
  private coinEntities: RuntimeCoin[] = [];
  private starEntities: RuntimeStar[] = [];
  private powerups: RuntimePowerUp[] = [];
  private springs: RuntimeSpring[] = [];
  private boostRings: RuntimeBoostRing[] = [];
  private spikeHazards: RuntimeSpike[] = [];
  private beamHazards: RuntimeBeam[] = [];
  private updrafts: RuntimeUpdraft[] = [];
  private pendulums: RuntimePendulum[] = [];
  private bumpers: RuntimeBumper[] = [];
  private enemies: RuntimeEnemy[] = [];
  private particles: RuntimeParticle[] = [];
  private projectiles: RuntimeProjectile[] = [];
  private bossOrbs: RuntimeProjectile[] = [];
  private checkpointObj: { group: THREE.Group; banner: THREE.Mesh } | null = null;

  private particleGeo = new THREE.SphereGeometry(0.16, 6, 6);
  private bossOrbGeo = new THREE.SphereGeometry(0.36, 10, 10);
  private waveGeo = new THREE.TorusGeometry(0.42, 0.11, 6, 16, Math.PI);
  private particleMats = new Map<number, THREE.MeshBasicMaterial>();
  private bossOrbMat = new THREE.MeshBasicMaterial({ color: 0xe879f9 });
  private waveMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    side: THREE.DoubleSide,
  });

  private keys = new Set<string>();
  private virtualInput: VirtualInputState = {
    forward: false,
    backward: false,
    left: false,
    right: false,
    sprintHeld: false,
    jumpPressed: false,
    jumpHeld: false,
    attackPressed: false,
    slamPressed: false,
    phasePressed: false,
    chronoPressed: false,
    camLeft: false,
    camRight: false,
  };

  private frameId: number = 0;
  private lastTime = 0;
  private hudThrottle = 0;
  private onHudChange: (snapshot: HudSnapshot) => void;
  private onPersistenceChange: (
    scores: HighScoreEntry[],
    unlocked: number,
    records: Record<number, StageRecord>,
    progression: PlayerProgression,
    speedMode: SpeedMode,
    achievements: AchievementId[],
    heroSkin: HeroSkinId
  ) => void;

  constructor(
    container: HTMLElement,
    onHudChange: (snapshot: HudSnapshot) => void,
    onPersistenceChange: (
      scores: HighScoreEntry[],
      unlocked: number,
      records: Record<number, StageRecord>,
      progression: PlayerProgression,
      speedMode: SpeedMode,
      achievements: AchievementId[],
      heroSkin: HeroSkinId
    ) => void
  ) {
    this.container = container;
    this.onHudChange = onHudChange;
    this.onPersistenceChange = onPersistenceChange;
    this.sound = new SoundEngine(false);
    this.sound.setMusicTrack(this.musicTrack);
    this.sound.setEnglishVoiceEnabled(this.englishVoice);

    this.isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    const isCompactViewport = Math.min(window.innerWidth || 1024, window.innerHeight || 576) < 768;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, isCompactViewport ? 1.5 : 2)
    );
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(container.clientWidth || 1024, container.clientHeight || 576);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.touchAction = 'none';
    this.renderer.domElement.style.userSelect = 'none';
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(
      54,
      (container.clientWidth || 1024) / (container.clientHeight || 576),
      0.2,
      280
    );

    this.textures = createProceduralTextures(this.renderer.capabilities.getMaxAnisotropy());
    this.setupLightingAndBackdrop();

    this.hero = createHeroModel(this.heroSkin);
    this.scene.add(this.stageRoot);
    this.scene.add(this.hero.group);

    this.loadStage(0);
    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.emitHud();
    this.emitPersistence();
    this.lastTime = performance.now();
    this.startLoop();
  }

  public static loadHighScores(): HighScoreEntry[] {
    try {
      const raw = localStorage.getItem(STORAGE_SCORES_KEY);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      const valid: HighScoreEntry[] = [];
      for (const item of parsed) {
        if (!item || typeof item !== 'object') continue;
        const rec = item as Partial<HighScoreEntry>;
        if (typeof rec.score !== 'number' || !Number.isFinite(rec.score)) continue;
        const rank =
          rec.rank === 'S' || rec.rank === 'A' || rec.rank === 'B' || rec.rank === 'C'
            ? rec.rank
            : undefined;
        const speedMode =
          rec.speedMode === 'normal' || rec.speedMode === 'fast' || rec.speedMode === 'turbo'
            ? rec.speedMode
            : undefined;
        valid.push({
          id: typeof rec.id === 'string' ? rec.id.slice(0, 48) : `${valid.length}`,
          score: Math.max(0, Math.min(99_999_999, Math.floor(rec.score))),
          stageReached:
            typeof rec.stageReached === 'number' && Number.isFinite(rec.stageReached)
              ? Math.max(1, Math.min(STAGES.length, Math.floor(rec.stageReached)))
              : 1,
          stars:
            typeof rec.stars === 'number' && Number.isFinite(rec.stars)
              ? Math.max(0, Math.min(3, Math.floor(rec.stars)))
              : 0,
          rank,
          playerLevel:
            typeof rec.playerLevel === 'number' && Number.isFinite(rec.playerLevel)
              ? Math.max(1, Math.min(50, Math.floor(rec.playerLevel)))
              : 1,
          speedMode,
          victory: Boolean(rec.victory),
          dateIso: typeof rec.dateIso === 'string' ? rec.dateIso.slice(0, 40) : '',
        });
        if (valid.length >= 6) break;
      }
      return valid;
    } catch {
      return [];
    }
  }

  public static loadUnlockedStage(): number {
    try {
      const raw = localStorage.getItem(STORAGE_UNLOCKED_KEY);
      const parsed = raw ? Number.parseInt(raw, 10) : 1;
      return Number.isFinite(parsed) ? Math.max(1, Math.min(STAGES.length, parsed)) : 1;
    } catch {
      return 1;
    }
  }

  public static loadStageRecords(): Record<number, StageRecord> {
    try {
      const raw = localStorage.getItem(STORAGE_STAGE_RECORDS_KEY);
      if (!raw) return {};
      const parsed: unknown = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
      const cleaned: Record<number, StageRecord> = {};
      for (const [k, val] of Object.entries(parsed)) {
        const id = Number.parseInt(k, 10);
        if (!Number.isFinite(id) || id < 1 || id > STAGES.length) continue;
        if (!val || typeof val !== 'object') continue;
        const rec = val as Partial<StageRecord>;
        const bestRank =
          rec.bestRank === 'S' || rec.bestRank === 'A' || rec.bestRank === 'B' || rec.bestRank === 'C'
            ? rec.bestRank
            : undefined;
        cleaned[id] = {
          stars:
            typeof rec.stars === 'number' && Number.isFinite(rec.stars)
              ? Math.max(0, Math.min(3, Math.floor(rec.stars)))
              : 0,
          bestScore:
            typeof rec.bestScore === 'number' && Number.isFinite(rec.bestScore)
              ? Math.max(0, Math.min(99_999_999, Math.floor(rec.bestScore)))
              : 0,
          bestRank,
          bestTime:
            typeof rec.bestTime === 'number' && Number.isFinite(rec.bestTime)
              ? Math.max(0, Math.min(86_400, Math.floor(rec.bestTime)))
              : undefined,
        };
      }
      return cleaned;
    } catch {
      return {};
    }
  }

  public static loadProgression(): PlayerProgression {
    try {
      const raw = localStorage.getItem(STORAGE_PROGRESS_KEY);
      const xp = raw ? Number.parseInt(raw, 10) : 0;
      return computeProgressionFromXp(Number.isFinite(xp) ? Math.min(10_000_000, Math.max(0, xp)) : 0);
    } catch {
      return computeProgressionFromXp(0);
    }
  }

  public static loadSpeedMode(): SpeedMode {
    try {
      const raw = localStorage.getItem(STORAGE_SPEED_KEY);
      if (raw === 'normal' || raw === 'fast' || raw === 'turbo') return raw;
      return 'normal';
    } catch {
      return 'normal';
    }
  }

  public static loadAchievements(): AchievementId[] {
    try {
      const raw = localStorage.getItem(STORAGE_ACHIEVEMENTS_KEY);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      const allowed = new Set(ACHIEVEMENTS.map((a) => a.id));
      return parsed.filter((id): id is AchievementId => typeof id === 'string' && allowed.has(id as AchievementId));
    } catch {
      return [];
    }
  }

  public static loadHeroSkin(): HeroSkinId {
    try {
      const raw = localStorage.getItem(STORAGE_SKIN_KEY);
      if (raw === 'crimson' || raw === 'cyber' || raw === 'emerald' || raw === 'paladin' || raw === 'shadow') {
        return raw;
      }
      return 'crimson';
    } catch {
      return 'crimson';
    }
  }

  public static loadMusicTrack(): MusicTrackId {
    try {
      const raw = localStorage.getItem(STORAGE_MUSIC_KEY);
      if (
        raw === 'auto' ||
        raw === 'pop' ||
        raw === 'dance' ||
        raw === 'synthwave' ||
        raw === 'rock' ||
        raw === 'funk' ||
        raw === 'trap'
      ) {
        return raw;
      }
      return 'auto';
    } catch {
      return 'auto';
    }
  }

  public static loadEnglishVoice(): boolean {
    try {
      const raw = localStorage.getItem(STORAGE_VOICE_KEY);
      return raw === null ? true : raw === '1';
    } catch {
      return true;
    }
  }

  private emitPersistence(): void {
    this.onPersistenceChange(
      WorldEngine.loadHighScores(),
      WorldEngine.loadUnlockedStage(),
      WorldEngine.loadStageRecords(),
      this.progression,
      this.speedMode,
      this.achievements,
      this.heroSkin
    );
  }

  private showBanner(text: string): void {
    this.bannerText = text;
    this.bannerTimer = 2.8;
    this.emitHud();
  }

  private unlockAchievement(id: AchievementId): void {
    if (this.achievements.includes(id)) return;
    this.achievements = [...this.achievements, id];
    try {
      localStorage.setItem(STORAGE_ACHIEVEMENTS_KEY, JSON.stringify(this.achievements));
    } catch {
      // ignore
    }
    const def = ACHIEVEMENTS.find((a) => a.id === id);
    if (def) {
      this.sound.playTreasure();
      this.showBanner(`Medal Unlocked: ${def.title}`);
    }
    this.emitPersistence();
  }

  private awardXp(amount: number): void {
    if (amount <= 0) return;
    const prevLevel = this.progression.level;
    this.stageXpGained += amount;
    this.progression = computeProgressionFromXp(this.progression.xp + amount);
    try {
      localStorage.setItem(STORAGE_PROGRESS_KEY, String(this.progression.xp));
    } catch {
      // ignore storage errors
    }
    if (this.progression.level > prevLevel) {
      this.sound.playPowerUp();
      this.sound.speakEnglish(`Level up! ${this.progression.heroRankTitle}!`, true);
      this.showBanner(`LEVEL UP! Lv.${this.progression.level} · ${this.progression.heroRankTitle}`);
    }
  }

  private computeRank(): RankGrade {
    const totalStars = Math.max(1, this.starEntities.length);
    const totalEnemies = Math.max(1, this.enemies.length);
    let points = 0;

    // Stars (up to 45 pts)
    points += (this.starsCollected / totalStars) * 45;
    // Hearts left (up to 25 pts)
    points += (this.lives / this.maxLives) * 25;
    // Enemies defeated (up to 15 pts)
    points += Math.min(1, this.enemiesDefeated / totalEnemies) * 15;
    // Speed clear bonus (up to 15 pts)
    if (this.elapsedSeconds <= 55) points += 15;
    else if (this.elapsedSeconds <= 85) points += 10;
    else if (this.elapsedSeconds <= 125) points += 5;

    if (points >= 86) return 'S';
    if (points >= 68) return 'A';
    if (points >= 48) return 'B';
    return 'C';
  }

  private saveStageProgress(stars: number, stageScore: number, rank: RankGrade): void {
    const records = WorldEngine.loadStageRecords();
    const prev = records[this.stageConfig.id];
    const bestRank =
      prev?.bestRank && RANK_ORDER[prev.bestRank] > RANK_ORDER[rank] ? prev.bestRank : rank;
    const elapsed = Math.round(this.elapsedSeconds);
    const bestTime =
      typeof prev?.bestTime === 'number' ? Math.min(prev.bestTime, elapsed) : elapsed;

    records[this.stageConfig.id] = {
      stars: Math.max(prev?.stars ?? 0, stars),
      bestScore: Math.max(prev?.bestScore ?? 0, stageScore),
      bestRank,
      bestTime,
    };
    try {
      localStorage.setItem(STORAGE_STAGE_RECORDS_KEY, JSON.stringify(records));
      if (this.stageConfig.id + 1 > WorldEngine.loadUnlockedStage()) {
        localStorage.setItem(
          STORAGE_UNLOCKED_KEY,
          String(Math.min(STAGES.length, this.stageConfig.id + 1))
        );
      }
    } catch {
      // ignore storage errors
    }
    this.emitPersistence();
  }

  private saveHighScore(victory: boolean, rank: RankGrade): void {
    const existing = WorldEngine.loadHighScores();
    const entry: HighScoreEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      score: this.score,
      stageReached: this.stageConfig.id,
      stars: this.starsCollected,
      rank,
      playerLevel: this.progression.level,
      speedMode: this.speedMode,
      victory,
      dateIso: new Date().toISOString(),
    };
    const updated = [...existing, entry].sort((a, b) => b.score - a.score).slice(0, 6);
    try {
      localStorage.setItem(STORAGE_SCORES_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
    this.emitPersistence();
  }

  private setupLightingAndBackdrop(): void {
    this.hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x78553a, 0.85);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff5d6, 1.85);
    this.sunLight.position.set(22, 38, 18);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.width = 1024;
    this.sunLight.shadow.mapSize.height = 1024;
    this.sunLight.shadow.camera.near = 5;
    this.sunLight.shadow.camera.far = 140;
    const d = 48;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.02;
    this.scene.add(this.sunLight);

    this.mtnMat = new THREE.MeshStandardMaterial({
      color: 0x60a5fa,
      roughness: 0.92,
      flatShading: true,
    });
    for (let i = 0; i < 14; i++) {
      const angle = (i / 14) * Math.PI * 2;
      const dist = 105 + (i % 3) * 14;
      const h = 24 + (i % 4) * 10;
      const peak = new THREE.Mesh(new THREE.ConeGeometry(16 + (i % 3) * 5, h, 5), this.mtnMat);
      peak.position.set(Math.cos(angle) * dist, -12 + h * 0.35, -35 + Math.sin(angle) * dist);
      this.distantMountains.add(peak);
    }
    this.scene.add(this.distantMountains);

    this.cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 });
    for (let i = 0; i < 18; i++) {
      const cloud = new THREE.Group();
      for (let b = 0; b < 3; b++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(2.2 - b * 0.3, 10, 8), this.cloudMat);
        puff.position.set((b - 1) * 1.9, (b % 2) * 0.45, 0);
        puff.scale.y = 0.65;
        cloud.add(puff);
      }
      cloud.position.set(((i * 23) % 120) - 60, 12 + (i % 4) * 4, -10 - i * 5.2);
      this.skyClouds.add(cloud);
    }
    this.scene.add(this.skyClouds);
  }

  private applyBiomeAtmosphere(): void {
    const t = this.stageConfig.theme;
    this.scene.background = new THREE.Color(this.stageConfig.skyHorizon);
    const fogDensity =
      t === 'volcanic' || t === 'abyss' ? 0.0095 : t === 'storm' ? 0.0088 : 0.0076;
    this.scene.fog = new THREE.FogExp2(this.stageConfig.skyHorizon, fogDensity);

    const palettes: Record<
      StageConfig['theme'],
      {
        hemiSky: number;
        hemiGround: number;
        hemiInt: number;
        sun: number;
        sunInt: number;
        mtn: number;
        cloud: number;
      }
    > = {
      meadow: { hemiSky: 0x93c5fd, hemiGround: 0x78553a, hemiInt: 0.85, sun: 0xfff5d6, sunInt: 1.85, mtn: 0x60a5fa, cloud: 0xffffff },
      bamboo: { hemiSky: 0xa7f3d0, hemiGround: 0x365314, hemiInt: 0.9, sun: 0xfef9c3, sunInt: 1.75, mtn: 0x34d399, cloud: 0xecfdf5 },
      coral: { hemiSky: 0x99f6e4, hemiGround: 0x0e7490, hemiInt: 0.95, sun: 0xe0f2fe, sunInt: 1.8, mtn: 0x2dd4bf, cloud: 0xf0fdfa },
      sunset: { hemiSky: 0xfdba74, hemiGround: 0x9a3412, hemiInt: 0.9, sun: 0xfbbf24, sunInt: 2.0, mtn: 0xc2410c, cloud: 0xfef3c7 },
      frost: { hemiSky: 0xe0f2fe, hemiGround: 0x0284c7, hemiInt: 1.05, sun: 0xf0f9ff, sunInt: 1.7, mtn: 0x7dd3fc, cloud: 0xf0f9ff },
      clockwork: { hemiSky: 0xfde68a, hemiGround: 0x451a03, hemiInt: 0.88, sun: 0xfbbf24, sunInt: 1.9, mtn: 0x92400e, cloud: 0xfef3c7 },
      jungle: { hemiSky: 0x6ee7b7, hemiGround: 0x14532d, hemiInt: 0.9, sun: 0xfef08a, sunInt: 1.85, mtn: 0x059669, cloud: 0xd1fae5 },
      storm: { hemiSky: 0x7dd3fc, hemiGround: 0x0f172a, hemiInt: 0.9, sun: 0xe0f2fe, sunInt: 1.7, mtn: 0x1e293b, cloud: 0x94a3b8 },
      volcanic: { hemiSky: 0xfb923c, hemiGround: 0x450a0a, hemiInt: 0.85, sun: 0xfdba74, sunInt: 1.8, mtn: 0x44403c, cloud: 0x78716c },
      crystal: { hemiSky: 0xf0abfc, hemiGround: 0x3b0764, hemiInt: 0.92, sun: 0xfae8ff, sunInt: 1.75, mtn: 0x6b21a8, cloud: 0xf5d0fe },
      cyber: { hemiSky: 0x22d3ee, hemiGround: 0x083344, hemiInt: 0.92, sun: 0xcffafe, sunInt: 1.75, mtn: 0x0e7490, cloud: 0x67e8f9 },
      solar: { hemiSky: 0xfef08a, hemiGround: 0x92400e, hemiInt: 1.0, sun: 0xffffff, sunInt: 2.05, mtn: 0xd97706, cloud: 0xfef9c3 },
      twilight: { hemiSky: 0xc4b5fd, hemiGround: 0x312e81, hemiInt: 0.9, sun: 0xf5d0fe, sunInt: 1.75, mtn: 0x4c1d95, cloud: 0xe9d5ff },
      abyss: { hemiSky: 0xa855f7, hemiGround: 0x09090b, hemiInt: 0.85, sun: 0xf43f5e, sunInt: 1.7, mtn: 0x27272a, cloud: 0x581c87 },
      aurora: { hemiSky: 0x5eead4, hemiGround: 0x134e4a, hemiInt: 0.95, sun: 0xe879f9, sunInt: 1.8, mtn: 0x0f766e, cloud: 0x99f6e4 },
      cosmic: { hemiSky: 0x38bdf8, hemiGround: 0x0f172a, hemiInt: 0.95, sun: 0xe0f2fe, sunInt: 1.85, mtn: 0x1e1b4b, cloud: 0x93c5fd },
    };

    const p = palettes[t];
    this.hemiLight.color.setHex(p.hemiSky);
    this.hemiLight.groundColor.setHex(p.hemiGround);
    this.hemiLight.intensity = p.hemiInt;
    this.sunLight.color.setHex(p.sun);
    this.sunLight.intensity = p.sunInt;
    this.mtnMat.color.setHex(p.mtn);
    this.cloudMat.color.setHex(p.cloud);
  }

  private clearStage(): void {
    const sharedGeos = new Set<THREE.BufferGeometry>([
      this.particleGeo,
      this.bossOrbGeo,
      this.waveGeo,
    ]);
    const sharedMats = new Set<THREE.Material>([
      this.bossOrbMat,
      this.waveMat,
      ...this.particleMats.values(),
    ]);

    for (const p of this.platforms) {
      p.beltTexture?.dispose();
    }

    this.stageRoot.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry && !sharedGeos.has(mesh.geometry)) {
          mesh.geometry.dispose();
        }
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const m of mats) {
          if (m && !sharedMats.has(m)) {
            m.dispose();
          }
        }
      }
    });

    while (this.stageRoot.children.length > 0) {
      this.stageRoot.remove(this.stageRoot.children[0]);
    }
    this.platforms = [];
    this.questionBlocks = [];
    this.crates = [];
    this.coinEntities = [];
    this.starEntities = [];
    this.powerups = [];
    this.springs = [];
    this.boostRings = [];
    this.spikeHazards = [];
    this.beamHazards = [];
    this.updrafts = [];
    this.pendulums = [];
    this.bumpers = [];
    this.enemies = [];
    this.particles = [];
    this.projectiles = [];
    this.bossOrbs = [];
    this.checkpointObj = null;
  }

  private loadStage(index: number): void {
    this.clearStage();
    this.stageIdx = Math.max(0, Math.min(STAGES.length - 1, index));
    this.stageConfig = STAGES[this.stageIdx];
    this.stageStartScore = this.score;
    this.dimension = 'A';
    this.coins = 0;
    this.nextCoinHeartGoal = 50;
    this.starsCollected = 0;
    this.enemiesDefeated = 0;
    this.elapsedSeconds = 0;
    this.checkpointReached = false;
    this.hasShield = false;
    this.magnetTimer = 0;
    this.speedTimer = 0;
    this.stageXpGained = 0;
    this.boostEnergy = 100;
    this.isSprinting = false;
    this.isGliding = false;
    this.bannerText = null;
    this.bannerTimer = 0;
    this.comboMultiplier = 1;
    this.comboTimer = 0;
    this.spawnPos = { ...this.stageConfig.spawn };

    this.applyBiomeAtmosphere();
    this.sound.setMusicTheme(this.stageConfig.theme);

    for (const def of this.stageConfig.platforms) {
      let group: THREE.Group;
      let phaseMaterial: THREE.MeshStandardMaterial | undefined;
      let pulseMaterial: THREE.MeshStandardMaterial | undefined;
      let beltTexture: THREE.CanvasTexture | undefined;
      let waterfallMesh: THREE.Mesh | null = null;

      if (def.kind === 'bridge') {
        group = createWoodenBridgeGroup(def, this.textures);
      } else if (def.kind === 'phase4d') {
        const res = createPhase4DGroup(def, def.phaseGroup ?? 'A');
        group = res.group;
        phaseMaterial = res.material;
      } else if (def.kind === 'pulse') {
        const res = createPulsePlatformGroup(def, this.stageConfig.theme);
        group = res.group;
        pulseMaterial = res.material;
      } else if (def.kind === 'conveyor') {
        const res = createConveyorPlatformGroup(def, this.textures);
        group = res.group;
        beltTexture = res.beltTexture;
      } else if (def.kind === 'crumble') {
        group = createCrumblePlatformGroup(def, this.stageConfig.theme);
      } else if (def.kind === 'brick' || def.kind === 'moving') {
        group = new THREE.Group();
        const mat = new THREE.MeshStandardMaterial({
          map: def.kind === 'brick' ? this.textures.brick : this.textures.woodPlank,
          roughness: 0.75,
        });
        const box = new THREE.Mesh(new THREE.BoxGeometry(def.w, def.h, def.d), mat);
        box.position.y = -def.h / 2;
        box.castShadow = true;
        box.receiveShadow = true;
        group.add(box);
      } else {
        const res = createFloatingIslandGroup(def, this.textures, this.stageConfig.theme);
        group = res.group;
        waterfallMesh = res.waterfallMesh;
      }

      group.position.set(def.x, def.y, def.z);
      this.stageRoot.add(group);
      this.platforms.push({
        def,
        group,
        x: def.x,
        y: def.y,
        z: def.z,
        dx: 0,
        dy: 0,
        dz: 0,
        phase: 0,
        phaseMaterial,
        pulseMaterial,
        pulseActive: def.kind === 'pulse' ? true : undefined,
        beltTexture,
        waterfallMesh,
        crumbleState: def.kind === 'crumble' ? 'idle' : undefined,
        crumbleTimer: 0,
      });
    }

    for (const qb of this.stageConfig.questionBlocks) {
      const { group, mesh } = createQuestionBlockGroup(this.textures);
      group.position.set(qb.x, qb.y, qb.z);
      this.stageRoot.add(group);
      this.questionBlocks.push({
        x: qb.x,
        y: qb.y,
        z: qb.z,
        reward: qb.reward,
        used: false,
        bounceTimer: 0,
        group,
        mesh,
      });
    }

    for (const c of this.stageConfig.crates) {
      const group = createCrateGroup(this.textures);
      group.position.set(c.x, c.y, c.z);
      this.stageRoot.add(group);
      this.crates.push({ ...c, broken: false, group });
    }

    for (const c of this.stageConfig.coins) {
      const group = createCoinGroup();
      group.position.set(c.x, c.y, c.z);
      this.stageRoot.add(group);
      this.coinEntities.push({ ...c, collected: false, group });
    }

    for (const s of this.stageConfig.stars) {
      const group = createStarGroup();
      group.position.set(s.x, s.y, s.z);
      this.stageRoot.add(group);
      this.starEntities.push({ ...s, collected: false, group });
    }

    for (const pw of this.stageConfig.powerups) {
      const group = createPowerUp3DModel(pw.kind);
      group.position.set(pw.x, pw.y, pw.z);
      this.stageRoot.add(group);
      this.powerups.push({ ...pw, collected: false, group });
    }

    for (const sp of this.stageConfig.springs) {
      const { group, cap } = createSpringPadModel();
      group.position.set(sp.x, sp.y, sp.z);
      this.stageRoot.add(group);
      this.springs.push({ x: sp.x, y: sp.y, z: sp.z, bounceAnim: 0, group, cap });
    }

    for (const br of this.stageConfig.boostRings) {
      const group = createBoostRingModel();
      group.position.set(br.x, br.y, br.z);
      this.stageRoot.add(group);
      this.boostRings.push({ x: br.x, y: br.y, z: br.z, cooldown: 0, group });
    }

    for (const sk of this.stageConfig.spikes) {
      const group = createSpikeClusterModel(this.stageConfig.theme);
      group.position.set(sk.x, sk.y, sk.z);
      this.stageRoot.add(group);
      this.spikeHazards.push({ x: sk.x, y: sk.y, z: sk.z, group });
    }

    for (const bm of this.stageConfig.beams) {
      const group = createBeamHazardModel(bm.length, this.stageConfig.theme);
      group.position.set(bm.x, bm.y, bm.z);
      const startAngle = bm.startAngle ?? 0;
      group.rotation.y = startAngle;
      this.stageRoot.add(group);
      this.beamHazards.push({
        x: bm.x,
        y: bm.y,
        z: bm.z,
        length: bm.length,
        speed: bm.speed,
        angle: startAngle,
        group,
      });
    }

    for (const up of this.stageConfig.updrafts) {
      const group = createUpdraftVentModel(up.height, this.stageConfig.theme);
      group.position.set(up.x, up.y, up.z);
      this.stageRoot.add(group);
      this.updrafts.push({ ...up, group });
    }

    for (const pd of this.stageConfig.pendulums) {
      const { group, arm } = createPendulumHazardModel(pd.pivotHeight, this.stageConfig.theme);
      group.position.set(pd.x, pd.y + pd.pivotHeight, pd.z);
      this.stageRoot.add(group);
      this.pendulums.push({
        x: pd.x,
        y: pd.y,
        z: pd.z,
        pivotHeight: pd.pivotHeight,
        axis: pd.axis,
        maxAngle: pd.maxAngle,
        speed: pd.speed,
        phase: pd.phaseOffset ?? 0,
        group,
        arm,
      });
    }

    for (const bp of this.stageConfig.bumpers) {
      const group = createBumperModel(this.stageConfig.theme);
      group.position.set(bp.x, bp.y, bp.z);
      this.stageRoot.add(group);
      this.bumpers.push({
        x: bp.x,
        y: bp.y,
        z: bp.z,
        force: bp.force ?? 11.5,
        cooldown: 0,
        group,
      });
    }

    const enemyMult = this.stageConfig.mechanics.enemySpeedMult;
    for (const e of this.stageConfig.enemies) {
      const isBoss = e.kind === 'warden';
      const group =
        e.kind === 'mushroom'
          ? createMushroomEnemyModel()
          : e.kind === 'sentinel'
            ? createSentinelEnemyModel()
            : createKoopaEnemyModel(isBoss);
      group.position.set(e.x, e.y, e.z);
      this.stageRoot.add(group);
      this.enemies.push({
        kind: e.kind,
        isBoss,
        x: e.x,
        y: e.y,
        baseY: e.y,
        z: e.z,
        patrolAxis: e.patrolAxis,
        patrolMin: e.patrolMin,
        patrolMax: e.patrolMax,
        speed: e.speed * enemyMult,
        dir: 1,
        hp: e.maxHp ?? (isBoss ? 4 : 1),
        maxHp: e.maxHp ?? (isBoss ? 4 : 1),
        alive: true,
        hitFlash: 0,
        shootCooldown: 2.0,
        group,
      });
    }

    const cp = createCheckpointGroup();
    cp.group.position.set(
      this.stageConfig.checkpoint.x,
      this.stageConfig.checkpoint.y,
      this.stageConfig.checkpoint.z
    );
    this.stageRoot.add(cp.group);
    this.checkpointObj = cp;

    const castle = createCastleGoalGroup(this.textures, this.stageConfig.theme);
    castle.position.set(
      this.stageConfig.castle.x,
      this.stageConfig.castle.y,
      this.stageConfig.castle.z
    );
    this.stageRoot.add(castle);

    this.demoWaypoints = this.buildDemoWaypoints(this.stageConfig);
    this.demoWaypointIdx = 0;
    this.demoChronoUsed = false;

    this.respawnHero(true);
    this.updatePhaseVisuals();
  }

  private buildDemoWaypoints(stage: StageConfig): DemoWaypoint[] {
    const orderedPlatforms: PlatformDef[] = stage.demoPath
      ? stage.demoPath
          .map((id) => stage.platforms.find((p) => p.id === id))
          .filter((p): p is PlatformDef => Boolean(p))
      : stage.platforms
          .filter((p) => p.kind !== 'brick' && Math.abs(p.x) <= 5.0)
          .sort((a, b) => b.z - a.z);

    const wps: DemoWaypoint[] = [];
    for (const p of orderedPlatforms) {
      wps.push({
        x: p.x,
        y: p.y,
        z: p.z,
        phase: p.phaseGroup,
        movingPlatformId: p.kind === 'moving' ? p.id : undefined,
        pulsePlatformId: p.kind === 'pulse' ? p.id : undefined,
        useChrono:
          p.kind === 'moving' ||
          p.kind === 'crumble' ||
          p.kind === 'pulse' ||
          p.phaseGroup === 'B',
      });
    }
    wps.push({
      x: stage.castle.x,
      y: stage.castle.y,
      z: stage.castle.z + 2.0,
    });
    return wps;
  }

  private respawnHero(resetCamera = false): void {
    this.px = this.spawnPos.x;
    this.py = this.spawnPos.y + 0.2;
    this.pz = this.spawnPos.z;
    this.vx = 0;
    this.vy = 0;
    this.vz = 0;
    this.heroYaw = 0;
    this.onGround = false;
    this.isSlamming = false;
    this.jumpsLeft = 2;
    this.invulnTimer = 1.2;
    this.standingPlatform = null;
    this.hero.group.position.set(this.px, this.py, this.pz);
    this.hero.group.rotation.y = this.heroYaw;

    if (resetCamera) {
      this.camYaw = 0;
      this.camera.position.set(this.px, this.py + 5.2, this.pz + 10.5);
      this.camera.lookAt(this.px, this.py + 1.5, this.pz - 4);
    }
  }

  private updatePhaseVisuals(): void {
    for (const p of this.platforms) {
      if (p.def.kind !== 'phase4d' || !p.phaseMaterial) continue;
      const active = p.def.phaseGroup === this.dimension;
      p.phaseMaterial.opacity = active ? 0.92 : 0.16;
      p.phaseMaterial.emissiveIntensity = active ? 0.45 : 0.06;
    }
  }

  private bumpCombo(basePoints: number): void {
    if (this.comboTimer > 0) {
      this.comboMultiplier = Math.min(5, this.comboMultiplier + 1);
    } else {
      this.comboMultiplier = 1;
    }
    this.comboTimer = 3.5;
    this.score += basePoints * this.comboMultiplier;
    if (this.comboMultiplier >= 5) {
      this.unlockAchievement('combo_master');
    }
  }

  private getParticleMaterial(color: number): THREE.MeshBasicMaterial {
    let mat = this.particleMats.get(color);
    if (!mat) {
      mat = new THREE.MeshBasicMaterial({ color });
      this.particleMats.set(color, mat);
    }
    return mat;
  }

  private spawnBurst(x: number, y: number, z: number, color: number, count = 8): void {
    const mat = this.getParticleMaterial(color);
    const actualCount = this.isSoftwareGl ? Math.max(3, Math.ceil(count * 0.6)) : count;
    for (let i = 0; i < actualCount; i++) {
      if (this.particles.length >= 140) {
        const oldest = this.particles.shift();
        if (oldest) this.stageRoot.remove(oldest.mesh);
      }
      const mesh = new THREE.Mesh(this.particleGeo, mat);
      mesh.position.set(x, y, z);
      this.stageRoot.add(mesh);
      const angle = (Math.PI * 2 * i) / actualCount + Math.random() * 0.4;
      const spd = 2.5 + Math.random() * 3.5;
      this.particles.push({
        mesh,
        vx: Math.cos(angle) * spd,
        vy: 3.5 + Math.random() * 4.5,
        vz: Math.sin(angle) * spd,
        life: 0.45,
        maxLife: 0.45,
      });
    }
  }

  private clearHeldInputs(): void {
    this.keys.clear();
    this.draggingCam = false;
    this.activeCamPointerId = null;
    this.virtualInput.forward = false;
    this.virtualInput.backward = false;
    this.virtualInput.left = false;
    this.virtualInput.right = false;
    this.virtualInput.sprintHeld = false;
    this.virtualInput.jumpHeld = false;
    this.virtualInput.camLeft = false;
    this.virtualInput.camRight = false;
  }

  private handleWindowBlur = (): void => {
    this.clearHeldInputs();
  };

  private handleVisibilityChange = (): void => {
    if (document.hidden) {
      this.clearHeldInputs();
      if (this.gameState === 'PLAYING') {
        this.pauseGame();
      }
    }
  };

  private bindEvents(): void {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleWindowBlur);
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('orientationchange', this.handleResize);
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.handleContextRestored);
    this.renderer.domElement.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('pointercancel', this.handlePointerUp);
  }

  private handlePointerDown = (e: PointerEvent): void => {
    this.sound.unlock();
    if (this.gameState !== 'PLAYING' || this.activeCamPointerId !== null) return;
    this.draggingCam = true;
    this.activeCamPointerId = e.pointerId;
    this.lastPointerX = e.clientX;
  };

  private handlePointerMove = (e: PointerEvent): void => {
    if (!this.draggingCam || e.pointerId !== this.activeCamPointerId || this.gameState !== 'PLAYING') {
      return;
    }
    const dx = e.clientX - this.lastPointerX;
    this.lastPointerX = e.clientX;
    this.camYaw -= dx * 0.0055;
  };

  private handlePointerUp = (e: PointerEvent): void => {
    if (e.pointerId === this.activeCamPointerId) {
      this.draggingCam = false;
      this.activeCamPointerId = null;
    }
  };

  private handleContextLost = (e: Event): void => {
    e.preventDefault();
    this.stopLoop();
  };

  private handleContextRestored = (): void => {
    this.lastTime = performance.now();
    this.startLoop();
  };

  private handleResize = (): void => {
    const w = this.container.clientWidth || window.innerWidth || 1024;
    const h = this.container.clientHeight || window.innerHeight || 576;
    const isCompactViewport = Math.min(w, h) < 768;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, isCompactViewport ? 1.5 : 2)
    );
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    this.sound.unlock();
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', ' '].includes(e.key)) {
      if (this.gameState === 'PLAYING' || this.gameState === 'PAUSED') {
        e.preventDefault();
      }
    }

    const code = e.code;
    this.keys.add(code);

    if (this.gameState === 'PLAYING') {
      if (
        this.isDemoMode &&
        [
          'KeyW',
          'KeyA',
          'KeyS',
          'KeyD',
          'ArrowUp',
          'ArrowDown',
          'ArrowLeft',
          'ArrowRight',
        ].includes(code)
      ) {
        this.isDemoMode = false;
        this.demoAutoRecording = false;
        this.showBanner('Manual Control Active');
      }
      if ((code === 'Space' || code === 'KeyK') && !e.repeat) {
        this.virtualInput.jumpPressed = true;
        this.virtualInput.jumpHeld = true;
      }
      if (code === 'KeyJ' && !e.repeat) {
        this.virtualInput.attackPressed = true;
      }
      if ((code === 'KeyC' || code === 'ControlLeft') && !e.repeat) {
        this.virtualInput.slamPressed = true;
      }
      if ((code === 'KeyF' || code === 'Tab') && !e.repeat) {
        e.preventDefault();
        this.virtualInput.phasePressed = true;
      }
      if (code === 'KeyV' && !e.repeat) {
        this.virtualInput.chronoPressed = true;
      }
    }

    if (code === 'KeyM' && !e.repeat) {
      this.toggleMute();
    }
    if ((code === 'KeyP' || code === 'Escape') && !e.repeat) {
      if (this.gameState === 'PLAYING') this.pauseGame();
      else if (this.gameState === 'PAUSED') this.resumeGame();
    }
    if (code === 'KeyR' && !e.repeat) {
      if (this.gameState === 'PLAYING' || this.gameState === 'PAUSED') {
        this.restartStage();
      }
    }
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
    if (e.code === 'Space' || e.code === 'KeyK') {
      this.virtualInput.jumpHeld = false;
    }
  };

  public setVirtualInput(action: keyof VirtualInputState, active: boolean): void {
    if (active) this.sound.unlock();
    if (action === 'jumpPressed') {
      if (active) {
        this.virtualInput.jumpPressed = true;
        this.virtualInput.jumpHeld = true;
      } else {
        this.virtualInput.jumpHeld = false;
      }
      return;
    }
    if (action === 'attackPressed' && active) {
      this.virtualInput.attackPressed = true;
      return;
    }
    if (action === 'slamPressed' && active) {
      this.virtualInput.slamPressed = true;
      return;
    }
    if (action === 'phasePressed' && active) {
      this.virtualInput.phasePressed = true;
      return;
    }
    if (action === 'chronoPressed' && active) {
      this.virtualInput.chronoPressed = true;
      return;
    }
    this.virtualInput[action] = active;
  }

  public startNewGame(startStageIdx = 0): void {
    this.sound.unlock();
    this.isDemoMode = false;
    this.demoAutoRecording = false;
    this.chronoTimer = 0;
    this.chronoCooldown = 0;
    this.score = 0;
    this.lives = this.maxLives;
    this.lastSummary = null;
    this.deathReason = '';
    this.loadStage(startStageIdx);
    this.gameState = 'PLAYING';
    this.sound.startMusic(this.stageConfig.theme);
    this.announceStageStart();
    this.emitHud();
  }

  private announceStageStart(): void {
    const hasBoss = this.stageConfig.enemies.some((e) => (e.maxHp ?? 1) >= 4);
    const line = hasBoss
      ? `Stage ${this.stageConfig.id}, ${this.stageConfig.name}. Boss battle ahead!`
      : `Stage ${this.stageConfig.id}, ${this.stageConfig.name}. Let's go!`;
    this.sound.speakEnglish(line, true);
  }

  public startDemoMode(recordVideo = false, startStageIdx = 0): void {
    this.sound.unlock();
    this.isDemoMode = true;
    this.demoWaypointIdx = 0;
    this.demoChronoUsed = false;
    this.demoAutoRecording = recordVideo;
    this.chronoTimer = 0;
    this.chronoCooldown = 0;
    this.score = 0;
    this.lives = this.maxLives;
    this.lastSummary = null;
    this.deathReason = '';
    this.loadStage(startStageIdx);
    this.gameState = 'PLAYING';
    this.sound.startMusic(this.stageConfig.theme);
    if (recordVideo && !this.isRecording) {
      this.startRecording();
      this.showBanner(`Multi-Stage Demo & Recording: Stage ${this.stageConfig.id}`);
    } else {
      this.showBanner(`Demo Tour: Stage ${this.stageConfig.id} · ${this.stageConfig.name}`);
    }
    this.emitHud();
  }

  public stopDemoMode(): void {
    if (!this.isDemoMode) return;
    this.isDemoMode = false;
    this.demoAutoRecording = false;
    this.virtualInput.jumpHeld = false;
    this.showBanner('Manual Control Active');
    this.emitHud();
  }

  public toggleRecording(): void {
    if (this.isRecording) {
      this.stopRecording();
    } else {
      this.startRecording();
    }
  }

  public startRecording(): void {
    if (this.isRecording) return;
    const canvas = this.renderer.domElement as HTMLCanvasElement & {
      captureStream?: (frameRate?: number) => MediaStream;
    };
    if (typeof canvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
      this.showBanner('Video recording is not supported in this browser');
      return;
    }

    try {
      const videoStream = canvas.captureStream(30);
      const audioStream = this.sound.getAudioStream();
      const tracks: MediaStreamTrack[] = [...videoStream.getVideoTracks()];
      if (audioStream) {
        tracks.push(...audioStream.getAudioTracks());
      }
      const combined = new MediaStream(tracks);
      const mimeTypes = [
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=vp8,opus',
        'video/webm',
      ];
      const supportedMime = mimeTypes.find((m) => MediaRecorder.isTypeSupported(m));
      const recorder = supportedMime
        ? new MediaRecorder(combined, { mimeType: supportedMime, videoBitsPerSecond: 4_000_000 })
        : new MediaRecorder(combined);

      this.recordedChunks = [];
      this.recordingStream = combined;
      this.mediaRecorder = recorder;
      this.recordingSeconds = 0;
      this.isRecording = true;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          this.recordedChunks.push(ev.data);
        }
      };

      recorder.onstop = () => {
        const chunks = this.recordedChunks;
        this.recordedChunks = [];
        this.recordingStream?.getTracks().forEach((t) => t.stop());
        this.recordingStream = null;
        this.mediaRecorder = null;
        this.isRecording = false;
        this.recordingSeconds = 0;

        if (chunks.length > 0) {
          const blob = new Blob(chunks, { type: supportedMime ?? 'video/webm' });
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `adventure-quest-4d-stage-${this.stageConfig.id}.webm`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.setTimeout(() => URL.revokeObjectURL(url), 4000);
          this.showBanner('Gameplay Video Saved (.webm)! Ready for GitHub');
        } else {
          this.emitHud();
        }
      };

      recorder.start(500);
      this.emitHud();
    } catch {
      this.isRecording = false;
      this.mediaRecorder = null;
      this.recordingStream = null;
      this.showBanner('Unable to start gameplay recording');
    }
  }

  public stopRecording(): void {
    this.demoAutoRecording = false;
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      this.mediaRecorder.stop();
    } else {
      this.isRecording = false;
      this.recordingSeconds = 0;
      this.emitHud();
    }
  }

  public triggerChronoSlow(): void {
    if (this.gameState !== 'PLAYING') return;
    if (this.chronoTimer > 0 || this.chronoCooldown > 0) return;
    this.sound.unlock();
    this.chronoTimer = 4.0;
    this.chronoCooldown = 10.0;
    this.sound.playChrono();
    this.spawnBurst(this.px, this.py + 1.1, this.pz, 0xc084fc, 16);
    this.showBanner('4D Chrono Slow! World Slowed 4s');
    this.emitHud();
  }

  public restartStage(): void {
    this.sound.unlock();
    this.isDemoMode = false;
    this.demoAutoRecording = false;
    this.chronoTimer = 0;
    this.chronoCooldown = 0;
    this.score = this.stageStartScore;
    this.lives = this.maxLives;
    this.deathReason = '';
    this.loadStage(this.stageIdx);
    this.gameState = 'PLAYING';
    this.sound.startMusic(this.stageConfig.theme);
    this.announceStageStart();
    this.emitHud();
  }

  public nextStage(): void {
    if (this.stageIdx + 1 < STAGES.length) {
      this.sound.unlock();
      this.isDemoMode = false;
      this.chronoTimer = 0;
      this.chronoCooldown = 0;
      this.loadStage(this.stageIdx + 1);
      this.gameState = 'PLAYING';
      this.sound.startMusic(this.stageConfig.theme);
      this.announceStageStart();
      this.emitHud();
    }
  }

  public switchStage(stageIdx: number): void {
    this.sound.unlock();
    this.isDemoMode = false;
    this.demoAutoRecording = false;
    this.chronoTimer = 0;
    this.chronoCooldown = 0;
    this.lives = this.maxLives;
    this.deathReason = '';
    this.loadStage(stageIdx);
    this.gameState = 'PLAYING';
    this.sound.startMusic(this.stageConfig.theme);
    this.announceStageStart();
    this.emitHud();
  }

  public setSpeedMode(mode: SpeedMode): void {
    this.speedMode = mode;
    try {
      localStorage.setItem(STORAGE_SPEED_KEY, mode);
    } catch {
      // ignore
    }
    this.emitPersistence();
    this.emitHud();
  }

  public setHeroSkin(skinId: HeroSkinId): void {
    this.heroSkin = skinId;
    applyHeroSkin(this.hero, skinId);
    try {
      localStorage.setItem(STORAGE_SKIN_KEY, skinId);
    } catch {
      // ignore
    }
    this.emitPersistence();
    this.emitHud();
  }

  public setMusicTrack(trackId: MusicTrackId): void {
    this.sound.unlock();
    this.musicTrack = trackId;
    this.sound.setMusicTrack(trackId);
    if (trackId !== 'custom') {
      try {
        localStorage.setItem(STORAGE_MUSIC_KEY, trackId);
      } catch {
        // ignore
      }
    }
    if (this.gameState === 'TITLE_MENU') {
      this.sound.startMusic(this.stageConfig.theme);
    }
    this.emitHud();
  }

  public previewStageMusic(theme: string): void {
    this.sound.unlock();
    this.sound.setMusicTheme(theme);
    this.emitHud();
  }

  public setCustomMusicFile(file: File): void {
    this.sound.unlock();
    const name = this.sound.setCustomMusicFile(file);
    if (!name) {
      this.showBanner('Please select a valid audio file (under 100 MB)');
      return;
    }
    this.musicTrack = 'custom';
    this.showBanner(`Playing Custom Song: ${name}`);
    this.emitHud();
  }

  public toggleEnglishVoice(): void {
    this.sound.unlock();
    this.englishVoice = !this.englishVoice;
    this.sound.setEnglishVoiceEnabled(this.englishVoice);
    try {
      localStorage.setItem(STORAGE_VOICE_KEY, this.englishVoice ? '1' : '0');
    } catch {
      // ignore
    }
    if (this.englishVoice) {
      this.sound.speakEnglish('English voice enabled!', true);
    }
    this.emitHud();
  }

  public pauseGame(): void {
    if (this.gameState !== 'PLAYING') return;
    this.clearHeldInputs();
    this.sound.stopMusic();
    this.gameState = 'PAUSED';
    this.emitHud();
  }

  public resumeGame(): void {
    if (this.gameState !== 'PAUSED') return;
    this.sound.unlock();
    this.gameState = 'PLAYING';
    this.lastTime = performance.now();
    this.sound.startMusic(this.stageConfig.theme);
    this.emitHud();
  }

  public returnToMenu(): void {
    this.clearHeldInputs();
    this.isDemoMode = false;
    this.demoAutoRecording = false;
    this.chronoTimer = 0;
    this.chronoCooldown = 0;
    this.sound.stopMusic();
    this.gameState = 'TITLE_MENU';
    this.loadStage(0);
    this.emitHud();
  }

  public toggleMute(): void {
    this.sound.unlock();
    this.sound.toggleMute();
    this.emitHud();
  }

  public toggleDimension(): void {
    if (this.gameState !== 'PLAYING') return;
    this.sound.unlock();
    this.dimension = this.dimension === 'A' ? 'B' : 'A';
    this.sound.playPowerUp();
    this.updatePhaseVisuals();
    this.spawnBurst(
      this.px,
      this.py + 1.0,
      this.pz,
      this.dimension === 'A' ? 0x38bdf8 : 0xc084fc,
      10
    );
    this.emitHud();
  }

  private handleHurt(reason: string): void {
    if (this.invulnTimer > 0) return;

    if (this.hasShield) {
      this.hasShield = false;
      this.invulnTimer = 1.4;
      this.vy = 6.5;
      this.shakeTimer = 0.2;
      this.sound.playShieldBreak();
      this.spawnBurst(this.px, this.py + 1.0, this.pz, 0x38bdf8, 16);
      this.emitHud();
      return;
    }

    this.lives -= 1;
    this.comboMultiplier = 1;
    this.comboTimer = 0;
    this.shakeTimer = 0.28;
    this.sound.playHurt();
    this.spawnBurst(this.px, this.py + 1.0, this.pz, 0xef4444, 12);

    if (this.lives <= 0) {
      this.deathReason = reason;
      this.gameState = 'GAME_OVER';
      this.sound.stopMusic();
      this.sound.playGameOver();
      this.sound.speakEnglish('Game over. Try again!', true);
      this.saveHighScore(false, this.computeRank());
      this.emitHud();
    } else {
      this.vy = 7.5;
      this.invulnTimer = 1.6;
      this.emitHud();
    }
  }

  private triggerGroundSlamShockwave(): void {
    this.isSlamming = false;
    this.shakeTimer = 0.25;
    this.sound.playStomp();
    this.spawnBurst(this.px, this.py + 0.15, this.pz, 0xfbbf24, 16);

    // Smash nearby crates within 2.8 units
    for (const c of this.crates) {
      if (c.broken) continue;
      if (Math.hypot(this.px - c.x, this.pz - c.z) < 2.8 && Math.abs(this.py - c.y) < 1.8) {
        c.broken = true;
        c.group.visible = false;
        this.coins += c.coins;
        this.awardXp(c.coins * 10);
        this.bumpCombo(c.coins * 20);
        this.spawnBurst(c.x, c.y + 0.6, c.z, 0xd97706, 12);
      }
    }

    // Damage enemies within 2.9 units
    for (const e of this.enemies) {
      if (!e.alive || e.hitFlash > 0) continue;
      if (Math.hypot(this.px - e.x, this.pz - e.z) < 2.9 && Math.abs(this.py - e.y) < 2.0) {
        e.hp -= 1;
        e.hitFlash = 0.55;
        if (e.hp <= 0) {
          e.alive = false;
          e.group.visible = false;
          this.enemiesDefeated += 1;
          this.awardXp(e.isBoss ? 220 : 45);
          this.bumpCombo(e.isBoss ? 500 : 100);
          if (e.isBoss) this.sound.playBossDefeat();
          this.spawnBurst(e.x, e.y + 0.8, e.z, 0xfb7185, 16);
        } else {
          this.sound.playBossHit();
          this.spawnBurst(e.x, e.y + 1.0, e.z, 0xfbbf24, 10);
        }
      }
    }
  }

  private handleStageComplete(): void {
    const rank = this.computeRank();
    const clearXp = rank === 'S' ? 240 : rank === 'A' ? 180 : rank === 'B' ? 140 : 100;
    this.awardXp(clearXp);
    const speedBonus = this.speedMode === 'turbo' ? 250 : this.speedMode === 'fast' ? 120 : 0;
    this.score += 300 + this.lives * 100 + speedBonus;

    const summary: StageSummary = {
      stageId: this.stageConfig.id,
      stageName: this.stageConfig.name,
      scoreEarned: this.score - this.stageStartScore,
      coinsCollected: this.coins,
      starsCollected: this.starsCollected,
      totalStars: this.starEntities.length,
      enemiesDefeated: this.enemiesDefeated,
      timeSeconds: Math.round(this.elapsedSeconds),
      rank,
      xpGained: this.stageXpGained,
      speedMode: this.speedMode,
    };
    this.lastSummary = summary;
    this.saveStageProgress(Math.max(1, this.starsCollected), summary.scoreEarned, rank);

    // Check stage clear achievements
    this.unlockAchievement('first_clear');
    if (rank === 'S') this.unlockAchievement('s_rank');
    if (this.starsCollected >= this.starEntities.length && this.starEntities.length > 0) {
      this.unlockAchievement('star_hunter');
    }
    if (this.speedMode === 'turbo') this.unlockAchievement('turbo_runner');

    const wasDemoMode = this.isDemoMode;
    const hasMoreStages = this.stageIdx + 1 < STAGES.length;

    if (wasDemoMode && hasMoreStages) {
      const nextIdx = this.stageIdx + 1;
      this.chronoTimer = 0;
      this.chronoCooldown = 0;
      this.loadStage(nextIdx);
      this.isDemoMode = true;
      this.showBanner(`Demo Tour: Stage ${this.stageConfig.id} · ${this.stageConfig.name}`);
      this.emitHud();
      return;
    }

    const shouldFinishDemoRecording = this.demoAutoRecording && this.isRecording;
    this.isDemoMode = false;
    this.demoAutoRecording = false;
    if (!hasMoreStages) {
      this.gameState = 'VICTORY';
      this.sound.stopMusic();
      this.sound.playVictory();
      this.sound.speakEnglish('Victory! You conquered all sixteen sky worlds!', true);
      this.saveHighScore(true, rank);
    } else {
      this.gameState = 'LEVEL_COMPLETE';
      this.sound.playLevelComplete();
      this.sound.speakEnglish(`Stage clear! Rank ${rank}!`, true);
    }
    this.emitHud();
    if (shouldFinishDemoRecording) {
      window.setTimeout(() => {
        if (this.isRecording) this.stopRecording();
      }, 450);
    }
  }

  private hasPlatformUnder(x: number, z: number): boolean {
    for (const p of this.platforms) {
      if (p.def.kind === 'phase4d' && p.def.phaseGroup !== this.dimension) continue;
      if (p.def.kind === 'crumble' && p.crumbleState === 'fallen') continue;
      if (p.def.kind === 'pulse' && !p.pulseActive) continue;
      if (p.y > this.py + 0.25) continue;
      if (
        x >= p.x - p.def.w / 2 + 0.15 &&
        x <= p.x + p.def.w / 2 - 0.15 &&
        z >= p.z - p.def.d / 2 + 0.15 &&
        z <= p.z + p.def.d / 2 - 0.15
      ) {
        return true;
      }
    }
    return false;
  }

  private runDemoAutopilot(dt: number): { moveX: number; moveZ: number; sprint: boolean } {
    const waypoints = this.demoWaypoints;
    if (waypoints.length === 0) {
      return { moveX: 0, moveZ: 0, sprint: false };
    }

    const wp = waypoints[Math.min(this.demoWaypointIdx, waypoints.length - 1)];
    if (wp.phase && this.dimension !== wp.phase) {
      this.toggleDimension();
    }
    if (wp.useChrono && !this.demoChronoUsed && this.chronoCooldown <= 0) {
      this.demoChronoUsed = true;
      this.triggerChronoSlow();
    }

    // Track moving raft live position if waypoint targets one
    let targetX = wp.x;
    let targetZ = wp.z;
    if (wp.movingPlatformId) {
      const mp = this.platforms.find((p) => p.def.id === wp.movingPlatformId);
      if (mp) {
        targetX = mp.x;
        targetZ = mp.z;
      }
    }

    // If next target is significantly higher, steer through a nearby spring or updraft first
    if (this.onGround && wp.y > this.py + 1.8) {
      const nearSpring = this.springs.find(
        (sp) => Math.hypot(sp.x - this.px, sp.z - this.pz) < 6.5 && Math.abs(sp.y - this.py) < 1.0
      );
      const nearUpdraft = this.updrafts.find(
        (up) => Math.hypot(up.x - this.px, up.z - this.pz) < 7.0 && Math.abs(up.y - this.py) < 1.2
      );
      if (nearSpring) {
        targetX = nearSpring.x;
        targetZ = nearSpring.z;
      } else if (nearUpdraft) {
        targetX = nearUpdraft.x;
        targetZ = nearUpdraft.z;
      }
    }

    const dx = targetX - this.px;
    const dz = targetZ - this.pz;
    const dist = Math.hypot(dx, dz);
    if (dist < 1.6 && this.demoWaypointIdx < waypoints.length - 1) {
      this.demoWaypointIdx += 1;
    }

    // Wait at platform edge if moving raft is swinging far away or pulse bridge is vanished
    const dirNormX = dist > 0.01 ? dx / dist : 0;
    const dirNormZ = dist > 0.01 ? dz / dist : 0;
    const edgeAhead = !this.hasPlatformUnder(this.px + dirNormX * 1.4, this.pz + dirNormZ * 1.4);

    const pulseTarget = wp.pulsePlatformId
      ? this.platforms.find((p) => p.def.id === wp.pulsePlatformId)
      : undefined;
    const pulsePeriod = pulseTarget?.def.pulsePeriod ?? 3.0;
    const pulseCycle = pulseTarget
      ? (this.elapsedSeconds + (pulseTarget.def.cycleOffset ?? 0)) % pulsePeriod
      : 0;
    const pulseUnsafe = Boolean(
      pulseTarget &&
        this.onGround &&
        edgeAhead &&
        (!pulseTarget.pulseActive || pulseCycle > pulsePeriod * 0.52)
    );

    const movingTooFar =
      wp.movingPlatformId &&
      this.onGround &&
      Math.hypot(targetX - this.px, targetZ - this.pz) > 5.8 &&
      edgeAhead;

    const standingOnCrumble = this.standingPlatform?.def.kind === 'crumble';
    const shouldPause = Boolean(!standingOnCrumble && (movingTooFar || pulseUnsafe));
    const dirX = shouldPause || dist <= 0.05 ? 0 : dx / dist;
    const dirZ = shouldPause || dist <= 0.05 ? 0 : dz / dist;

    // Hop over floor spikes, sweeping beams, pendulums, or incoming boss orbs
    const spikeNear = this.spikeHazards.some((sk) => Math.hypot(sk.x - this.px, sk.z - this.pz) < 2.2);
    const beamNear = this.beamHazards.some((bm) => Math.hypot(bm.x - this.px, bm.z - this.pz) < bm.length + 1.0);
    const pendNear = this.pendulums.some((pd) => Math.hypot(pd.x - this.px, pd.z - this.pz) < 2.6);
    const orbNear = this.bossOrbs.some((o) => Math.hypot(o.x - this.px, o.z - this.pz) < 3.4);

    const gapNear = !this.hasPlatformUnder(this.px + dirX * 0.75, this.pz + dirZ * 0.75);
    const gapFar = !this.hasPlatformUnder(this.px + dirX * 1.45, this.pz + dirZ * 1.45);
    if (this.onGround && (gapNear || gapFar || spikeNear || beamNear || pendNear || orbNear) && !shouldPause) {
      this.virtualInput.jumpPressed = true;
      this.virtualInput.jumpHeld = true;
    } else if (!this.onGround && this.vy < 0.2) {
      if (this.jumpsLeft > 0 && !this.hasPlatformUnder(this.px, this.pz) && this.py < wp.y + 0.8) {
        this.virtualInput.jumpPressed = true;
      }
      this.virtualInput.jumpHeld = true;
    } else if (this.onGround) {
      this.virtualInput.jumpHeld = false;
    }

    // Attack enemies/bosses or crates ahead
    if (this.attackCooldown <= 0) {
      const bossAlive = this.enemies.find((e) => e.isBoss && e.alive);
      if (bossAlive && Math.hypot(bossAlive.x - this.px, bossAlive.z - this.pz) < 7.5) {
        this.virtualInput.attackPressed = true;
      } else {
        const enemyAhead = this.enemies.some(
          (e) =>
            e.alive &&
            Math.hypot(e.x - this.px, e.z - this.pz) < 6.5 &&
            (e.x - this.px) * dirX + (e.z - this.pz) * dirZ > 0.3
        );
        const crateAhead = this.crates.some(
          (c) =>
            !c.broken &&
            Math.hypot(c.x - this.px, c.z - this.pz) < 4.5 &&
            (c.x - this.px) * dirX + (c.z - this.pz) * dirZ > 0.3
        );
        if (enemyAhead || crateAhead) {
          this.virtualInput.attackPressed = true;
        }
      }
    }

    void dt;
    return {
      moveX: dirX,
      moveZ: dirZ,
      sprint: this.boostEnergy > 35 && dist > 5.5 && !shouldPause,
    };
  }

  private updateGameplay(dt: number): void {
    this.elapsedSeconds += dt;
    if (this.chronoTimer > 0) this.chronoTimer = Math.max(0, this.chronoTimer - dt);
    if (this.chronoCooldown > 0) this.chronoCooldown = Math.max(0, this.chronoCooldown - dt);
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    if (this.attackTimer > 0) this.attackTimer = Math.max(0, this.attackTimer - dt);
    if (this.attackCooldown > 0) this.attackCooldown = Math.max(0, this.attackCooldown - dt);
    if (this.magnetTimer > 0) this.magnetTimer = Math.max(0, this.magnetTimer - dt);
    if (this.speedTimer > 0) this.speedTimer = Math.max(0, this.speedTimer - dt);
    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    if (this.bannerTimer > 0) {
      this.bannerTimer = Math.max(0, this.bannerTimer - dt);
      if (this.bannerTimer === 0) this.bannerText = null;
    }
    if (this.comboTimer > 0) {
      this.comboTimer = Math.max(0, this.comboTimer - dt);
      if (this.comboTimer === 0) this.comboMultiplier = 1;
    }

    const worldDt = this.chronoTimer > 0 ? dt * 0.25 : dt;

    this.textures.biomes[this.stageConfig.theme].flow.offset.y -= worldDt * 1.4;
    for (const cloud of this.skyClouds.children) {
      cloud.position.x += worldDt * 0.45;
      if (cloud.position.x > 65) cloud.position.x = -65;
    }

    if (this.virtualInput.phasePressed) {
      this.virtualInput.phasePressed = false;
      this.toggleDimension();
    }
    if (this.virtualInput.chronoPressed) {
      this.virtualInput.chronoPressed = false;
      this.triggerChronoSlow();
    }

    const camTurn =
      (this.keys.has('KeyQ') || this.virtualInput.camLeft ? 1 : 0) -
      (this.keys.has('KeyE') || this.virtualInput.camRight ? 1 : 0);
    this.camYaw += camTurn * 2.0 * dt;

    for (const p of this.platforms) {
      if (p.def.kind === 'moving') {
        const prevX = p.x;
        const prevY = p.y;
        const prevZ = p.z;
        p.phase += worldDt * (p.def.moveSpeed ?? 1.4);
        const offset = Math.sin(p.phase) * (p.def.moveRange ?? 3);
        if (p.def.moveAxis === 'x') p.x = p.def.x + offset;
        else if (p.def.moveAxis === 'y') p.y = p.def.y + offset;
        else p.z = p.def.z + offset;
        p.dx = p.x - prevX;
        p.dy = p.y - prevY;
        p.dz = p.z - prevZ;
        p.group.position.set(p.x, p.y, p.z);
      } else if (p.def.kind === 'conveyor' && p.beltTexture) {
        p.beltTexture.offset.y -= worldDt * 2.2;
      } else if (p.def.kind === 'pulse' && p.pulseMaterial) {
        const period = p.def.pulsePeriod ?? 3.0;
        const activeWindow = period * 0.63;
        const cycle = (this.elapsedSeconds + (p.def.cycleOffset ?? 0)) % period;
        const active = cycle < activeWindow;
        p.pulseActive = active;
        if (active) {
          const warning = cycle > activeWindow - 0.48 && Math.floor(cycle * 16) % 2 === 0;
          p.pulseMaterial.opacity = warning ? 0.34 : 0.94;
          p.pulseMaterial.emissiveIntensity = warning ? 0.14 : 0.62;
        } else {
          p.pulseMaterial.opacity = 0.1;
          p.pulseMaterial.emissiveIntensity = 0.04;
        }
      } else if (p.def.kind === 'crumble') {
        if (p.crumbleState === 'shaking') {
          p.crumbleTimer = Math.max(0, (p.crumbleTimer ?? 0) - worldDt);
          p.group.position.x = p.x + Math.sin(this.elapsedSeconds * 68) * 0.09;
          if (p.crumbleTimer <= 0) {
            p.crumbleState = 'fallen';
            p.crumbleTimer = 2.4;
            p.group.visible = false;
            this.spawnBurst(p.x, p.y - 0.1, p.z, 0x7dd3fc, 10);
          }
        } else if (p.crumbleState === 'fallen') {
          p.crumbleTimer = Math.max(0, (p.crumbleTimer ?? 0) - dt);
          if (p.crumbleTimer <= 0) {
            p.crumbleState = 'idle';
            p.group.position.set(p.x, p.y, p.z);
            p.group.visible = true;
          }
        }
      }
    }

    if (this.onGround && this.standingPlatform) {
      this.px += this.standingPlatform.dx;
      this.py += this.standingPlatform.dy;
      this.pz += this.standingPlatform.dz;
      if (this.standingPlatform.def.kind === 'conveyor') {
        this.px += (this.standingPlatform.def.conveyorX ?? 0) * worldDt;
        this.pz += (this.standingPlatform.def.conveyorZ ?? 0) * worldDt;
      }
    }

    // Stage Crosswind / Headwind Force + visual wind particles
    const windBase = this.stageConfig.mechanics.windX;
    const windZBase = this.stageConfig.mechanics.windZ ?? 0;
    if (Math.abs(windBase) > 0.1 || Math.abs(windZBase) > 0.1) {
      const gustX = windBase * (0.55 + 0.45 * Math.sin(this.elapsedSeconds * 1.1));
      const gustZ = windZBase * (0.65 + 0.35 * Math.cos(this.elapsedSeconds * 1.0));
      const windGroundFactor = this.onGround ? 0.25 : 0.65;
      this.px += gustX * dt * windGroundFactor;
      this.pz += gustZ * dt * windGroundFactor;
      this.windParticleTimer -= dt;
      if (this.windParticleTimer <= 0) {
        this.windParticleTimer = 0.22;
        this.spawnBurst(this.px - Math.sign(gustX) * 3.5, this.py + 1.8, this.pz - 2, 0xfef3c7, 2);
      }
    }

    let wantsSprint =
      this.keys.has('ShiftLeft') ||
      this.keys.has('ShiftRight') ||
      this.virtualInput.sprintHeld;

    if (this.isDemoMode) {
      const demo = this.runDemoAutopilot(dt);
      _moveVec.set(demo.moveX, 0, demo.moveZ);
      wantsSprint = wantsSprint || demo.sprint;
    } else {
      const forwardIn =
        (this.keys.has('KeyW') || this.keys.has('ArrowUp') || this.virtualInput.forward ? 1 : 0) -
        (this.keys.has('KeyS') || this.keys.has('ArrowDown') || this.virtualInput.backward ? 1 : 0);
      const rightIn =
        (this.keys.has('KeyD') || this.keys.has('ArrowRight') || this.virtualInput.right ? 1 : 0) -
        (this.keys.has('KeyA') || this.keys.has('ArrowLeft') || this.virtualInput.left ? 1 : 0);

      _forwardVec.set(-Math.sin(this.camYaw), 0, -Math.cos(this.camYaw));
      _rightVec.set(Math.cos(this.camYaw), 0, -Math.sin(this.camYaw));
      _moveVec.set(0, 0, 0).addScaledVector(_forwardVec, forwardIn).addScaledVector(_rightVec, rightIn);
    }

    const moveLen = _moveVec.length();
    this.isSprinting = wantsSprint && moveLen > 0.01 && this.boostEnergy > 4 && !this.isSlamming;
    if (this.isSprinting) {
      this.boostEnergy = Math.max(0, this.boostEnergy - dt * 36);
      this.sprintParticleTimer -= dt;
      if (this.sprintParticleTimer <= 0) {
        this.sprintParticleTimer = 0.09;
        this.spawnBurst(this.px, this.py + 0.35, this.pz, 0x38bdf8, 2);
      }
    } else {
      this.boostEnergy = Math.min(100, this.boostEnergy + dt * 24);
    }

    const levelBonus = Math.min(2.2, (this.progression.level - 1) * 0.25);
    const baseSpeed = (this.speedTimer > 0 ? 12.8 : 9.5) + levelBonus;
    const sprintMult = this.isSprinting ? 1.42 : 1.0;
    const speed = baseSpeed * SPEED_MULTIPLIERS[this.speedMode] * sprintMult;
    const tractionDamp = this.onGround ? 14 * this.stageConfig.mechanics.traction : 11;
    if (moveLen > 0.01 && !this.isSlamming) {
      _moveVec.divideScalar(moveLen);
      this.vx = THREE.MathUtils.damp(this.vx, _moveVec.x * speed, tractionDamp, dt);
      this.vz = THREE.MathUtils.damp(this.vz, _moveVec.z * speed, tractionDamp, dt);
      const targetYaw = Math.atan2(-_moveVec.x, -_moveVec.z);
      let diff = targetYaw - this.heroYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.heroYaw += diff * Math.min(1, dt * 14);
    } else {
      this.vx = THREE.MathUtils.damp(this.vx, 0, tractionDamp, dt);
      this.vz = THREE.MathUtils.damp(this.vz, 0, tractionDamp, dt);
    }

    if (this.virtualInput.attackPressed) {
      this.virtualInput.attackPressed = false;
      if (this.attackCooldown <= 0) {
        this.attackTimer = 0.26;
        this.attackCooldown = 0.42;
        this.sound.playDash();
        const dirX = -Math.sin(this.heroYaw);
        const dirZ = -Math.cos(this.heroYaw);
        this.vx += dirX * 7.8;
        this.vz += dirZ * 7.8;
        this.spawnBurst(this.px, this.py + 0.9, this.pz, 0x93c5fd, 7);

        // Launch glowing Sword Energy Wave projectile
        const waveMesh = new THREE.Mesh(this.waveGeo, this.waveMat);
        waveMesh.position.set(this.px + dirX * 0.8, this.py + 1.05, this.pz + dirZ * 0.8);
        waveMesh.rotation.x = Math.PI / 2;
        waveMesh.rotation.z = -this.heroYaw;
        this.stageRoot.add(waveMesh);
        this.projectiles.push({
          mesh: waveMesh,
          x: waveMesh.position.x,
          y: waveMesh.position.y,
          z: waveMesh.position.z,
          vx: dirX * 22,
          vz: dirZ * 22,
          life: 0.55,
        });
      }
    }

    // Ground Pound (Slam) when airborne
    if (this.virtualInput.slamPressed) {
      this.virtualInput.slamPressed = false;
      if (!this.onGround && !this.isSlamming) {
        this.isSlamming = true;
        this.isGliding = false;
        this.vx = 0;
        this.vz = 0;
        this.vy = -25;
        this.sound.playDash();
      }
    }

    if (this.onGround) {
      this.coyoteTimer = 0.12;
      this.jumpsLeft = 2;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    const jumpBoost = (this.speedTimer > 0 ? 1.12 : 1.0) * (this.stageConfig.mechanics.jumpScale ?? 1.0);
    if (this.virtualInput.jumpPressed) {
      this.virtualInput.jumpPressed = false;
      this.isSlamming = false;
      if (this.coyoteTimer > 0) {
        this.vy = 12.8 * jumpBoost;
        this.onGround = false;
        this.coyoteTimer = 0;
        this.jumpsLeft = 1;
        this.standingPlatform = null;
        this.sound.playJump(false);
        this.spawnBurst(this.px, this.py + 0.1, this.pz, 0xf8fafc, 6);
      } else if (this.jumpsLeft > 0) {
        this.vy = 11.4 * jumpBoost;
        this.jumpsLeft = 0;
        this.standingPlatform = null;
        this.sound.playJump(true);
        this.spawnBurst(this.px, this.py + 0.1, this.pz, 0x38bdf8, 8);
      }
    }

    if (!this.virtualInput.jumpHeld && this.vy > 4.5 && !this.isSlamming) {
      this.vy *= 0.88;
    }

    this.vy = Math.max(-28, this.vy - 26 * this.stageConfig.mechanics.gravityScale * dt);

    // Updraft Vents (Frost / Thermal / Cosmic wind columns)
    for (const u of this.updrafts) {
      u.group.rotation.y += dt * 3.5;
      if (
        Math.hypot(this.px - u.x, this.pz - u.z) < 1.35 &&
        this.py >= u.y - 0.3 &&
        this.py <= u.y + u.height
      ) {
        this.vy = Math.max(this.vy, 11.5);
        this.onGround = false;
        this.isSlamming = false;
        this.jumpsLeft = 1;
      }
    }

    // Sky Glide when holding jump while descending in mid-air
    this.isGliding = !this.onGround && !this.isSlamming && this.virtualInput.jumpHeld && this.vy < -1.2;
    if (this.isGliding) {
      this.vy = Math.max(-4.2, this.vy);
      this.glideParticleTimer -= dt;
      if (this.glideParticleTimer <= 0) {
        this.glideParticleTimer = 0.12;
        this.spawnBurst(this.px, this.py + 1.1, this.pz, 0xe0f2fe, 2);
      }
    }

    const prevY = this.py;
    this.px += this.vx * dt;
    this.pz += this.vz * dt;
    this.py += this.vy * dt;

    this.onGround = false;
    this.standingPlatform = null;
    const heroHalf = 0.4;

    for (const p of this.platforms) {
      if (p.def.kind === 'phase4d' && p.def.phaseGroup !== this.dimension) continue;
      if (p.def.kind === 'crumble' && p.crumbleState === 'fallen') continue;
      if (p.def.kind === 'pulse' && !p.pulseActive) continue;
      const minX = p.x - p.def.w / 2 - heroHalf;
      const maxX = p.x + p.def.w / 2 + heroHalf;
      const minZ = p.z - p.def.d / 2 - heroHalf;
      const maxZ = p.z + p.def.d / 2 + heroHalf;

      if (this.px >= minX && this.px <= maxX && this.pz >= minZ && this.pz <= maxZ) {
        const topY = p.y;
        if (this.vy <= 0 && prevY >= topY - 0.4 && this.py <= topY + 0.08) {
          this.py = topY;
          this.vy = 0;
          this.onGround = true;
          this.standingPlatform = p;
          if (p.def.kind === 'crumble' && p.crumbleState === 'idle') {
            p.crumbleState = 'shaking';
            p.crumbleTimer = p.def.crumbleDuration ?? 0.68;
          }
          if (this.isSlamming) {
            this.triggerGroundSlamShockwave();
          }
        }
      }
    }

    // Spike Hazards
    for (const sk of this.spikeHazards) {
      if (Math.hypot(this.px - sk.x, this.pz - sk.z) < 0.85 && Math.abs(this.py - sk.y) < 0.8) {
        this.handleHurt('Pierced by hazard spikes');
      }
    }

    // Sweeping Energy / Flame Beams (slowed by 4D Chrono Slow!)
    for (const bm of this.beamHazards) {
      bm.angle += worldDt * bm.speed;
      bm.group.rotation.y = bm.angle;
      const endX = Math.cos(bm.angle);
      const endZ = -Math.sin(bm.angle);
      const relX = this.px - bm.x;
      const relZ = this.pz - bm.z;
      const proj = Math.max(0, Math.min(bm.length, relX * endX + relZ * endZ));
      const closestX = bm.x + endX * proj;
      const closestZ = bm.z + endZ * proj;
      if (
        Math.hypot(this.px - closestX, this.pz - closestZ) < 0.52 &&
        this.py <= bm.y + 1.05 &&
        this.py + 1.4 >= bm.y + 0.2
      ) {
        this.handleHurt('Struck by a sweeping plasma beam');
      }
    }

    // Swinging Pendulums (slowed by 4D Chrono Slow!)
    for (const pd of this.pendulums) {
      pd.phase += worldDt * pd.speed;
      const angle = Math.sin(pd.phase) * pd.maxAngle;
      const rodLen = Math.max(2.0, pd.pivotHeight - 0.85);
      let orbX = pd.x;
      let orbY = pd.y + pd.pivotHeight - Math.cos(angle) * rodLen;
      let orbZ = pd.z;
      if (pd.axis === 'x') {
        pd.arm.rotation.z = angle;
        orbX += Math.sin(angle) * rodLen;
      } else {
        pd.arm.rotation.x = angle;
        orbZ -= Math.sin(angle) * rodLen;
      }
      if (Math.hypot(this.px - orbX, this.py + 0.9 - orbY, this.pz - orbZ) < 1.02) {
        this.handleHurt('Struck by a swinging pendulum');
      }
    }

    // Pinball / Spirit Bumpers
    for (const bp of this.bumpers) {
      if (bp.cooldown > 0) bp.cooldown = Math.max(0, bp.cooldown - dt);
      bp.group.rotation.y += dt * 2.8;
      const dx = this.px - bp.x;
      const dz = this.pz - bp.z;
      const distXZ = Math.hypot(dx, dz);
      if (bp.cooldown <= 0 && distXZ < 1.3 && Math.abs(this.py + 0.8 - (bp.y + 0.75)) < 1.2) {
        bp.cooldown = 0.4;
        const nx = distXZ > 0.05 ? dx / distXZ : 0;
        const nz = distXZ > 0.05 ? dz / distXZ : 1;
        this.vx = nx * bp.force;
        this.vz = nz * bp.force;
        this.vy = Math.max(this.vy, 10.5);
        this.onGround = false;
        this.jumpsLeft = 1;
        this.score += 50;
        this.sound.playBounce();
        this.spawnBurst(bp.x, bp.y + 0.8, bp.z, 0xfde047, 10);
      }
    }

    // Spring Pads
    for (const sp of this.springs) {
      if (sp.bounceAnim > 0) {
        sp.bounceAnim = Math.max(0, sp.bounceAnim - dt * 5);
        sp.cap.position.y = 0.56 + Math.sin(sp.bounceAnim * Math.PI) * 0.4;
      }
      if (
        Math.hypot(this.px - sp.x, this.pz - sp.z) < 1.15 &&
        this.py >= sp.y - 0.1 &&
        this.py <= sp.y + 0.9 &&
        this.vy <= 2
      ) {
        this.vy = 18.5;
        this.onGround = false;
        this.isSlamming = false;
        this.jumpsLeft = 1;
        sp.bounceAnim = 1;
        this.sound.playBounce();
        this.spawnBurst(sp.x, sp.y + 0.6, sp.z, 0xfef08a, 10);
      }
    }

    // Aerial Sky Boost Rings
    for (const br of this.boostRings) {
      if (br.cooldown > 0) br.cooldown = Math.max(0, br.cooldown - dt);
      br.group.rotation.z += dt * 1.8;
      if (
        br.cooldown <= 0 &&
        Math.hypot(this.px - br.x, this.py + 0.9 - br.y, this.pz - br.z) < 1.65
      ) {
        br.cooldown = 1.4;
        this.vy = 11.2;
        this.vx += -Math.sin(this.heroYaw) * 9.5;
        this.vz += -Math.cos(this.heroYaw) * 9.5;
        this.jumpsLeft = 1;
        this.isSlamming = false;
        this.boostEnergy = 100;
        this.awardXp(30);
        this.bumpCombo(100);
        this.sound.playBounce();
        this.spawnBurst(br.x, br.y, br.z, 0x38bdf8, 16);
      }
    }

    // Question Blocks
    for (const qb of this.questionBlocks) {
      if (qb.bounceTimer > 0) {
        qb.bounceTimer = Math.max(0, qb.bounceTimer - dt * 6);
        qb.group.position.y = qb.y + Math.sin(qb.bounceTimer * Math.PI) * 0.35;
      }
      const dx = Math.abs(this.px - qb.x);
      const dz = Math.abs(this.pz - qb.z);
      if (dx < 0.88 && dz < 0.88) {
        const topY = qb.y + 0.55;
        if (this.vy <= 0 && prevY >= topY - 0.25 && this.py <= topY + 0.08) {
          this.py = topY;
          this.vy = 0;
          this.onGround = true;
          if (this.isSlamming) this.triggerGroundSlamShockwave();
        } else if (this.vy > 0 && this.py + 1.9 >= qb.y - 0.55 && prevY + 1.9 <= qb.y) {
          this.vy = -2.5;
          qb.bounceTimer = 1;
          if (!qb.used) {
            qb.used = true;
            (qb.mesh.material as THREE.MeshStandardMaterial).map = this.textures.usedBlock;
            (qb.mesh.material as THREE.MeshStandardMaterial).needsUpdate = true;
            this.shakeTimer = 0.12;
            if (qb.reward === 'heart') {
              this.lives = Math.min(this.maxLives, this.lives + 1);
              this.sound.playPowerUp();
              this.spawnBurst(qb.x, qb.y + 1.0, qb.z, 0xf43f5e, 12);
            } else {
              this.coins += 5;
              this.awardXp(50);
              this.bumpCombo(100);
              this.sound.playTreasure();
              this.spawnBurst(qb.x, qb.y + 1.0, qb.z, 0xfbbf24, 12);
            }
          }
        }
      }
    }

    // Crates
    for (const c of this.crates) {
      if (c.broken) continue;
      const dx = Math.abs(this.px - c.x);
      const dz = Math.abs(this.pz - c.z);
      const dy = this.py - c.y;

      const hitBySword =
        this.attackTimer > 0 && Math.hypot(this.px - c.x, this.pz - c.z) < 2.2 && Math.abs(dy) < 1.5;
      const hitByStomp =
        this.vy < -2 && dx < 0.9 && dz < 0.9 && this.py <= c.y + 1.25 && prevY >= c.y + 0.8;

      if (hitBySword || hitByStomp) {
        c.broken = true;
        c.group.visible = false;
        this.coins += c.coins;
        this.awardXp(c.coins * 10);
        this.bumpCombo(c.coins * 20);
        this.shakeTimer = 0.14;
        if (hitByStomp) this.vy = 8.5;
        this.sound.playStomp();
        this.spawnBurst(c.x, c.y + 0.6, c.z, 0xd97706, 12);
      } else if (dx < 0.9 && dz < 0.9 && this.vy <= 0 && prevY >= c.y + 0.95 && this.py <= c.y + 1.2) {
        this.py = c.y + 1.15;
        this.vy = 0;
        this.onGround = true;
      }
    }

    // Coins + Magnet Pull
    for (const c of this.coinEntities) {
      if (c.collected) continue;
      c.group.rotation.y += dt * 3.2;

      if (this.magnetTimer > 0) {
        const dist = Math.hypot(this.px - c.x, this.py + 0.9 - c.y, this.pz - c.z);
        if (dist > 0.2 && dist < 10) {
          const pull = 14 * dt;
          c.x += ((this.px - c.x) / dist) * pull;
          c.y += ((this.py + 0.9 - c.y) / dist) * pull;
          c.z += ((this.pz - c.z) / dist) * pull;
          c.group.position.set(c.x, c.y, c.z);
        }
      }

      if (Math.hypot(this.px - c.x, this.pz - c.z) < 1.25 && Math.abs(this.py + 0.9 - c.y) < 1.5) {
        c.collected = true;
        c.group.visible = false;
        this.coins += 1;
        this.awardXp(10);
        this.bumpCombo(25);
        this.sound.playCoin();
        this.spawnBurst(c.x, c.y, c.z, 0xfbbf24, 7);
      }
    }

    // Power-Ups
    for (const pw of this.powerups) {
      if (pw.collected) continue;
      pw.group.rotation.y += dt * 2.5;
      pw.group.position.y = pw.y + Math.sin(this.elapsedSeconds * 3.2 + pw.x) * 0.2;
      if (Math.hypot(this.px - pw.x, this.pz - pw.z) < 1.3 && Math.abs(this.py + 0.9 - pw.y) < 1.6) {
        pw.collected = true;
        pw.group.visible = false;
        this.sound.playPowerUp();
        this.score += 50;
        this.awardXp(25);
        if (pw.kind === 'shield') {
          this.hasShield = true;
          this.spawnBurst(pw.x, pw.y, pw.z, 0x38bdf8, 14);
        } else if (pw.kind === 'magnet') {
          this.magnetTimer = 12;
          this.spawnBurst(pw.x, pw.y, pw.z, 0xfbbf24, 14);
        } else if (pw.kind === 'speed') {
          this.speedTimer = 10;
          this.spawnBurst(pw.x, pw.y, pw.z, 0xf59e0b, 14);
        } else {
          this.lives = Math.min(this.maxLives, this.lives + 1);
          this.spawnBurst(pw.x, pw.y, pw.z, 0xf43f5e, 14);
        }
        this.emitHud();
      }
    }

    // Stars
    for (const s of this.starEntities) {
      if (s.collected) continue;
      s.group.rotation.y += dt * 2.2;
      s.group.position.y = s.y + Math.sin(this.elapsedSeconds * 3 + s.id) * 0.22;
      if (Math.hypot(this.px - s.x, this.pz - s.z) < 1.45 && Math.abs(this.py + 0.9 - s.y) < 1.8) {
        s.collected = true;
        s.group.visible = false;
        this.starsCollected += 1;
        this.awardXp(80);
        this.bumpCombo(250);
        this.sound.playTreasure();
        this.sound.speakEnglish(
          this.starsCollected >= this.starEntities.length ? 'All stars collected!' : 'Star collected!'
        );
        this.spawnBurst(s.x, s.y, s.z, 0xfde047, 16);
      }
    }

    // Enemies
    for (const e of this.enemies) {
      if (!e.alive) continue;
      if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);

      if (e.patrolAxis === 'x') {
        e.x += e.dir * e.speed * worldDt;
        if (e.x <= e.patrolMin) {
          e.x = e.patrolMin;
          e.dir = 1;
        } else if (e.x >= e.patrolMax) {
          e.x = e.patrolMax;
          e.dir = -1;
        }
        e.group.rotation.y = e.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      } else {
        e.z += e.dir * e.speed * worldDt;
        if (e.z <= e.patrolMin) {
          e.z = e.patrolMin;
          e.dir = 1;
        } else if (e.z >= e.patrolMax) {
          e.z = e.patrolMax;
          e.dir = -1;
        }
        e.group.rotation.y = e.dir > 0 ? 0 : Math.PI;
      }
      e.y =
        e.kind === 'sentinel'
          ? e.baseY + Math.abs(Math.sin(this.elapsedSeconds * 4.8 + e.x)) * 1.25
          : e.baseY;
      e.group.position.set(e.x, e.y, e.z);
      e.group.visible = e.hitFlash <= 0 || Math.floor(e.hitFlash * 20) % 2 === 0;

      // Active Boss Ranged Attacks (aimed/spread dark energy orbs when hero enters arena)
      if (e.isBoss && Math.hypot(this.px - e.x, this.pz - e.z) < 22 && Math.abs(this.py - e.y) < 5) {
        e.shootCooldown -= worldDt;
        if (e.shootCooldown <= 0) {
          const phase2 = e.hp <= Math.ceil(e.maxHp / 2);
          e.shootCooldown = phase2 ? 1.65 : 2.5;
          const aimAngle = Math.atan2(this.px - e.x, this.pz - e.z);
          const spreadOffsets =
            e.maxHp >= 7 ? [-0.28, 0, 0.28] : e.maxHp >= 5 ? [-0.18, 0.18] : [0];
          const orbSpeed = phase2 ? 11.2 : 9.2;
          for (const offset of spreadOffsets) {
            const ang = aimAngle + offset;
            const mesh = new THREE.Mesh(this.bossOrbGeo, this.bossOrbMat);
            mesh.position.set(e.x, e.y + 0.75, e.z);
            this.stageRoot.add(mesh);
            this.bossOrbs.push({
              mesh,
              x: e.x,
              y: e.y + 0.75,
              z: e.z,
              vx: Math.sin(ang) * orbSpeed,
              vz: Math.cos(ang) * orbSpeed,
              life: 2.6,
            });
          }
          this.sound.playBossShoot();
          this.spawnBurst(e.x, e.y + 0.9, e.z, 0xe879f9, 8);
        }
      }

      const hitDist = e.isBoss ? 1.5 : 1.05;
      const distXZ = Math.hypot(this.px - e.x, this.pz - e.z);
      const hitHeight = e.isBoss ? 2.1 : 1.25;

      if (distXZ < hitDist && this.py < e.y + hitHeight + 0.3 && this.py + 1.8 > e.y) {
        const isStomp = this.vy < -1.0 && prevY >= e.y + (e.isBoss ? 1.1 : 0.55);
        const isSwordHit = this.attackTimer > 0 && distXZ < hitDist + 0.7;

        if ((isStomp || isSwordHit) && e.hitFlash <= 0) {
          e.hp -= 1;
          e.hitFlash = 0.55;
          this.shakeTimer = 0.16;
          if (isStomp) {
            this.vy = 10.5;
            this.jumpsLeft = 1;
            this.isSlamming = false;
          }
          if (e.hp <= 0) {
            e.alive = false;
            e.group.visible = false;
            this.enemiesDefeated += 1;
            this.awardXp(e.isBoss ? 220 : 45);
            this.bumpCombo(e.isBoss ? 500 : 100);
            if (e.isBoss) {
              this.sound.playBossDefeat();
              this.sound.speakEnglish('Boss defeated! Well done!', true);
              this.unlockAchievement('boss_slayer');
            } else {
              this.sound.playStomp();
            }
            this.spawnBurst(e.x, e.y + 0.8, e.z, 0xfb7185, e.isBoss ? 24 : 12);
          } else {
            this.sound.playBossHit();
            this.spawnBurst(e.x, e.y + 1.0, e.z, 0xfbbf24, 10);
          }
        } else if (e.hitFlash <= 0) {
          const bossLabel =
            this.stageConfig.id === STAGES.length
              ? 'Defeated by the Sky Sovereign'
              : this.stageConfig.id === 10
                ? 'Defeated by the Prism Warden'
                : 'Defeated by the Citadel Warden';
          this.handleHurt(e.isBoss ? bossLabel : `Hit by a ${e.kind}`);
        }
      }
    }

    // Boss Dark Energy Orbs
    for (let i = this.bossOrbs.length - 1; i >= 0; i--) {
      const orb = this.bossOrbs[i];
      orb.life -= worldDt;
      orb.x += orb.vx * worldDt;
      orb.z += orb.vz * worldDt;
      orb.mesh.position.set(orb.x, orb.y, orb.z);
      orb.mesh.scale.setScalar(0.9 + Math.sin(this.elapsedSeconds * 16 + i) * 0.15);

      const hitHero =
        Math.hypot(this.px - orb.x, this.pz - orb.z) < 0.85 &&
        this.py <= orb.y + 0.55 &&
        this.py + 1.5 >= orb.y - 0.35;
      if (hitHero) {
        this.handleHurt('Struck by dark boss energy');
        this.stageRoot.remove(orb.mesh);
        this.bossOrbs.splice(i, 1);
      } else if (orb.life <= 0) {
        this.stageRoot.remove(orb.mesh);
        this.bossOrbs.splice(i, 1);
      }
    }

    // Checkpoint
    if (!this.checkpointReached && this.checkpointObj) {
      const cp = this.stageConfig.checkpoint;
      if (Math.hypot(this.px - cp.x, this.pz - cp.z) < 1.7 && Math.abs(this.py - cp.y) < 2.2) {
        this.checkpointReached = true;
        this.spawnPos = { x: cp.x, y: cp.y + 0.4, z: cp.z };
        const mat = this.checkpointObj.banner.material as THREE.MeshStandardMaterial;
        mat.color.setHex(0xf59e0b);
        mat.emissive.setHex(0xb45309);
        mat.emissiveIntensity = 0.4;
        this.sound.playCheckpoint();
        this.sound.speakEnglish('Checkpoint reached!');
        this.spawnBurst(cp.x, cp.y + 2.0, cp.z, 0xfbbf24, 14);
        this.showBanner('Checkpoint Activated!');
      }
    }

    // Castle Goal
    const bossAlive = this.enemies.some((e) => e.isBoss && e.alive);
    const castle = this.stageConfig.castle;
    if (
      Math.hypot(this.px - castle.x, this.pz - (castle.z + 2.2)) < 2.6 &&
      Math.abs(this.py - castle.y) < 3.0 &&
      !bossAlive
    ) {
      this.handleStageComplete();
      return;
    }

    if (this.py < -12) {
      this.lives -= 1;
      this.comboMultiplier = 1;
      this.comboTimer = 0;
      this.sound.playHurt();
      if (this.lives <= 0) {
        this.deathReason = 'Fell into the sky abyss';
        this.gameState = 'GAME_OVER';
        this.sound.playGameOver();
        this.saveHighScore(false, this.computeRank());
        this.emitHud();
        return;
      }
      this.respawnHero(false);
    }

    // Sword Energy Wave Projectiles + Coin 1UP Milestone
    if (this.coins >= this.nextCoinHeartGoal) {
      this.nextCoinHeartGoal += 50;
      if (this.lives < this.maxLives) {
        this.lives += 1;
        this.showBanner('50 Coins! +1 Heart Restored');
      } else {
        this.score += 250;
        this.showBanner('50 Coins! +250 Bonus Score');
      }
      this.awardXp(50);
      this.sound.playPowerUp();
    }

    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.life -= dt;
      pr.x += pr.vx * dt;
      pr.z += pr.vz * dt;
      pr.mesh.position.set(pr.x, pr.y, pr.z);

      let hitSomething = false;
      for (const c of this.crates) {
        if (c.broken) continue;
        if (Math.hypot(pr.x - c.x, pr.z - c.z) < 1.35 && Math.abs(pr.y - (c.y + 0.6)) < 1.3) {
          c.broken = true;
          c.group.visible = false;
          this.coins += c.coins;
          this.awardXp(c.coins * 10);
          this.bumpCombo(c.coins * 20);
          this.sound.playStomp();
          this.spawnBurst(c.x, c.y + 0.6, c.z, 0xd97706, 12);
          hitSomething = true;
          break;
        }
      }

      if (!hitSomething) {
        for (const e of this.enemies) {
          if (!e.alive || e.hitFlash > 0) continue;
          const r = e.isBoss ? 1.65 : 1.15;
          if (Math.hypot(pr.x - e.x, pr.z - e.z) < r && Math.abs(pr.y - (e.y + 0.8)) < 1.8) {
            e.hp -= 1;
            e.hitFlash = 0.5;
            this.shakeTimer = 0.14;
            if (e.hp <= 0) {
              e.alive = false;
              e.group.visible = false;
              this.enemiesDefeated += 1;
              this.awardXp(e.isBoss ? 220 : 45);
              this.bumpCombo(e.isBoss ? 500 : 100);
              if (e.isBoss) {
                this.sound.playBossDefeat();
                this.unlockAchievement('boss_slayer');
              } else {
                this.sound.playStomp();
              }
              this.spawnBurst(e.x, e.y + 0.8, e.z, 0xfb7185, e.isBoss ? 24 : 12);
            } else {
              this.sound.playBossHit();
              this.spawnBurst(e.x, e.y + 1.0, e.z, 0xfbbf24, 10);
            }
            hitSomething = true;
            break;
          }
        }
      }

      if (hitSomething || pr.life <= 0) {
        this.stageRoot.remove(pr.mesh);
        this.projectiles.splice(i, 1);
      }
    }

    // Hero Animation & Visual Buffs
    const horizSpeed = Math.hypot(this.vx, this.vz);
    this.animTime += dt * (horizSpeed > 0.5 ? 11 : 2.5);
    const swing = this.onGround && horizSpeed > 0.5 ? Math.sin(this.animTime) * 0.65 : 0;

    this.hero.leftLeg.rotation.x = swing;
    this.hero.rightLeg.rotation.x = -swing;
    if (this.isGliding) {
      this.hero.leftArm.rotation.x = 0;
      this.hero.leftArm.rotation.z = -1.25;
      this.hero.rightArm.rotation.x = 0;
      this.hero.rightArm.rotation.z = 1.25;
    } else {
      this.hero.leftArm.rotation.z = 0;
      this.hero.rightArm.rotation.z = 0;
      this.hero.leftArm.rotation.x = -swing * 0.8;
      if (this.attackTimer > 0) {
        this.hero.rightArm.rotation.x = -1.6 + Math.sin((this.attackTimer / 0.26) * Math.PI) * 1.4;
      } else {
        this.hero.rightArm.rotation.x = swing * 0.8;
      }
    }

    this.hero.group.position.set(this.px, this.py, this.pz);
    this.hero.group.rotation.y = this.heroYaw;
    this.hero.group.visible = this.invulnTimer <= 0 || Math.floor(this.invulnTimer * 16) % 2 === 0;
    this.hero.shadowBlob.visible = this.onGround;
    this.hero.shieldBubble.visible = this.hasShield;
    this.hero.magnetRing.visible = this.magnetTimer > 0;
    if (this.magnetTimer > 0) {
      this.hero.magnetRing.rotation.z += dt * 4;
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        this.stageRoot.remove(pt.mesh);
        this.particles.splice(i, 1);
      } else {
        pt.vy -= 14 * dt;
        pt.mesh.position.x += pt.vx * dt;
        pt.mesh.position.y += pt.vy * dt;
        pt.mesh.position.z += pt.vz * dt;
        pt.mesh.scale.setScalar(pt.life / pt.maxLife);
      }
    }

    const shakeOffset =
      this.shakeTimer > 0 ? Math.sin(this.elapsedSeconds * 55) * (this.shakeTimer * 1.2) : 0;
    _camDesiredPos.set(
      this.px + Math.sin(this.camYaw) * 10.5 + shakeOffset,
      this.py + 5.2 + shakeOffset * 0.5,
      this.pz + Math.cos(this.camYaw) * 10.5
    );
    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, _camDesiredPos.x, 7, dt);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, _camDesiredPos.y, 7, dt);
    this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, _camDesiredPos.z, 7, dt);
    _camTarget.set(this.px, this.py + 1.5, this.pz - 3.2);
    this.camera.lookAt(_camTarget);
  }

  private tick = (): void => {
    const now = performance.now();
    const dt = Math.min(0.033, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;

    if (this.isRecording) {
      this.recordingSeconds += dt;
    }

    if (this.gameState === 'TITLE_MENU') {
      const t = now * 0.00025;
      this.camera.position.set(Math.sin(t) * 16, 8.5, 10 - Math.cos(t) * 4);
      this.camera.lookAt(0, 1.5, -24);
      for (const cloud of this.skyClouds.children) {
        cloud.position.x += dt * 0.4;
        if (cloud.position.x > 65) cloud.position.x = -65;
      }
      this.textures.waterfall.offset.y -= dt * 1.1;
    } else if (this.gameState === 'PLAYING') {
      this.updateGameplay(dt);
      this.hudThrottle += dt;
      if (this.hudThrottle >= 0.12) {
        this.hudThrottle = 0;
        this.emitHud();
      }
    } else if (this.isRecording) {
      this.hudThrottle += dt;
      if (this.hudThrottle >= 0.2) {
        this.hudThrottle = 0;
        this.emitHud();
      }
    }

    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private startLoop(): void {
    this.stopLoop();
    if (this.isSoftwareGl) {
      this.frameId = window.setTimeout(this.tick, 16);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  }

  private stopLoop(): void {
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
  }

  private emitHud(): void {
    const boss = this.enemies.find((e) => e.isBoss && e.alive);
    const hasPhasePlatforms = this.platforms.some((p) => p.def.kind === 'phase4d');

    this.onHudChange({
      gameState: this.gameState,
      stageId: this.stageConfig.id,
      stageName: this.stageConfig.name,
      stageTheme: this.stageConfig.theme,
      stageProperty: this.stageConfig.mechanics.propertyLabel,
      totalStages: STAGES.length,
      lives: this.lives,
      maxLives: this.maxLives,
      score: this.score,
      coins: this.coins,
      starsCollected: this.starsCollected,
      totalStars: this.starEntities.length,
      dimension: this.dimension,
      hasPhasePlatforms,
      checkpointReached: this.checkpointReached,
      hasShield: this.hasShield,
      magnetSeconds: Math.ceil(this.magnetTimer),
      speedSeconds: Math.ceil(this.speedTimer),
      speedMode: this.speedMode,
      heroSkin: this.heroSkin,
      currentSpeed: Number(Math.hypot(this.vx, this.vz).toFixed(1)),
      liveRank: this.computeRank(),
      playerLevel: this.progression.level,
      heroRankTitle: this.progression.heroRankTitle,
      xpProgress: this.progression.xpIntoLevel / this.progression.xpForNextLevel,
      boostEnergy: Math.round(this.boostEnergy),
      isSprinting: this.isSprinting,
      isGliding: this.isGliding,
      chronoSeconds: Math.ceil(this.chronoTimer),
      chronoCooldownSeconds: Math.ceil(this.chronoCooldown),
      isDemoMode: this.isDemoMode,
      isRecording: this.isRecording,
      recordingSeconds: Math.floor(this.recordingSeconds),
      castleDistance: Math.max(
        0,
        Math.round(
          Math.hypot(this.px - this.stageConfig.castle.x, this.pz - (this.stageConfig.castle.z + 2.2))
        )
      ),
      bannerText: this.bannerText,
      comboMultiplier: this.comboMultiplier,
      bossHp: boss ? boss.hp : null,
      bossMaxHp: boss ? boss.maxHp : null,
      muted: this.sound.isMuted(),
      musicTrack: this.musicTrack,
      musicTrackTitle: this.sound.getActiveSongTitle(),
      customMusicName: this.sound.getCustomMusicName(),
      englishVoice: this.englishVoice,
      elapsedSeconds: Math.floor(this.elapsedSeconds),
      deathReason: this.deathReason,
      lastSummary: this.lastSummary,
      minimap: {
        playerX: this.px,
        playerZ: this.pz,
        playerYaw: this.heroYaw,
        castleX: this.stageConfig.castle.x,
        castleZ: this.stageConfig.castle.z,
        islands: this.platforms.map((p) => ({
          x: p.x,
          z: p.z,
          w: p.def.w,
          d: p.def.d,
          kind: p.def.kind,
          phaseGroup: p.def.phaseGroup,
        })),
        stars: this.starEntities.map((s) => ({ x: s.x, z: s.z, collected: s.collected })),
        enemies: this.enemies.map((e) => ({
          x: e.x,
          z: e.z,
          alive: e.alive,
          isBoss: e.isBoss,
        })),
      },
    });
  }

  public dispose(): void {
    this.stopLoop();
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      this.mediaRecorder.onstop = null;
      this.mediaRecorder.stop();
    }
    this.recordingStream?.getTracks().forEach((t) => t.stop());
    this.recordingStream = null;
    this.clearStage();
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleWindowBlur);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('orientationchange', this.handleResize);
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.removeEventListener('webglcontextrestored', this.handleContextRestored);
    this.renderer.domElement.removeEventListener('pointerdown', this.handlePointerDown);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    window.removeEventListener('pointercancel', this.handlePointerUp);
    this.sound.dispose();
    this.textures.dispose();
    this.particleGeo.dispose();
    this.bossOrbGeo.dispose();
    this.waveGeo.dispose();
    this.bossOrbMat.dispose();
    this.waveMat.dispose();
    this.particleMats.forEach((m) => m.dispose());
    this.particleMats.clear();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
