import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Award,
  Clock,
  Flame,
  Gauge,
  Heart,
  Hourglass,
  Layers,
  Magnet,
  Pause,
  Shield,
  Sparkles,
  Square,
  Star,
  Sword,
  Video,
  Volume2,
  VolumeX,
  Wind,
  Zap,
} from 'lucide-react';
import { HERO_SKINS } from '../game3d/models';
import type { HeroSkinId, HudSnapshot, RankGrade, VirtualInputState } from '../game3d/types';

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

const RANK_COLOR: Record<RankGrade, string> = {
  S: 'text-amber-300',
  A: 'text-sky-300',
  B: 'text-emerald-300',
  C: 'text-slate-200',
};

const SPEED_TAG = {
  normal: '1.0x',
  fast: '1.3x',
  turbo: '1.6x',
} as const;

interface GameOverlayHUDProps {
  hud: HudSnapshot;
  onTogglePause: () => void;
  onToggleMute: () => void;
  onToggleDimension: () => void;
  onTriggerChrono: () => void;
  onToggleRecording: () => void;
  onStopDemo: () => void;
  onVirtualInput: (action: keyof VirtualInputState, active: boolean) => void;
}

function HeroAvatarSVG({ skinId }: { skinId: HeroSkinId }) {
  const skin = HERO_SKINS.find((s) => s.id === skinId) ?? HERO_SKINS[0];
  return (
    <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
      <circle cx="32" cy="32" r="32" fill="#0f172a" />
      <circle cx="32" cy="32" r="30" fill={skin.accentHex} opacity="0.28" />
      <path d="M12 62 C14 45 50 45 52 62 Z" fill={skin.swatchHex} />
      <rect x="29" y="48" width="6" height="14" fill={skin.accentHex} />
      <circle cx="32" cy="31" r="15" fill="#f6c59c" />
      <path d="M16 29 C16 14 48 14 48 29 L45 22 L38 25 L32 17 L25 25 L19 22 Z" fill="#2a1810" />
      <path d="M20 19 L26 9 L32 15 L39 8 L44 19 Z" fill="#2a1810" />
      <circle cx="26" cy="32" r="2.3" fill="#0f172a" />
      <circle cx="38" cy="32" r="2.3" fill="#0f172a" />
      <path d="M27 39 Q32 42 37 39" stroke="#9a3412" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function Minimap({ hud }: { hud: HudSnapshot }) {
  const { minimap, dimension } = hud;
  const size = 112;
  const half = size / 2;
  const scale = 1.65;

  return (
    <div className="relative w-20 h-20 sm:w-28 sm:h-28 rounded-full border-2 border-slate-200/80 bg-slate-900/85 overflow-hidden shadow-lg">
      <span className="absolute top-1 left-1/2 -translate-x-1/2 text-[10px] font-bold text-white z-10 leading-none">
        N
      </span>
      <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-full">
        {/* Islands relative to player position */}
        {minimap.islands.map((isl, idx) => {
          if (isl.kind === 'phase4d' && isl.phaseGroup !== dimension) return null;
          const rx = half + (isl.x - minimap.playerX) * scale;
          const rz = half + (isl.z - minimap.playerZ) * scale;
          const rw = isl.w * scale;
          const rd = isl.d * scale;
          const fill =
            isl.kind === 'bridge'
              ? '#b45309'
              : isl.kind === 'phase4d'
                ? '#38bdf8'
                : isl.kind === 'crumble'
                  ? '#f97316'
                  : isl.kind === 'conveyor'
                    ? '#f59e0b'
                    : isl.kind === 'pulse'
                      ? '#a855f7'
                      : '#22c55e';
          return (
            <rect
              key={idx}
              x={rx - rw / 2}
              y={rz - rd / 2}
              width={rw}
              height={rd}
              rx={2}
              fill={fill}
              opacity={0.85}
            />
          );
        })}

        {/* Collectible Stars */}
        {minimap.stars.map((s, idx) => {
          if (s.collected) return null;
          const sx = half + (s.x - minimap.playerX) * scale;
          const sz = half + (s.z - minimap.playerZ) * scale;
          return <circle key={idx} cx={sx} cy={sz} r={3.2} fill="#fde047" />;
        })}

        {/* Enemies */}
        {minimap.enemies.map((e, idx) => {
          if (!e.alive) return null;
          const ex = half + (e.x - minimap.playerX) * scale;
          const ez = half + (e.z - minimap.playerZ) * scale;
          return (
            <circle
              key={idx}
              cx={ex}
              cy={ez}
              r={e.isBoss ? 4.2 : 2.5}
              fill={e.isBoss ? '#c084fc' : '#f43f5e'}
            />
          );
        })}

        {/* Castle Goal */}
        <rect
          x={half + (minimap.castleX - minimap.playerX) * scale - 4}
          y={half + (minimap.castleZ - minimap.playerZ) * scale - 4}
          width={8}
          height={8}
          fill="#f59e0b"
          stroke="#ffffff"
          strokeWidth={1}
        />

        {/* Center Player Arrow */}
        <g transform={`translate(${half}, ${half}) rotate(${(-minimap.playerYaw * 180) / Math.PI})`}>
          <polygon points="0,-6 4.5,5 0,2.5 -4.5,5" fill="#ef4444" stroke="#ffffff" strokeWidth={1} />
        </g>
      </svg>
    </div>
  );
}

type PadDirs = {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
};

const EMPTY_PAD: PadDirs = {
  forward: false,
  backward: false,
  left: false,
  right: false,
};

function LeftThumbDPad({
  isPlaying,
  onVirtualInput,
}: {
  isPlaying: boolean;
  onVirtualInput: (action: keyof VirtualInputState, active: boolean) => void;
}) {
  const padRef = useRef<HTMLDivElement | null>(null);
  const activePointerId = useRef<number | null>(null);
  const dirsRef = useRef<PadDirs>(EMPTY_PAD);
  const [dirs, setDirs] = useState<PadDirs>(EMPTY_PAD);

  const applyDirs = useCallback(
    (next: PadDirs) => {
      const prev = dirsRef.current;
      if (prev.forward !== next.forward) onVirtualInput('forward', next.forward);
      if (prev.backward !== next.backward) onVirtualInput('backward', next.backward);
      if (prev.left !== next.left) onVirtualInput('left', next.left);
      if (prev.right !== next.right) onVirtualInput('right', next.right);
      if (
        prev.forward !== next.forward ||
        prev.backward !== next.backward ||
        prev.left !== next.left ||
        prev.right !== next.right
      ) {
        dirsRef.current = next;
        setDirs(next);
      }
    },
    [onVirtualInput]
  );

  const resetPad = useCallback(() => {
    activePointerId.current = null;
    applyDirs(EMPTY_PAD);
  }, [applyDirs]);

  useEffect(() => {
    if (!isPlaying) resetPad();
  }, [isPlaying, resetPad]);

  const updateFromPointer = useCallback(
    (clientX: number, clientY: number) => {
      const el = padRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const nx = (clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      const ny = (clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
      const dist = Math.hypot(nx, ny);

      if (dist < 0.16) {
        applyDirs(EMPTY_PAD);
        return;
      }

      let forward = ny < -0.22;
      let backward = ny > 0.22;
      let left = nx < -0.22;
      let right = nx > 0.22;

      if (!forward && !backward && !left && !right) {
        if (Math.abs(nx) >= Math.abs(ny)) {
          left = nx < 0;
          right = nx > 0;
        } else {
          forward = ny < 0;
          backward = ny > 0;
        }
      }

      applyDirs({ forward, backward, left, right });
    },
    [applyDirs]
  );

  const anyActive = dirs.forward || dirs.backward || dirs.left || dirs.right;
  const nubX = (dirs.right ? 1 : 0) - (dirs.left ? 1 : 0);
  const nubY = (dirs.backward ? 1 : 0) - (dirs.forward ? 1 : 0);

  const keyStyle = (active: boolean, shape: string) =>
    `${shape} flex items-center justify-center border transition-all duration-75 select-none pointer-events-none ${
      active
        ? 'bg-gradient-to-br from-sky-400/90 to-cyan-500/85 border-sky-200 text-slate-950 shadow-[0_0_16px_rgba(56,189,248,0.65)] scale-95'
        : 'bg-slate-800/70 border-white/20 text-slate-100 shadow-[inset_0_1px_1px_rgba(255,255,255,0.16)]'
    }`;

  return (
    <div
      ref={padRef}
      role="group"
      aria-label="Left Thumb D-Pad"
      onPointerDown={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (activePointerId.current !== null && activePointerId.current !== e.pointerId) return;
        activePointerId.current = e.pointerId;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore capture errors on synthetic pointers
        }
        updateFromPointer(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (activePointerId.current !== e.pointerId) return;
        e.preventDefault();
        updateFromPointer(e.clientX, e.clientY);
      }}
      onPointerUp={(e) => {
        if (activePointerId.current !== e.pointerId) return;
        resetPad();
      }}
      onPointerCancel={(e) => {
        if (activePointerId.current !== e.pointerId) return;
        resetPad();
      }}
      onLostPointerCapture={() => {
        if (activePointerId.current !== null) resetPad();
      }}
      className={`pointer-events-auto relative w-32 h-32 sm:w-40 sm:h-40 rounded-full p-2 sm:p-2.5 bg-slate-950/60 backdrop-blur-md border-2 transition-all duration-150 cursor-pointer select-none touch-none ${
        anyActive
          ? 'border-sky-300/75 shadow-[0_12px_32px_rgba(0,0,0,0.6),0_0_24px_rgba(56,189,248,0.28),inset_0_1px_1px_rgba(255,255,255,0.25)]'
          : 'border-white/25 shadow-[0_12px_30px_rgba(0,0,0,0.55),inset_0_1px_1px_rgba(255,255,255,0.2)]'
      }`}
    >
      {/* Subtle outer bevel ring */}
      <div className="pointer-events-none absolute inset-1.5 rounded-full border border-white/10" />

      <div className="relative grid grid-cols-3 grid-rows-3 gap-1 sm:gap-1.5 w-full h-full">
        {/* Top-Left Diagonal Indicator */}
        <div className="flex items-end justify-end p-1 pointer-events-none">
          <span
            className={`w-1.5 h-1.5 rounded-full transition-opacity ${
              dirs.forward && dirs.left ? 'bg-sky-300 opacity-100' : 'bg-white/20 opacity-40'
            }`}
          />
        </div>

        {/* Forward */}
        <div className={keyStyle(dirs.forward, 'rounded-t-2xl rounded-b-lg')} aria-label="Move Forward">
          <ArrowUp className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
        </div>

        {/* Top-Right Diagonal Indicator */}
        <div className="flex items-end justify-start p-1 pointer-events-none">
          <span
            className={`w-1.5 h-1.5 rounded-full transition-opacity ${
              dirs.forward && dirs.right ? 'bg-sky-300 opacity-100' : 'bg-white/20 opacity-40'
            }`}
          />
        </div>

        {/* Left */}
        <div className={keyStyle(dirs.left, 'rounded-l-2xl rounded-r-lg')} aria-label="Move Left">
          <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
        </div>

        {/* Center Compass / Thumb Core */}
        <div className="rounded-full bg-slate-900/90 border border-white/20 flex items-center justify-center shadow-inner pointer-events-none">
          <div
            className={`w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full transition-transform duration-75 ${
              anyActive
                ? 'bg-gradient-to-br from-sky-300 to-amber-300 shadow-[0_0_10px_rgba(56,189,248,0.85)]'
                : 'bg-slate-600/80 border border-white/25'
            }`}
            style={{ transform: `translate(${nubX * 4}px, ${nubY * 4}px)` }}
          />
        </div>

        {/* Right */}
        <div className={keyStyle(dirs.right, 'rounded-r-2xl rounded-l-lg')} aria-label="Move Right">
          <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
        </div>

        {/* Bottom-Left Diagonal Indicator */}
        <div className="flex items-start justify-end p-1 pointer-events-none">
          <span
            className={`w-1.5 h-1.5 rounded-full transition-opacity ${
              dirs.backward && dirs.left ? 'bg-sky-300 opacity-100' : 'bg-white/20 opacity-40'
            }`}
          />
        </div>

        {/* Backward */}
        <div className={keyStyle(dirs.backward, 'rounded-b-2xl rounded-t-lg')} aria-label="Move Backward">
          <ArrowDown className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
        </div>

        {/* Bottom-Right Diagonal Indicator */}
        <div className="flex items-start justify-start p-1 pointer-events-none">
          <span
            className={`w-1.5 h-1.5 rounded-full transition-opacity ${
              dirs.backward && dirs.right ? 'bg-sky-300 opacity-100' : 'bg-white/20 opacity-40'
            }`}
          />
        </div>
      </div>
    </div>
  );
}

export function GameOverlayHUD({
  hud,
  onTogglePause,
  onToggleMute,
  onToggleDimension,
  onTriggerChrono,
  onToggleRecording,
  onStopDemo,
  onVirtualInput,
}: GameOverlayHUDProps) {
  if (hud.gameState === 'TITLE_MENU') return null;

  return (
    <div
      onContextMenu={(e) => e.preventDefault()}
      className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-2.5 sm:p-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] select-none touch-none"
    >
      {/* Top Row: Avatar + Hearts (Left) | Score + Coins + Stars (Center) | Minimap + Tools (Right) */}
      <div className="flex items-start justify-between gap-2 sm:gap-4">
        {/* Top-Left: Circular Portrait & Hearts */}
        <div className="flex items-center gap-2 sm:gap-3 pointer-events-auto min-w-0">
          <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-full border-2 border-white/90 overflow-hidden shadow-lg bg-slate-900 shrink-0">
            <HeroAvatarSVG skinId={hud.heroSkin} />
          </div>
          <div className="flex flex-col gap-1 min-w-0">
            <div className="flex items-center gap-1 sm:gap-1.5" aria-label={`Lives: ${hud.lives}`}>
              {Array.from({ length: hud.maxLives }).map((_, idx) => (
                <Heart
                  key={idx}
                  className={`w-5 h-5 sm:w-6 sm:h-6 drop-shadow ${
                    idx < hud.lives
                      ? 'text-red-500 fill-red-500'
                      : 'text-slate-900/70 fill-slate-800/70'
                  }`}
                />
              ))}
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-semibold text-white drop-shadow whitespace-nowrap truncate">
              <span className="font-mono-num text-amber-300">Lv.{hud.playerLevel}</span>
              <span className="text-slate-300">·</span>
              <span className="hidden sm:inline">{hud.heroRankTitle}</span>
              <span className="hidden sm:inline text-slate-400">·</span>
              <span>
                Stage {hud.stageId}/{hud.totalStages}
              </span>
            </div>
            <div className="text-[11px] font-medium text-sky-200 drop-shadow truncate max-w-[46vw] sm:max-w-none">
              {hud.stageName} · {hud.stageProperty}
            </div>
            <div className="flex items-center gap-2">
              <div
                className="w-24 h-1.5 rounded-full bg-slate-900/80 overflow-hidden border border-white/15"
                title="Hero XP"
              >
                <div
                  className="h-full bg-amber-400 transition-all duration-200"
                  style={{ width: `${Math.min(100, Math.max(4, Math.round(hud.xpProgress * 100)))}%` }}
                />
              </div>
              <div
                className="w-16 h-1.5 rounded-full bg-slate-900/80 overflow-hidden border border-white/15"
                title="Sprint Boost Stamina"
              >
                <div
                  className={`h-full transition-all duration-100 ${
                    hud.isSprinting ? 'bg-cyan-300' : 'bg-sky-400'
                  }`}
                  style={{ width: `${Math.max(4, hud.boostEnergy)}%` }}
                />
              </div>
            </div>
            {(hud.hasShield || hud.magnetSeconds > 0 || hud.speedSeconds > 0 || hud.chronoSeconds > 0) && (
              <div className="flex items-center gap-2.5 text-xs font-semibold drop-shadow">
                {hud.hasShield && (
                  <span className="inline-flex items-center gap-1 text-sky-300">
                    <Shield className="w-3.5 h-3.5" />
                    <span>Shield</span>
                  </span>
                )}
                {hud.magnetSeconds > 0 && (
                  <span className="inline-flex items-center gap-1 font-mono-num text-amber-300">
                    <Magnet className="w-3.5 h-3.5" />
                    <span>{hud.magnetSeconds}s</span>
                  </span>
                )}
                {hud.speedSeconds > 0 && (
                  <span className="inline-flex items-center gap-1 font-mono-num text-orange-300">
                    <Zap className="w-3.5 h-3.5" />
                    <span>{hud.speedSeconds}s</span>
                  </span>
                )}
                {hud.chronoSeconds > 0 && (
                  <span className="inline-flex items-center gap-1 font-mono-num text-purple-300">
                    <Hourglass className="w-3.5 h-3.5" />
                    <span>{hud.chronoSeconds}s</span>
                  </span>
                )}
              </div>
            )}
            <div className="flex md:hidden items-center gap-2.5 px-2.5 py-1 rounded-lg bg-slate-950/75 border border-white/15 font-mono-num text-[11px] text-white">
              <span>{hud.score} pts</span>
              <span className="text-amber-300">{hud.coins}c</span>
              <span className="text-yellow-300">
                {hud.starsCollected}/{hud.totalStars}★
              </span>
              <span className="text-sky-300">{hud.currentSpeed.toFixed(1)}m/s</span>
              <span className={`font-bold ${RANK_COLOR[hud.liveRank]}`}>{hud.liveRank}</span>
            </div>
          </div>
        </div>

        {/* Top-Center: Score, Coins, Stars, Speed & Live Rank */}
        <div className="hidden md:flex items-center gap-5 px-5 py-2 rounded-2xl bg-slate-950/70 border border-white/15 shadow-lg">
          <div className="text-center">
            <div className="text-[11px] font-medium text-slate-200 leading-none">Score</div>
            <div className="font-mono-num text-lg font-bold text-white mt-1 leading-none">
              {String(hud.score).padStart(6, '0')}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-amber-400 border-2 border-amber-200 flex items-center justify-center font-display text-xs font-bold text-amber-950">
              $
            </div>
            <div>
              <div className="text-[11px] font-medium text-slate-200 leading-none">Coins</div>
              <div className="font-mono-num text-lg font-bold text-white mt-0.5 leading-none">
                {hud.coins}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Star className="w-6 h-6 text-yellow-300 fill-yellow-400 drop-shadow" />
            <div>
              <div className="text-[11px] font-medium text-slate-200 leading-none">Stars</div>
              <div className="font-mono-num text-lg font-bold text-white mt-0.5 leading-none">
                {hud.starsCollected}/{hud.totalStars}
              </div>
            </div>
          </div>

          <div className="pl-2 border-l border-white/15 flex items-center gap-1.5">
            <Gauge className="w-4 h-4 text-sky-300" />
            <div>
              <div className="text-[11px] font-medium text-slate-200 leading-none">
                Speed ({SPEED_TAG[hud.speedMode]})
              </div>
              <div className="font-mono-num text-sm font-bold text-sky-300 mt-1 leading-none whitespace-nowrap">
                {hud.currentSpeed.toFixed(1)} m/s
              </div>
            </div>
          </div>

          <div className="pl-2 border-l border-white/15 flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-slate-300" />
            <div>
              <div className="text-[11px] font-medium text-slate-200 leading-none">Time</div>
              <div className="font-mono-num text-sm font-bold text-white mt-1 leading-none whitespace-nowrap">
                {formatTimer(hud.elapsedSeconds)}
              </div>
            </div>
          </div>

          <div className="pl-2 border-l border-white/15 flex items-center gap-1.5">
            <Award className="w-4 h-4 text-amber-300" />
            <div>
              <div className="text-[11px] font-medium text-slate-200 leading-none">Rank</div>
              <div
                className={`font-display text-base font-bold mt-0.5 leading-none ${RANK_COLOR[hud.liveRank]}`}
              >
                {hud.liveRank}
              </div>
            </div>
          </div>

          {hud.comboMultiplier > 1 && (
            <div className="pl-2 border-l border-white/15 flex items-center gap-1.5">
              <Flame className="w-5 h-5 text-orange-400" />
              <div>
                <div className="text-[11px] font-medium text-slate-200 leading-none">Combo</div>
                <div className="font-mono-num text-base font-bold text-orange-300 mt-0.5 leading-none">
                  {hud.comboMultiplier}x
                </div>
              </div>
            </div>
          )}

          {hud.hasPhasePlatforms && (
            <div className="pl-2 border-l border-white/15">
              <div className="text-[11px] font-medium text-slate-200 leading-none">4D Realm</div>
              <div
                className={`font-mono-num text-sm font-bold mt-1 leading-none whitespace-nowrap ${
                  hud.dimension === 'A' ? 'text-sky-300' : 'text-purple-300'
                }`}
              >
                {hud.dimension === 'A' ? 'Sky (A)' : 'Astral (B)'}
              </div>
            </div>
          )}
        </div>

        {/* Top-Right: Minimap, Castle Distance & Quick Buttons */}
        <div className="flex flex-col items-end gap-1.5 pointer-events-auto">
          <Minimap hud={hud} />
          <div className="px-2.5 py-1 rounded-lg bg-slate-950/75 border border-white/15 font-mono-num text-[11px] font-semibold text-amber-300 shadow">
            {hud.bossHp !== null ? 'Defeat Boss to Unlock' : `Castle: ${hud.castleDistance}m`}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleRecording}
              className={`h-9 px-2.5 rounded-full border text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                hud.isRecording
                  ? 'bg-rose-600/90 hover:bg-rose-500 border-rose-300 text-white'
                  : 'bg-slate-950/75 hover:bg-slate-900 border-white/25 text-white'
              }`}
              aria-label={hud.isRecording ? 'Stop Video Recording' : 'Record Gameplay Video'}
              title={hud.isRecording ? 'Stop & Download .webm' : 'Record Gameplay Video (.webm)'}
            >
              {hud.isRecording ? (
                <>
                  <Square className="w-3.5 h-3.5 fill-white" />
                  <span className="font-mono-num">{formatTimer(hud.recordingSeconds)}</span>
                </>
              ) : (
                <>
                  <Video className="w-3.5 h-3.5 text-rose-400" />
                  <span className="hidden sm:inline">Rec</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              className="w-9 h-9 rounded-full bg-slate-950/75 hover:bg-slate-900 border border-white/25 text-white flex items-center justify-center cursor-pointer transition-colors"
              aria-label={hud.muted ? 'Unmute Music & SFX' : 'Mute Music & SFX'}
              title={hud.muted ? 'Unmute Music & SFX' : 'Mute Music & SFX'}
            >
              {hud.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onTogglePause}
              className="w-9 h-9 rounded-full bg-slate-950/75 hover:bg-slate-900 border border-white/25 text-white flex items-center justify-center cursor-pointer transition-colors"
              aria-label="Pause"
            >
              <Pause className="w-4 h-4" />
            </button>
          </div>
          {hud.isDemoMode && (
            <button
              type="button"
              onClick={onStopDemo}
              className="px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-[11px] font-bold cursor-pointer transition-colors shadow"
            >
              Demo Auto-Play · Take Control
            </button>
          )}
        </div>
      </div>

      {/* Floating Toast Banner for Level Up / Checkpoint / Medals */}
      {hud.bannerText && (
        <div className="mx-auto px-4 py-2 rounded-xl bg-slate-950/85 border border-amber-400/60 shadow-lg flex items-center gap-2 text-xs sm:text-sm font-bold text-amber-200">
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{hud.bannerText}</span>
        </div>
      )}

      {/* Boss Bar when fighting Citadel Warden or Sky Sovereign */}
      {hud.bossHp !== null && hud.bossMaxHp !== null && (
        <div className="mx-auto w-full max-w-md px-4 py-2 rounded-xl bg-slate-950/80 border border-rose-500/50 flex items-center justify-between gap-3">
          <span className="font-display text-xs font-bold text-rose-300 whitespace-nowrap">
            {hud.stageId === hud.totalStages
              ? 'Sky Sovereign'
              : hud.stageId === 10
                ? 'Prism Warden'
                : 'Citadel Warden'}
          </span>
          <div className="flex-1 h-2.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-rose-500 transition-all duration-150"
              style={{ width: `${(hud.bossHp / hud.bossMaxHp) * 100}%` }}
            />
          </div>
          <span className="font-mono-num text-xs text-white whitespace-nowrap">
            {hud.bossHp}/{hud.bossMaxHp}
          </span>
        </div>
      )}

      {/* Bottom Row: Ergonomic Dark-Glass Left Thumb D-Pad + Right Action Cluster */}
      <div className="flex items-end justify-between gap-2 sm:gap-4">
        {/* Bottom-Left: Circular Dark-Glass Left Thumb D-Pad */}
        <LeftThumbDPad
          isPlaying={hud.gameState === 'PLAYING'}
          onVirtualInput={onVirtualInput}
        />

        {/* Center Keyboard Hint */}
        <p className="hidden lg:block px-3.5 py-1.5 rounded-full bg-slate-950/60 backdrop-blur-sm border border-white/10 text-[11px] text-slate-200 whitespace-nowrap">
          WASD Move · Shift Sprint · Hold Space Glide · J Sword · C Slam · F 4D Shift · V Chrono · M Mute
        </p>

        {/* Bottom-Right: Chrono, 4D Shift, Sprint, Slam, Sword & Jump Buttons */}
        <div className="pointer-events-auto flex flex-wrap justify-end items-end gap-1.5 sm:gap-2.5 max-w-[58vw] sm:max-w-none touch-none">
          <button
            type="button"
            onClick={onTriggerChrono}
            disabled={hud.chronoSeconds > 0 || hud.chronoCooldownSeconds > 0}
            className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full border-2 backdrop-blur-md text-xs font-bold flex flex-col items-center justify-center cursor-pointer transition-all shadow-lg touch-none ${
              hud.chronoSeconds > 0
                ? 'bg-purple-600/85 border-purple-200 text-white shadow-[0_0_16px_rgba(168,85,247,0.6)]'
                : hud.chronoCooldownSeconds > 0
                  ? 'bg-slate-950/50 border-slate-600/70 text-slate-400 cursor-not-allowed'
                  : 'bg-slate-950/60 hover:bg-purple-600/60 border-purple-300/75 text-purple-200 active:scale-95'
            }`}
            aria-label="4D Chrono Slow"
            title="4D Chrono Slow (V)"
          >
            {hud.chronoSeconds > 0 ? (
              <span className="font-mono-num text-[11px]">{hud.chronoSeconds}s</span>
            ) : hud.chronoCooldownSeconds > 0 ? (
              <span className="font-mono-num text-[11px]">{hud.chronoCooldownSeconds}s</span>
            ) : (
              <Hourglass className="w-4 h-4 sm:w-5 sm:h-5" />
            )}
          </button>

          {hud.hasPhasePlatforms && (
            <button
              type="button"
              onClick={onToggleDimension}
              className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full border-2 backdrop-blur-md text-xs font-bold flex items-center justify-center cursor-pointer transition-all active:scale-95 shadow-lg touch-none ${
                hud.dimension === 'A'
                  ? 'bg-sky-500/70 border-sky-200 text-white shadow-[0_0_14px_rgba(56,189,248,0.5)]'
                  : 'bg-purple-500/70 border-purple-200 text-white shadow-[0_0_14px_rgba(168,85,247,0.5)]'
              }`}
              aria-label="4D Dimension Shift"
            >
              <Layers className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          )}

          <button
            type="button"
            onPointerDown={() => onVirtualInput('sprintHeld', true)}
            onPointerUp={() => onVirtualInput('sprintHeld', false)}
            onPointerLeave={() => onVirtualInput('sprintHeld', false)}
            onPointerCancel={() => onVirtualInput('sprintHeld', false)}
            className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full border-2 backdrop-blur-md text-white flex items-center justify-center cursor-pointer transition-all active:scale-95 shadow-lg touch-none ${
              hud.isSprinting
                ? 'bg-emerald-500/80 border-emerald-200 shadow-[0_0_16px_rgba(16,185,129,0.6)]'
                : 'bg-slate-950/60 hover:bg-emerald-500/40 border-emerald-300/70 text-emerald-100'
            }`}
            aria-label="Sky Sprint"
          >
            <Wind className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          <button
            type="button"
            onPointerDown={() => onVirtualInput('slamPressed', true)}
            onPointerUp={() => onVirtualInput('slamPressed', false)}
            onPointerLeave={() => onVirtualInput('slamPressed', false)}
            onPointerCancel={() => onVirtualInput('slamPressed', false)}
            className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-slate-950/60 hover:bg-orange-500/45 active:bg-orange-400/75 active:scale-95 backdrop-blur-md border-2 border-orange-300/70 text-orange-100 flex items-center justify-center cursor-pointer transition-all shadow-lg touch-none"
            aria-label="Ground Slam"
          >
            <Zap className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          <button
            type="button"
            onPointerDown={() => onVirtualInput('attackPressed', true)}
            onPointerUp={() => onVirtualInput('attackPressed', false)}
            onPointerLeave={() => onVirtualInput('attackPressed', false)}
            onPointerCancel={() => onVirtualInput('attackPressed', false)}
            className="w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-slate-950/60 hover:bg-sky-500/45 active:bg-sky-400/75 active:scale-95 backdrop-blur-md border-2 border-sky-300/80 text-sky-100 flex items-center justify-center cursor-pointer transition-all shadow-lg touch-none"
            aria-label="Sword Attack"
          >
            <Sword className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>

          <button
            type="button"
            onPointerDown={() => onVirtualInput('jumpPressed', true)}
            onPointerUp={() => onVirtualInput('jumpPressed', false)}
            onPointerLeave={() => onVirtualInput('jumpPressed', false)}
            onPointerCancel={() => onVirtualInput('jumpPressed', false)}
            className="w-13 h-13 sm:w-16 sm:h-16 rounded-full bg-amber-500/30 hover:bg-amber-500/50 active:bg-amber-400/85 active:scale-95 backdrop-blur-md border-2 border-amber-300/90 text-amber-50 flex items-center justify-center cursor-pointer transition-all shadow-[0_8px_24px_rgba(245,158,11,0.3)] touch-none"
            aria-label="Jump"
          >
            <ArrowUp className="w-6 h-6 sm:w-8 sm:h-8 stroke-[2.5]" />
          </button>
        </div>
      </div>
    </div>
  );
}
