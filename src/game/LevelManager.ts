import {
  Checkpoint,
  Coin,
  Enemy,
  FloatingText,
  GoalPortal,
  Obstacle,
  Particle,
  Platform,
  Player,
  PowerUp,
  rectsOverlap,
} from './entities';
import { SoundEngine } from './sound';
import type { InputState, LevelConfig, LevelTheme } from './types';

export interface LevelEvents {
  onScore: (points: number) => void;
  onCoinCollected: (kind: 'coin' | 'treasure') => void;
  onEnemyDefeated: () => void;
  onCheckpointReached: () => void;
  onPlayerHurt: (reason: string) => void;
  onPlayerFell: () => void;
  onGoalReached: () => void;
}

export class Level {
  public readonly config: LevelConfig;
  public readonly platforms: Platform[];
  public readonly enemies: Enemy[];
  public readonly coins: Coin[];
  public readonly powerups: PowerUp[];
  public readonly spikes: Obstacle[];
  public readonly checkpoints: Checkpoint[];
  public readonly goal: GoalPortal;
  public particles: Particle[] = [];
  public floatingTexts: FloatingText[] = [];
  public activeSpawnX: number;
  public activeSpawnY: number;
  public cameraX: number = 0;
  public checkpointReached: boolean = false;
  public comboMultiplier: number = 1;
  public comboTimer: number = 0;
  public readonly maxComboTime: number = 3.2;
  private bgTime: number = 0;
  private lockNoticeCooldown: number = 0;

  constructor(config: LevelConfig) {
    this.config = config;
    this.activeSpawnX = config.spawn.x;
    this.activeSpawnY = config.spawn.y;
    this.platforms = config.platforms.map((p) => new Platform(p));
    this.enemies = config.enemies.map((e) => new Enemy(e));
    this.coins = config.coins.map((c) => new Coin(c));
    this.powerups = config.powerups.map((pw) => new PowerUp(pw));
    this.spikes = config.spikes.map((s) => new Obstacle(s));
    this.checkpoints = config.checkpoints.map((cp) => new Checkpoint(cp));
    this.goal = new GoalPortal(config.goal);
  }

  public getBoss(): Enemy | null {
    return this.enemies.find((e) => e.isBoss && e.alive) ?? null;
  }

  public isPortalLocked(): boolean {
    return this.getBoss() !== null;
  }

  private bumpCombo(): number {
    if (this.comboTimer > 0) {
      this.comboMultiplier = Math.min(5, this.comboMultiplier + 1);
    } else {
      this.comboMultiplier = 1;
    }
    this.comboTimer = this.maxComboTime;
    return this.comboMultiplier;
  }

