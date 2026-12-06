import type {
  CheckpointConfig,
  CoinConfig,
  CollectibleKind,
  EnemyConfig,
  EnemyKind,
  GoalConfig,
  InputState,
  LevelTheme,
  PlatformConfig,
  PlatformKind,
  PowerUpConfig,
  PowerUpKind,
  Rect,
  SpikeConfig,
} from './types';

export function rectsOverlap(a: Rect, b: Rect): boolean {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

export class Platform implements Rect {
  public x: number;
  public y: number;
  public width: number;
  public height: number;
  public readonly kind: PlatformKind;
  private readonly originX: number;
  private readonly originY: number;
  private readonly moveRangeX: number;
  private readonly moveRangeY: number;
  private readonly moveSpeed: number;
  private phase: number = 0;
  public dx: number = 0;
  public dy: number = 0;
  public bounceAnim: number = 0;

  constructor(cfg: PlatformConfig) {
    this.x = cfg.x;
    this.y = cfg.y;
    this.width = cfg.width;
    this.height = cfg.height;
    this.kind = cfg.kind ?? 'solid';
    this.originX = cfg.x;
    this.originY = cfg.y;
    this.moveRangeX = cfg.moveRangeX ?? 0;
    this.moveRangeY = cfg.moveRangeY ?? 0;
    this.moveSpeed = cfg.moveSpeed ?? 1.4;
  }

  public update(dt: number): void {
    if (this.bounceAnim > 0) {
      this.bounceAnim = Math.max(0, this.bounceAnim - dt * 5);
    }
    if (this.kind !== 'moving') {
      this.dx = 0;
      this.dy = 0;
      return;
    }

    const prevX = this.x;
    const prevY = this.y;
    this.phase += dt * this.moveSpeed;
    this.x = this.originX + Math.sin(this.phase) * this.moveRangeX;
    this.y = this.originY + Math.sin(this.phase) * this.moveRangeY;
    this.dx = this.x - prevX;
    this.dy = this.y - prevY;
  }

  public triggerBounce(): void {
    this.bounceAnim = 1;
  }

  public draw(ctx: CanvasRenderingContext2D, camX: number, theme: LevelTheme): void {
    const drawX = Math.round(this.x - camX);
    const drawY = Math.round(this.y);
    if (drawX + this.width < -20 || drawX > ctx.canvas.width + 20) return;

    const palette =
      theme === 'emerald_valley'
        ? { top: '#22c55e', topDark: '#15803d', body: '#3f342c', border: '#27201b', stone: '#574a3f' }
        : theme === 'twilight_canyon'
          ? { top: '#f59e0b', topDark: '#b45309', body: '#452621', border: '#291512', stone: '#68382d' }
          : { top: '#38bdf8', topDark: '#0369a1', body: '#1e2433', border: '#0f131d', stone: '#334155' };

    if (this.kind === 'bouncy') {
      const squash = this.bounceAnim * 6;
      ctx.fillStyle = '#334155';
      ctx.fillRect(drawX + 6, drawY + 8, this.width - 12, this.height - 8);
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.roundRect(drawX, drawY + squash, this.width, 14 - squash * 0.4, 6);
      ctx.fill();
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(drawX + 8, drawY + 3 + squash, this.width - 16, 4);
      return;
    }

    if (this.kind === 'oneway') {
      ctx.fillStyle = palette.stone;
      ctx.beginPath();
      ctx.roundRect(drawX, drawY, this.width, 14, 4);
      ctx.fill();
      ctx.fillStyle = palette.top;
      ctx.fillRect(drawX + 2, drawY, this.width - 4, 4);
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 1;
      ctx.strokeRect(drawX + 0.5, drawY + 0.5, this.width - 1, 13);
      return;
    }

    if (this.kind === 'moving') {
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.roundRect(drawX, drawY, this.width, this.height, 6);
      ctx.fill();
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(drawX + 4, drawY + 2, this.width - 8, 5);
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.arc(drawX + 10, drawY + this.height / 2 + 2, 3, 0, Math.PI * 2);
      ctx.arc(drawX + this.width - 10, drawY + this.height / 2 + 2, 3, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    ctx.fillStyle = palette.body;
    ctx.fillRect(drawX, drawY, this.width, this.height);

    ctx.fillStyle = palette.stone;
    for (let bx = 8; bx < this.width - 18; bx += 36) {
      for (let by = 14; by < this.height - 10; by += 24) {
        const offset = ((by / 24) % 2) * 14;
        if (bx + offset + 22 < this.width - 4) {
          ctx.fillRect(drawX + bx + offset, drawY + by, 22, 12);
        }
      }
    }

    ctx.fillStyle = palette.topDark;
    ctx.fillRect(drawX, drawY, this.width, 10);
    ctx.fillStyle = palette.top;
    ctx.fillRect(drawX, drawY, this.width, 6);

    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 2;
    ctx.strokeRect(drawX + 1, drawY + 1, this.width - 2, this.height - 2);
  }
}

export class Coin implements Rect {
  public x: number;
  public y: number;
  public readonly width: number;
  public readonly height: number;
  public readonly kind: CollectibleKind;
  public readonly value: number;
  public collected: boolean = false;
  private bobPhase: number;

  constructor(cfg: CoinConfig) {
    this.kind = cfg.kind ?? 'coin';
    this.width = this.kind === 'treasure' ? 28 : 22;
    this.height = this.kind === 'treasure' ? 28 : 22;
    this.x = cfg.x;
    this.y = cfg.y;
    this.value = this.kind === 'treasure' ? 50 : 10;
    this.bobPhase = cfg.x * 0.05;
  }

  public update(dt: number): void {
    this.bobPhase += dt * 4;
  }

  public pullToward(targetX: number, targetY: number, dt: number): void {
    const cx = this.x + this.width / 2;
    const cy = this.y + this.height / 2;
    const dx = targetX - cx;
    const dy = targetY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > 1 && dist < 240) {
      const pullSpeed = 420;
      this.x += (dx / dist) * pullSpeed * dt;
      this.y += (dy / dist) * pullSpeed * dt;
    }
  }

  public draw(ctx: CanvasRenderingContext2D, camX: number): void {
    if (this.collected) return;
    const cx = this.x - camX + this.width / 2;
    if (cx < -30 || cx > ctx.canvas.width + 30) return;

    const bobY = Math.sin(this.bobPhase) * 4;
    const cy = this.y + this.height / 2 + bobY;

    if (this.kind === 'treasure') {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.fillStyle = 'rgba(16, 185, 129, 0.22)';
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.moveTo(0, -13);
      ctx.lineTo(12, -2);
      ctx.lineTo(7, 12);
      ctx.lineTo(-7, 12);
      ctx.lineTo(-12, -2);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#a7f3d0';
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(6, -2);
      ctx.lineTo(0, 4);
      ctx.lineTo(-6, -2);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#064e3b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -13);
      ctx.lineTo(12, -2);
      ctx.lineTo(7, 12);
      ctx.lineTo(-7, 12);
      ctx.lineTo(-12, -2);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
      return;
    }

    const spinScale = 0.45 + Math.abs(Math.cos(this.bobPhase * 0.9)) * 0.55;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(spinScale, 1);

    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#fef3c7';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#fffbeb';
    ctx.fillRect(-1.5, -4, 3, 8);
    ctx.restore();
  }
}

export class PowerUp implements Rect {
  public readonly x: number;
  public readonly y: number;
  public readonly width: number = 28;
  public readonly height: number = 28;
  public readonly kind: PowerUpKind;
  public collected: boolean = false;
  private bobPhase: number;

  constructor(cfg: PowerUpConfig) {
    this.x = cfg.x;
    this.y = cfg.y;
    this.kind = cfg.kind;
    this.bobPhase = cfg.x * 0.04;
  }

  public update(dt: number): void {
    this.bobPhase += dt * 3.5;
  }

  public draw(ctx: CanvasRenderingContext2D, camX: number): void {
    if (this.collected) return;
    const cx = this.x - camX + this.width / 2;
    if (cx < -30 || cx > ctx.canvas.width + 30) return;
    const cy = this.y + this.height / 2 + Math.sin(this.bobPhase) * 4;

    ctx.save();
    ctx.translate(cx, cy);

    if (this.kind === 'health_potion') {
      ctx.fillStyle = 'rgba(244, 63, 94, 0.24)';
      ctx.beginPath();
      ctx.arc(0, 0, 17, 0, Math.PI * 2);
      ctx.fill();

      // Cork & neck
      ctx.fillStyle = '#d97706';
      ctx.fillRect(-3, -12, 6, 4);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(-4, -9, 8, 4);

      // Potion flask
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.arc(0, 3, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fda4af';
      ctx.beginPath();
      ctx.arc(-3, 0, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.kind === 'shield') {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.24)';
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.lineTo(11, -7);
      ctx.lineTo(9, 4);
      ctx.lineTo(0, 13);
      ctx.lineTo(-9, 4);
      ctx.lineTo(-11, -7);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#bae6fd';
      ctx.lineWidth = 2;
      ctx.stroke();
    } else {
      // Magnet charm
      ctx.fillStyle = 'rgba(251, 191, 36, 0.22)';
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 1, 8, Math.PI, 0, false);
      ctx.stroke();

      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(-10.5, 1, 5, 6);
      ctx.fillRect(5.5, 1, 5, 6);
    }

    ctx.restore();
  }
}

export class Obstacle implements Rect {
  public readonly x: number;
  public readonly y: number;
  public readonly width: number;
  public readonly height: number;
  public readonly damage: number = 25;

  constructor(cfg: SpikeConfig) {
    this.x = cfg.x;
    this.y = cfg.y;
    this.width = cfg.width;
    this.height = cfg.height ?? 18;
  }

  public getHitbox(): Rect {
    return {
      x: this.x + 4,
      y: this.y + 4,
      width: Math.max(4, this.width - 8),
      height: Math.max(4, this.height - 4),
    };
  }

  public draw(ctx: CanvasRenderingContext2D, camX: number): void {
    const startX = Math.round(this.x - camX);
    if (startX + this.width < -20 || startX > ctx.canvas.width + 20) return;

    const spikeWidth = 16;
    const count = Math.max(1, Math.floor(this.width / spikeWidth));
    const step = this.width / count;

    for (let i = 0; i < count; i++) {
      const sx = startX + i * step;
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.moveTo(sx, this.y + this.height);
      ctx.lineTo(sx + step / 2, this.y);
      ctx.lineTo(sx + step, this.y + this.height);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#64748b';
      ctx.beginPath();
      ctx.moveTo(sx + step / 2, this.y);
      ctx.lineTo(sx + step, this.y + this.height);
      ctx.lineTo(sx + step / 2, this.y + this.height);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(sx, this.y + this.height);
      ctx.lineTo(sx + step / 2, this.y);
      ctx.lineTo(sx + step, this.y + this.height);
      ctx.stroke();
    }
  }
}

export class Checkpoint implements Rect {
  public readonly x: number;
  public readonly y: number;
  public readonly width: number = 30;
  public readonly height: number = 56;
  public activated: boolean = false;
  private flamePhase: number = 0;

  constructor(cfg: CheckpointConfig) {
    this.x = cfg.x;
    this.y = cfg.y;
  }

  public update(dt: number): void {
    this.flamePhase += dt * 7;
  }

  public draw(ctx: CanvasRenderingContext2D, camX: number): void {
    const drawX = Math.round(this.x - camX);
    if (drawX + this.width < -30 || drawX > ctx.canvas.width + 30) return;

    ctx.fillStyle = '#475569';
    ctx.fillRect(drawX + 11, this.y + 10, 8, this.height - 10);
    ctx.fillStyle = '#334155';
    ctx.fillRect(drawX + 6, this.y + this.height - 8, 18, 8);

    ctx.fillStyle = this.activated ? '#f59e0b' : '#64748b';
    ctx.beginPath();
    ctx.roundRect(drawX + 5, this.y, 20, 16, 4);
    ctx.fill();

    if (this.activated) {
      const glow = 14 + Math.sin(this.flamePhase) * 3;
      ctx.fillStyle = 'rgba(245, 158, 11, 0.25)';
      ctx.beginPath();
      ctx.arc(drawX + 15, this.y + 8, glow, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(drawX + 15, this.y + 8, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export class GoalPortal implements Rect {
  public readonly x: number;
  public readonly y: number;
  public readonly width: number = 54;
  public readonly height: number = 76;
  private phase: number = 0;

  constructor(cfg: GoalConfig) {
    this.x = cfg.x;
    this.y = cfg.y;
  }

  public update(dt: number): void {
    this.phase += dt * 3.5;
  }

  public draw(ctx: CanvasRenderingContext2D, camX: number, locked = false): void {
    const drawX = Math.round(this.x - camX);
    if (drawX + this.width < -40 || drawX > ctx.canvas.width + 40) return;

    const cx = drawX + this.width / 2;
    const cy = this.y + this.height / 2 + 4;

    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.roundRect(drawX, this.y, this.width, this.height, [26, 26, 4, 4]);
    ctx.fill();

    ctx.strokeStyle = locked ? '#64748b' : '#94a3b8';
    ctx.lineWidth = 2;
    ctx.stroke();

    if (locked) {
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 17, 27, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx - 10, cy - 12);
      ctx.lineTo(cx + 10, cy + 12);
      ctx.moveTo(cx + 10, cy - 12);
      ctx.lineTo(cx - 10, cy + 12);
      ctx.stroke();
      return;
    }

    const pulse = 1 + Math.sin(this.phase) * 0.06;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(pulse, pulse);

    const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, 26);
    grad.addColorStop(0, '#fef9c3');
    grad.addColorStop(0.5, '#f59e0b');
    grad.addColorStop(1, '#b45309');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, 0, 17, 27, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export class Enemy implements Rect {
  public x: number;
  public y: number;
  public readonly width: number;
  public readonly height: number;
  public readonly kind: EnemyKind;
  public readonly patrolMinX: number;
  public readonly patrolMaxX: number;
  public readonly baseY: number;
  public vx: number;
  private readonly baseSpeed: number;
  private readonly amplitudeY: number;
  public hp: number;
  public readonly maxHp: number;
  public readonly isBoss: boolean;
  public hitFlashTimer: number = 0;
  public alive: boolean = true;
  public facing: 1 | -1 = 1;
  private animPhase: number = 0;
  private jumpCooldown: number = 2.2;
  private vy: number = 0;

  constructor(cfg: EnemyConfig) {
    this.kind = cfg.kind;
    this.isBoss = cfg.isBoss ?? cfg.kind === 'warden';
    this.maxHp = cfg.maxHp ?? (this.isBoss ? 3 : 1);
    this.hp = this.maxHp;

    this.width = this.isBoss ? 52 : cfg.kind === 'beetle' ? 36 : cfg.kind === 'wisp' ? 28 : 34;
    this.height = this.isBoss ? 48 : cfg.kind === 'beetle' ? 28 : cfg.kind === 'wisp' ? 28 : 26;
    this.x = cfg.x;
    this.y = cfg.y;
    this.baseY = cfg.y;
    this.patrolMinX = cfg.patrolMinX;
    this.patrolMaxX = cfg.patrolMaxX;
    this.baseSpeed =
      cfg.speed ??
      (this.isBoss ? 125 : cfg.kind === 'beetle' ? 115 : cfg.kind === 'wisp' ? 95 : 75);
    this.amplitudeY = cfg.amplitudeY ?? 22;
    this.vx = this.baseSpeed;
  }

  public takeStomp(): boolean {
    if (this.hitFlashTimer > 0) return false;
    this.hp -= 1;
    this.hitFlashTimer = 0.45;
    if (this.hp <= 0) {
      this.alive = false;
      return true;
    }
    // Enrage speed slightly when damaged
    this.vx = this.vx >= 0 ? this.baseSpeed * 1.2 : -this.baseSpeed * 1.2;
    return false;
  }

  public update(dt: number, playerX: number, playerY: number): void {
    if (!this.alive) return;
    this.animPhase += dt * 6;
    if (this.hitFlashTimer > 0) {
      this.hitFlashTimer = Math.max(0, this.hitFlashTimer - dt);
    }

    let speedMult = 1;
    if (
      (this.kind === 'beetle' || this.isBoss) &&
      Math.abs(playerY - this.y) < 110 &&
      Math.abs(playerX - this.x) < 260
    ) {
      speedMult = this.isBoss ? 1.45 : 1.65;
    }

    this.x += this.vx * speedMult * dt;

    if (this.x <= this.patrolMinX) {
      this.x = this.patrolMinX;
      this.vx = Math.abs(this.baseSpeed);
      this.facing = 1;
    } else if (this.x + this.width >= this.patrolMaxX) {
      this.x = this.patrolMaxX - this.width;
      this.vx = -Math.abs(this.baseSpeed);
      this.facing = -1;
    } else {
      this.facing = this.vx >= 0 ? 1 : -1;
    }

    if (this.kind === 'wisp') {
      this.y = this.baseY + Math.sin(this.animPhase * 0.7) * this.amplitudeY;
    } else if (this.isBoss) {
      // Warden performs periodic shock-hops when chasing
      this.jumpCooldown -= dt;
      if (this.jumpCooldown <= 0 && this.y >= this.baseY - 1) {
        this.vy = -420;
        this.jumpCooldown = 2.4;
      }
      if (this.y < this.baseY || this.vy < 0) {
        this.vy += 1200 * dt;
        this.y += this.vy * dt;
        if (this.y >= this.baseY) {
          this.y = this.baseY;
          this.vy = 0;
        }
      }
    }
  }

  public draw(ctx: CanvasRenderingContext2D, camX: number): void {
    if (!this.alive) return;
    const drawX = Math.round(this.x - camX);
    if (drawX + this.width < -30 || drawX > ctx.canvas.width + 30) return;

    if (this.hitFlashTimer > 0 && Math.floor(this.hitFlashTimer * 20) % 2 === 0) {
      ctx.save();
      ctx.globalAlpha = 0.55;
    }

    const bounce = Math.abs(Math.sin(this.animPhase)) * 2.5;

    if (this.kind === 'warden') {
      // Armored Obsidian Warden Boss
      ctx.fillStyle = '#312e81';
      ctx.beginPath();
      ctx.roundRect(drawX, this.y + 8, this.width, this.height - 8, [12, 12, 4, 4]);
      ctx.fill();

      // Crown horns
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.moveTo(drawX + 6, this.y + 10);
      ctx.lineTo(drawX + 12, this.y);
      ctx.lineTo(drawX + 18, this.y + 10);
      ctx.lineTo(drawX + 26, this.y + 1);
      ctx.lineTo(drawX + 34, this.y + 10);
      ctx.lineTo(drawX + 40, this.y);
      ctx.lineTo(drawX + 46, this.y + 10);
      ctx.closePath();
      ctx.fill();

      // Glowing visor
      const eyeOffset = this.facing === 1 ? 8 : -8;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(drawX + 10, this.y + 18, this.width - 20, 10);
      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(drawX + 16 + eyeOffset, this.y + 21, 7, 5);
      ctx.fillRect(drawX + 28 + eyeOffset, this.y + 21, 7, 5);

      // Shoulder plates
      ctx.fillStyle = '#475569';
      ctx.fillRect(drawX - 3, this.y + 14, 8, 16);
      ctx.fillRect(drawX + this.width - 5, this.y + 14, 8, 16);

      // Mini HP pips above head
      for (let i = 0; i < this.maxHp; i++) {
        ctx.fillStyle = i < this.hp ? '#f43f5e' : '#334155';
        ctx.fillRect(drawX + 8 + i * 13, this.y - 10, 10, 4);
      }

      if (this.hitFlashTimer > 0 && Math.floor(this.hitFlashTimer * 20) % 2 === 0) {
        ctx.restore();
      }
      return;
    }

    if (this.kind === 'slime') {
      ctx.fillStyle = '#e11d48';
      ctx.beginPath();
      ctx.roundRect(drawX, this.y + bounce, this.width, this.height - bounce, [14, 14, 5, 5]);
      ctx.fill();

      ctx.fillStyle = '#fda4af';
      ctx.beginPath();
      ctx.arc(drawX + 10, this.y + 8 + bounce, 3, 0, Math.PI * 2);
      ctx.fill();

      const eyeOffset = this.facing === 1 ? 6 : -4;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(drawX + 12 + eyeOffset, this.y + 9 + bounce, 5, 6);
      ctx.fillRect(drawX + 20 + eyeOffset, this.y + 9 + bounce, 5, 6);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(drawX + 14 + eyeOffset, this.y + 11 + bounce, 2.5, 3);
      ctx.fillRect(drawX + 22 + eyeOffset, this.y + 11 + bounce, 2.5, 3);
    } else if (this.kind === 'beetle') {
      ctx.fillStyle = '#7c2d12';
      ctx.beginPath();
      ctx.roundRect(drawX, this.y + 4, this.width, this.height - 6, [12, 12, 4, 4]);
      ctx.fill();

      ctx.fillStyle = '#ea580c';
      ctx.beginPath();
      ctx.roundRect(drawX + 3, this.y + 6, this.width - 6, 10, 6);
      ctx.fill();

      const hornX = this.facing === 1 ? drawX + this.width - 2 : drawX + 2;
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.moveTo(hornX, this.y + 10);
      ctx.lineTo(hornX + this.facing * 7, this.y + 4);
      ctx.lineTo(hornX, this.y + 16);
      ctx.closePath();
      ctx.fill();

      const legShift = Math.sin(this.animPhase * 2) * 3;
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(drawX + 6 + legShift, this.y + this.height - 4, 5, 4);
      ctx.fillRect(drawX + 16 - legShift, this.y + this.height - 4, 5, 4);
      ctx.fillRect(drawX + 26 + legShift, this.y + this.height - 4, 5, 4);
    } else {
      const cx = drawX + this.width / 2;
      const cy = this.y + this.height / 2;
      ctx.fillStyle = 'rgba(168, 85, 247, 0.25)';
      ctx.beginPath();
      ctx.arc(cx, cy, 19, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#9333ea';
      ctx.beginPath();
      ctx.arc(cx, cy, 12, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(cx + this.facing * 4, cy - 1, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    if (this.hitFlashTimer > 0 && Math.floor(this.hitFlashTimer * 20) % 2 === 0) {
      ctx.restore();
    }
  }
}

export class Particle {
  public x: number;
  public y: number;
  public vx: number;
  public vy: number;
  public size: number;
  public color: string;
  public life: number;
  public readonly maxLife: number;

  constructor(
    x: number,
    y: number,
    vx: number,
    vy: number,
    size: number,
    color: string,
    maxLife = 0.45
  ) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.size = size;
    this.color = color;
    this.life = maxLife;
    this.maxLife = maxLife;
  }

  public update(dt: number): void {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.vy += 420 * dt;
    this.life -= dt;
  }

  public draw(ctx: CanvasRenderingContext2D, camX: number): void {
    if (this.life <= 0) return;
    const alpha = Math.max(0, this.life / this.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x - camX, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export class FloatingText {
  public x: number;
  public y: number;
  public readonly text: string;
  public readonly color: string;
  public life: number = 0.85;
  public readonly maxLife: number = 0.85;

  constructor(x: number, y: number, text: string, color = '#fef08a') {
    this.x = x;
    this.y = y;
    this.text = text;
    this.color = color;
  }

  public update(dt: number): void {
    this.y -= 36 * dt;
    this.life -= dt;
  }

  public draw(ctx: CanvasRenderingContext2D, camX: number): void {
    if (this.life <= 0) return;
    ctx.save();
    ctx.globalAlpha = Math.min(1, this.life / 0.4);
    ctx.font = '700 14px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#0f172a';
    ctx.fillText(this.text, this.x - camX + 1, this.y + 1);
    ctx.fillStyle = this.color;
    ctx.fillText(this.text, this.x - camX, this.y);
    ctx.restore();
  }
}

export class Player implements Rect {
  public x: number;
  public y: number;
  public readonly width: number = 30;
  public readonly height: number = 46;
  public vx: number = 0;
  public vy: number = 0;

  public onGround: boolean = false;
  public facing: 1 | -1 = 1;
  public health: number = 100;
  public readonly maxHealth: number = 100;
  public invulnTimer: number = 0;

  // Double Jump & Dash abilities
  public jumpsRemaining: number = 2;
  public readonly maxJumps: number = 2;
  public dashTimer: number = 0;
  public dashCooldown: number = 0;
  public readonly maxDashCooldown: number = 1.0;

  // Power-Up states
  public hasShield: boolean = false;
  public magnetTimer: number = 0;

  public coyoteTimer: number = 0;
  public jumpBufferTimer: number = 0;
  private animTime: number = 0;
  private scarfWave: number = 0;
  private ridingPlatform: Platform | null = null;
  private afterimages: { x: number; y: number; alpha: number }[] = [];

  public static readonly GRAVITY = 1550;
  public static readonly MOVE_SPEED = 310;
  public static readonly JUMP_VELOCITY = -670;
  public static readonly DOUBLE_JUMP_VELOCITY = -600;
  public static readonly DASH_SPEED = 740;
  public static readonly DASH_DURATION = 0.16;
  public static readonly BOUNCE_VELOCITY = -950;
  public static readonly MAX_FALL_SPEED = 880;

  constructor(spawnX: number, spawnY: number) {
    this.x = spawnX;
    this.y = spawnY;
  }

  public respawnAt(spawnX: number, spawnY: number): void {
    this.x = spawnX;
    this.y = spawnY;
    this.vx = 0;
    this.vy = 0;
    this.onGround = false;
    this.jumpsRemaining = this.maxJumps;
    this.dashTimer = 0;
    this.invulnTimer = 1.2;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.ridingPlatform = null;
    this.afterimages = [];
  }

  public restoreDoubleJump(): void {
    this.jumpsRemaining = Math.max(this.jumpsRemaining, 1);
  }

  public takeDamage(
    amount: number,
    knockDir: number
  ): { hit: boolean; shieldBlocked: boolean } {
    if (this.invulnTimer > 0) return { hit: false, shieldBlocked: false };

    if (this.hasShield) {
      this.hasShield = false;
      this.invulnTimer = 1.1;
      this.vy = -300;
      this.vx = knockDir * 220;
      this.onGround = false;
      return { hit: true, shieldBlocked: true };
    }

    this.health = Math.max(0, this.health - amount);
    this.invulnTimer = 1.15;
    this.vy = -340;
    this.vx = knockDir * 240;
    this.onGround = false;
    return { hit: true, shieldBlocked: false };
  }

  public update(
    dt: number,
    input: InputState,
    platforms: Platform[],
    worldWidth: number,
    onJump: (isDouble: boolean) => void,
    onBounce: () => void,
    onDash: () => void
  ): void {
    if (this.invulnTimer > 0) {
      this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    }
    if (this.magnetTimer > 0) {
      this.magnetTimer = Math.max(0, this.magnetTimer - dt);
    }
    if (this.dashCooldown > 0) {
      this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    }

    // Fade dash afterimages
    this.afterimages = this.afterimages
      .map((a) => ({ ...a, alpha: a.alpha - dt * 4.5 }))
      .filter((a) => a.alpha > 0);

    // Carry player with moving platform
    if (this.onGround && this.ridingPlatform && this.ridingPlatform.kind === 'moving') {
      this.x += this.ridingPlatform.dx;
      this.y += this.ridingPlatform.dy;
    }

    const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    if (moveDir !== 0 && this.dashTimer <= 0) {
      this.facing = moveDir > 0 ? 1 : -1;
    }

    // Trigger Dash
    if (input.dashPressed && this.dashCooldown <= 0 && this.dashTimer <= 0) {
      this.dashTimer = Player.DASH_DURATION;
      this.dashCooldown = this.maxDashCooldown;
      this.vy = 0;
      this.vx = this.facing * Player.DASH_SPEED;
      onDash();
    }

    if (this.dashTimer > 0) {
      this.dashTimer -= dt;
      this.vy = 0;
      this.vx = this.facing * Player.DASH_SPEED;
      this.afterimages.push({ x: this.x, y: this.y, alpha: 0.55 });
    } else {
      // Standard horizontal acceleration
      const targetVx = moveDir * Player.MOVE_SPEED;
      const accel = this.onGround ? 2400 : 1750;
      if (this.vx < targetVx) {
        this.vx = Math.min(targetVx, this.vx + accel * dt);
      } else if (this.vx > targetVx) {
        this.vx = Math.max(targetVx, this.vx - accel * dt);
      }

      // Coyote time & jump buffer
      if (this.onGround) {
        this.coyoteTimer = 0.11;
        this.jumpsRemaining = this.maxJumps;
      } else {
        this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
      }

      if (input.jumpPressed) {
        this.jumpBufferTimer = 0.12;
      } else {
        this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
      }

      if (this.jumpBufferTimer > 0) {
        if (this.coyoteTimer > 0) {
          this.vy = Player.JUMP_VELOCITY;
          this.onGround = false;
          this.coyoteTimer = 0;
          this.jumpBufferTimer = 0;
          this.jumpsRemaining = this.maxJumps - 1;
          this.ridingPlatform = null;
          onJump(false);
        } else if (this.jumpsRemaining > 0) {
          this.vy = Player.DOUBLE_JUMP_VELOCITY;
          this.onGround = false;
          this.jumpBufferTimer = 0;
          this.jumpsRemaining -= 1;
          this.ridingPlatform = null;
          onJump(true);
        }
      }

      if (!input.jumpHeld && this.vy < -240) {
        this.vy *= 0.88;
      }

      this.vy = Math.min(Player.MAX_FALL_SPEED, this.vy + Player.GRAVITY * dt);
    }

    // Move & resolve X collisions
    this.x += this.vx * dt;
    if (this.x < 0) {
      this.x = 0;
      this.vx = 0;
    } else if (this.x + this.width > worldWidth) {
      this.x = worldWidth - this.width;
      this.vx = 0;
    }

    for (const p of platforms) {
      if (p.kind === 'oneway') continue;
      if (rectsOverlap(this, p)) {
        if (this.vx > 0) {
          this.x = p.x - this.width;
          this.vx = 0;
        } else if (this.vx < 0) {
          this.x = p.x + p.width;
          this.vx = 0;
        }
      }
    }

    // Move & resolve Y collisions
    const prevBottom = this.y + this.height;
    this.y += this.vy * dt;
    this.onGround = false;
    this.ridingPlatform = null;

    for (const p of platforms) {
      if (!rectsOverlap(this, p)) continue;

      if (p.kind === 'oneway') {
        if (this.vy >= 0 && prevBottom <= p.y + 10) {
          this.y = p.y - this.height;
          this.vy = 0;
          this.onGround = true;
          this.jumpsRemaining = this.maxJumps;
          this.ridingPlatform = p;
        }
        continue;
      }

      if (this.vy >= 0) {
        this.y = p.y - this.height;
        if (p.kind === 'bouncy') {
          this.vy = Player.BOUNCE_VELOCITY;
          this.onGround = false;
          this.jumpsRemaining = 1;
          p.triggerBounce();
          onBounce();
        } else {
          this.vy = 0;
          this.onGround = true;
          this.jumpsRemaining = this.maxJumps;
          this.ridingPlatform = p;
        }
      } else if (this.vy < 0) {
        this.y = p.y + p.height;
        this.vy = 0;
      }
    }

    this.animTime += dt * (Math.abs(this.vx) > 20 ? 11 : 3);
    this.scarfWave += dt * 9;
  }

  public draw(ctx: CanvasRenderingContext2D, camX: number): void {
    // Draw dash afterimages
    for (const ghost of this.afterimages) {
      ctx.save();
      ctx.globalAlpha = ghost.alpha * 0.5;
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.roundRect(Math.round(ghost.x - camX + 4), Math.round(ghost.y + 4), 22, 38, 6);
      ctx.fill();
      ctx.restore();
    }

    if (this.invulnTimer > 0 && Math.floor(this.invulnTimer * 16) % 2 === 0) {
      return;
    }

    const drawX = Math.round(this.x - camX);
    const drawY = Math.round(this.y);
    const centerX = drawX + this.width / 2;

    // Arcane shield bubble
    if (this.hasShield) {
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
      ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(centerX, drawY + this.height / 2, 29, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Magnet aura ring
    if (this.magnetTimer > 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(centerX, drawY + this.height / 2, 34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    const isMoving = Math.abs(this.vx) > 25;
    const stride = this.onGround && isMoving ? Math.sin(this.animTime) * 5 : 0;
    const bob = this.onGround && isMoving ? Math.abs(Math.cos(this.animTime)) * 2 : 0;

    // Flowing amber scarf
    ctx.save();
    ctx.strokeStyle = this.dashTimer > 0 ? '#38bdf8' : '#f59e0b';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(centerX - this.facing * 4, drawY + 18 + bob);
    const wave1 = Math.sin(this.scarfWave) * 4;
    const wave2 = Math.cos(this.scarfWave * 1.2) * 5;
    ctx.quadraticCurveTo(
      centerX - this.facing * 14,
      drawY + 17 + wave1,
      centerX - this.facing * 22,
      drawY + 21 + wave2
    );
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#451a03';
    if (!this.onGround) {
      ctx.fillRect(centerX - 9, drawY + 35, 7, 10);
      ctx.fillRect(centerX + 2, drawY + 32, 7, 10);
    } else {
      ctx.fillRect(centerX - 9 + stride, drawY + 36, 7, 10);
      ctx.fillRect(centerX + 2 - stride, drawY + 36, 7, 10);
    }

    ctx.fillStyle = '#1e3a8a';
    ctx.beginPath();
    ctx.roundRect(drawX + 5, drawY + 17 + bob, 20, 21, 5);
    ctx.fill();

    ctx.fillStyle = '#92400e';
    ctx.fillRect(drawX + 5, drawY + 30 + bob, 20, 4);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(centerX - 2, drawY + 30 + bob, 4, 4);

    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath();
    ctx.roundRect(drawX + 4, drawY + 1 + bob, 22, 18, [10, 10, 5, 5]);
    ctx.fill();

    const faceX = this.facing === 1 ? drawX + 12 : drawX + 5;
    ctx.fillStyle = '#fed7aa';
    ctx.beginPath();
    ctx.roundRect(faceX, drawY + 6 + bob, 13, 10, 4);
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    const eyeX = this.facing === 1 ? faceX + 8 : faceX + 3;
    ctx.fillRect(eyeX, drawY + 9 + bob, 3, 4);

    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(drawX + 5, drawY + 16 + bob, 20, 4);
  }
}