  public spawnBurst(x: number, y: number, color: string, count = 10): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 70 + Math.random() * 140;
      this.particles.push(
        new Particle(
          x,
          y,
          Math.cos(angle) * speed,
          Math.sin(angle) * speed - 60,
          2.5 + Math.random() * 2.5,
          color,
          0.35 + Math.random() * 0.25
        )
      );
    }
  }

  public update(
    dt: number,
    player: Player,
    input: InputState,
    sound: SoundEngine,
    canvasWidth: number,
    events: LevelEvents
  ): void {
    this.bgTime += dt;
    if (this.lockNoticeCooldown > 0) {
      this.lockNoticeCooldown = Math.max(0, this.lockNoticeCooldown - dt);
    }

    if (this.comboTimer > 0) {
      this.comboTimer = Math.max(0, this.comboTimer - dt);
      if (this.comboTimer === 0) {
        this.comboMultiplier = 1;
      }
    }

    for (const p of this.platforms) p.update(dt);
    for (const c of this.coins) c.update(dt);
    for (const pw of this.powerups) pw.update(dt);
    for (const cp of this.checkpoints) cp.update(dt);
    this.goal.update(dt);

    const prevOnGround = player.onGround;
    player.update(
      dt,
      input,
      this.platforms,
      this.config.worldWidth,
      (isDouble) => {
        sound.playJump(isDouble);
        this.spawnBurst(
          player.x + player.width / 2,
          player.y + player.height,
          isDouble ? '#38bdf8' : '#cbd5e1',
          isDouble ? 7 : 5
        );
      },
      () => {
        sound.playBounce();
        this.spawnBurst(player.x + player.width / 2, player.y + player.height, '#fde68a', 8);
      },
      () => {
        sound.playDash();
        this.spawnBurst(player.x + player.width / 2, player.y + player.height / 2, '#38bdf8', 10);
      }
    );

    if (!prevOnGround && player.onGround) {
      this.spawnBurst(player.x + player.width / 2, player.y + player.height, '#94a3b8', 4);
    }

    // Smooth horizontal camera tracking
    const targetCamX = player.x + player.width / 2 - canvasWidth * 0.38;
    const maxCamX = Math.max(0, this.config.worldWidth - canvasWidth);
    const clampedTarget = Math.max(0, Math.min(maxCamX, targetCamX));
    this.cameraX += (clampedTarget - this.cameraX) * Math.min(1, dt * 8);

    // Magnet pulls nearby coins
    if (player.magnetTimer > 0) {
      const px = player.x + player.width / 2;
      const py = player.y + player.height / 2;
      for (const c of this.coins) {
        if (!c.collected) {
          c.pullToward(px, py, dt);
        }
      }
    }

    // Collectibles with combo multiplier
    for (const c of this.coins) {
      if (c.collected) continue;
      if (rectsOverlap(player, c)) {
        c.collected = true;
        const mult = this.bumpCombo();
        const awarded = c.value * mult;
        const label = mult > 1 ? `+${awarded} (${mult}x)` : `+${awarded}`;

        if (c.kind === 'treasure') {
          sound.playTreasure();
          this.spawnBurst(c.x + c.width / 2, c.y + c.height / 2, '#10b981', 14);
          this.floatingTexts.push(new FloatingText(c.x + 12, c.y, label, '#6ee7b7'));
        } else {
          sound.playCoin();
          this.spawnBurst(c.x + c.width / 2, c.y + c.height / 2, '#fbbf24', 8);
          this.floatingTexts.push(new FloatingText(c.x + 10, c.y, label, '#fde68a'));
        }
        events.onScore(awarded);
        events.onCoinCollected(c.kind);
      }
    }

    // Power-ups
    for (const pw of this.powerups) {
      if (pw.collected) continue;
      if (rectsOverlap(player, pw)) {
        pw.collected = true;
        sound.playPowerUp();
        if (pw.kind === 'health_potion') {
          player.health = Math.min(player.maxHealth, player.health + 35);
          this.spawnBurst(pw.x + 14, pw.y + 14, '#f43f5e', 14);
          this.floatingTexts.push(new FloatingText(pw.x + 14, pw.y, '+35 HP', '#fda4af'));
        } else if (pw.kind === 'shield') {
          player.hasShield = true;
          this.spawnBurst(pw.x + 14, pw.y + 14, '#38bdf8', 14);
          this.floatingTexts.push(new FloatingText(pw.x + 14, pw.y, 'Shield!', '#bae6fd'));
        } else {
          player.magnetTimer = 10;
          this.spawnBurst(pw.x + 14, pw.y + 14, '#fbbf24', 14);
          this.floatingTexts.push(new FloatingText(pw.x + 14, pw.y, 'Magnet 10s!', '#fde68a'));
        }
        events.onScore(25);
      }
    }

    // Checkpoints
    for (const cp of this.checkpoints) {
      if (!cp.activated && rectsOverlap(player, cp)) {
        cp.activated = true;
        this.checkpointReached = true;
        this.activeSpawnX = cp.x - 4;
        this.activeSpawnY = cp.y + cp.height - player.height - 4;
        player.health = Math.min(player.maxHealth, player.health + 20);
        sound.playCheckpoint();
        this.spawnBurst(cp.x + cp.width / 2, cp.y + 10, '#fbbf24', 14);
        this.floatingTexts.push(new FloatingText(cp.x + 15, cp.y - 8, 'Checkpoint!', '#fcd34d'));
        events.onCheckpointReached();
      }
    }

    // Enemies update & collision
    for (const e of this.enemies) {
      if (!e.alive) continue;
      e.update(dt, player.x, player.y);

      if (rectsOverlap(player, e)) {
        const playerBottom = player.y + player.height;
        const stompThreshold = e.y + e.height * 0.55;
        if (player.vy > 0 && playerBottom <= stompThreshold + 14) {
          player.vy = -510;
          player.onGround = false;
          player.restoreDoubleJump();

          const defeated = e.takeStomp();
          if (defeated) {
            const mult = this.bumpCombo();
            const basePts = e.isBoss ? 500 : 100;
            const awarded = basePts * mult;
            if (e.isBoss) {
              sound.playBossDefeat();
              this.spawnBurst(e.x + e.width / 2, e.y + e.height / 2, '#f59e0b', 28);
              this.floatingTexts.push(
                new FloatingText(e.x + e.width / 2, e.y - 10, `Warden Defeated! +${awarded}`, '#fde68a')
              );
            } else {
              sound.playStomp();
              this.spawnBurst(e.x + e.width / 2, e.y + e.height / 2, '#fb7185', 14);
              this.floatingTexts.push(
                new FloatingText(
                  e.x + e.width / 2,
                  e.y,
                  mult > 1 ? `+${awarded} (${mult}x)` : `+${awarded}`,
                  '#fda4af'
                )
              );
            }
            events.onScore(awarded);
            events.onEnemyDefeated();
          } else {
            // Boss damaged but still alive
            sound.playBossHit();
            this.spawnBurst(e.x + e.width / 2, e.y + 10, '#f43f5e', 12);
            this.floatingTexts.push(
              new FloatingText(e.x + e.width / 2, e.y - 12, `Hit! (${e.hp}/${e.maxHp})`, '#fda4af')
            );
          }
        } else {
          const knockDir = player.x + player.width / 2 < e.x + e.width / 2 ? -1 : 1;
          const damage = e.isBoss ? 30 : 25;
          const dmgRes = player.takeDamage(damage, knockDir);
          if (dmgRes.hit) {
            if (dmgRes.shieldBlocked) {
              sound.playShieldBreak();
              this.spawnBurst(player.x + player.width / 2, player.y + player.height / 2, '#38bdf8', 16);
              this.floatingTexts.push(new FloatingText(player.x + 15, player.y, 'Shield Blocked!', '#bae6fd'));
            } else {
              sound.playHurt();
              this.comboMultiplier = 1;
              this.comboTimer = 0;
              this.spawnBurst(player.x + player.width / 2, player.y + player.height / 2, '#ef4444', 10);
              events.onPlayerHurt(e.isBoss ? 'Struck by the Obsidian Warden' : `Struck by a ${e.kind}`);
            }
          }
        }
      }
    }

    // Spike obstacles
    for (const spike of this.spikes) {
      if (rectsOverlap(player, spike.getHitbox())) {
        const knockDir = player.x + player.width / 2 < spike.x + spike.width / 2 ? -1 : 1;
        const dmgRes = player.takeDamage(spike.damage, knockDir);
        if (dmgRes.hit) {
          if (dmgRes.shieldBlocked) {
            sound.playShieldBreak();
            this.spawnBurst(player.x + player.width / 2, player.y + player.height / 2, '#38bdf8', 16);
            this.floatingTexts.push(new FloatingText(player.x + 15, player.y, 'Shield Blocked!', '#bae6fd'));
          } else {
            sound.playHurt();
            this.comboMultiplier = 1;
            this.comboTimer = 0;
            this.spawnBurst(player.x + player.width / 2, player.y + player.height, '#f87171', 10);
            events.onPlayerHurt('Impaled on floor spikes');
          }
        }
      }
    }

    // Pit fall detection
    if (player.y > this.config.worldHeight + 48) {
      sound.playHurt();
      this.comboMultiplier = 1;
      this.comboTimer = 0;
      events.onPlayerFell();
    }

    // Goal Portal
    if (rectsOverlap(player, this.goal)) {
      if (this.isPortalLocked()) {
        if (this.lockNoticeCooldown <= 0) {
          this.lockNoticeCooldown = 1.5;
          this.floatingTexts.push(
            new FloatingText(this.goal.x + 27, this.goal.y - 12, 'Defeat Warden First!', '#fda4af')
          );
        }
      } else {
        events.onGoalReached();
      }
    }

    this.particles = this.particles.filter((p) => {
      p.update(dt);
      return p.life > 0;
    });
    this.floatingTexts = this.floatingTexts.filter((ft) => {
      ft.update(dt);
      return ft.life > 0;
    });
  }

  public drawBackground(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    const theme: LevelTheme = this.config.theme;
    const sky = ctx.createLinearGradient(0, 0, 0, height);

    if (theme === 'emerald_valley') {
      sky.addColorStop(0, '#0c2d48');
      sky.addColorStop(0.55, '#1e5b70');
      sky.addColorStop(1, '#2d7a6e');
    } else if (theme === 'twilight_canyon') {
      sky.addColorStop(0, '#1e1b4b');
      sky.addColorStop(0.5, '#7c2d12');
      sky.addColorStop(1, '#c2410c');
    } else {
      sky.addColorStop(0, '#070b14');
      sky.addColorStop(0.55, '#111827');
      sky.addColorStop(1, '#1e293b');
    }

    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    const orbX = width * 0.78 - this.cameraX * 0.04;
    const orbY = 105;
    ctx.fillStyle =
      theme === 'emerald_valley'
        ? 'rgba(253, 224, 71, 0.22)'
        : theme === 'twilight_canyon'
          ? 'rgba(251, 146, 60, 0.24)'
          : 'rgba(56, 189, 248, 0.16)';
    ctx.beginPath();
    ctx.arc(orbX, orbY, 64, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle =
      theme === 'emerald_valley'
        ? '#fef08a'
        : theme === 'twilight_canyon'
          ? '#fdba74'
          : '#bae6fd';
    ctx.beginPath();
    ctx.arc(orbX, orbY, 34, 0, Math.PI * 2);
    ctx.fill();

    if (theme === 'obsidian_temple') {
      ctx.fillStyle = 'rgba(226, 232, 240, 0.55)';
      for (let i = 0; i < 36; i++) {
        const sx = ((i * 137) - this.cameraX * 0.08) % width;
        const sy = (i * 53) % (height * 0.55);
        const twinkle = 1 + Math.sin(this.bgTime * 2 + i) * 0.5;
        ctx.fillRect(sx < 0 ? sx + width : sx, sy, 2 * twinkle, 2 * twinkle);
      }
    } else {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
      for (let i = 0; i < 6; i++) {
        const cx = ((i * 260 + this.bgTime * 8) - this.cameraX * 0.1) % (width + 200) - 100;
        const cy = 68 + (i % 3) * 44;
        ctx.beginPath();
        ctx.roundRect(cx, cy, 110, 24, 12);
        ctx.fill();
      }
    }

    const farColor =
      theme === 'emerald_valley'
        ? 'rgba(15, 58, 63, 0.7)'
        : theme === 'twilight_canyon'
          ? 'rgba(67, 20, 7, 0.68)'
          : 'rgba(15, 23, 42, 0.8)';
    this.drawMountainLayer(ctx, width, height, 0.18, 220, farColor, 260);

    const midColor =
      theme === 'emerald_valley'
        ? 'rgba(17, 74, 58, 0.85)'
        : theme === 'twilight_canyon'
          ? 'rgba(90, 29, 14, 0.82)'
          : 'rgba(24, 34, 54, 0.9)';
    this.drawMountainLayer(ctx, width, height, 0.35, 145, midColor, 190);
  }

  private drawMountainLayer(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    parallax: number,
    peakHeight: number,
    color: string,
    segmentWidth: number
  ): void {
    const offset = (this.cameraX * parallax) % segmentWidth;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let x = -segmentWidth; x <= width + segmentWidth; x += segmentWidth) {
      const worldIdx = Math.floor((x + this.cameraX * parallax) / segmentWidth);
      const hMod = Math.abs(Math.sin(worldIdx * 1.7)) * 65;
      const drawX = x - offset;
      ctx.lineTo(drawX + segmentWidth * 0.5, height - peakHeight - hMod);
      ctx.lineTo(drawX + segmentWidth, height - peakHeight * 0.45);
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();
  }

  public render(ctx: CanvasRenderingContext2D, player: Player): void {
    const { width, height } = ctx.canvas;
    this.drawBackground(ctx, width, height);

    for (const p of this.platforms) {
      p.draw(ctx, this.cameraX, this.config.theme);
    }
    for (const s of this.spikes) {
      s.draw(ctx, this.cameraX);
    }
    for (const cp of this.checkpoints) {
      cp.draw(ctx, this.cameraX);
    }
    this.goal.draw(ctx, this.cameraX, this.isPortalLocked());
    for (const c of this.coins) {
      c.draw(ctx, this.cameraX);
    }
    for (const pw of this.powerups) {
      pw.draw(ctx, this.cameraX);
    }
    for (const e of this.enemies) {
      e.draw(ctx, this.cameraX);
    }
    player.draw(ctx, this.cameraX);
    for (const pt of this.particles) {
      pt.draw(ctx, this.cameraX);
    }
    for (const ft of this.floatingTexts) {
      ft.draw(ctx, this.cameraX);
    }
  }
}
