import {
  Flame,
  Heart,
  Magnet,
  Pause,
  Play,
  RotateCcw,
  Shield,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react';
import type { HudSnapshot } from '../game/types';

interface GameHUDProps {
  hud: HudSnapshot;
  onTogglePause: () => void;
  onRestartLevel: () => void;
  onToggleMute: () => void;
}

export function GameHUD({ hud, onTogglePause, onRestartLevel, onToggleMute }: GameHUDProps) {
  const healthPct = Math.max(0, Math.min(100, (hud.health / hud.maxHealth) * 100));
  const healthStatus =
    hud.health > 50 ? 'STABLE' : hud.health > 25 ? 'CAUTION' : 'CRITICAL';
  const healthBarColor =
    hud.health > 50 ? 'bg-emerald-500' : hud.health > 25 ? 'bg-amber-500' : 'bg-rose-500';

  const mins = Math.floor(hud.elapsedSeconds / 60);
  const secs = String(hud.elapsedSeconds % 60).padStart(2, '0');
  const dashReady = hud.dashReadyPct >= 100;

  return (
    <header className="w-full flex flex-col bg-[#141a26] border-b border-slate-800 rounded-t-xl">
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-3">
        {/* Stage & Active Buffs */}
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <span className="font-display text-base font-semibold text-slate-100 whitespace-nowrap">
            Stage {hud.levelId}/{hud.totalLevels}
          </span>
          <span className="text-slate-600" aria-hidden="true">
            ·
          </span>
          <span className="text-sm text-slate-300 truncate">{hud.levelName}</span>

          {hud.checkpointReached && (
            <>
              <span className="text-slate-600" aria-hidden="true">
                ·
              </span>
              <span className="text-xs font-medium text-amber-400 whitespace-nowrap">
                Checkpoint
              </span>
            </>
          )}

          {hud.hasShield && (
            <>
              <span className="text-slate-600" aria-hidden="true">
                ·
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-sky-400 whitespace-nowrap">
                <Shield className="w-3.5 h-3.5" />
                <span>Shield</span>
              </span>
            </>
          )}

          {hud.magnetSeconds > 0 && (
            <>
              <span className="text-slate-600" aria-hidden="true">
                ·
              </span>
              <span className="inline-flex items-center gap-1 font-mono-num text-xs font-medium text-amber-300 whitespace-nowrap">
                <Magnet className="w-3.5 h-3.5" />
                <span>{hud.magnetSeconds}s</span>
              </span>
            </>
          )}
        </div>

        {/* Vital Metrics */}
        <div className="flex flex-wrap items-center gap-5">
          {/* Health Bar */}
          <div className="flex items-center gap-2.5">
            <div className="w-24 h-2.5 bg-slate-800 rounded-full overflow-hidden border border-slate-700/80">
              <div
                className={`h-full transition-all duration-150 ${healthBarColor}`}
                style={{ width: `${healthPct}%` }}
              />
            </div>
            <span className="font-mono-num text-xs text-slate-200 whitespace-nowrap">
              HP {hud.health}/{hud.maxHealth} · {healthStatus}
            </span>
          </div>

          {/* Lives */}
          <div className="flex items-center gap-1.5" aria-label={`Lives remaining: ${hud.lives}`}>
            {Array.from({ length: hud.maxLives }).map((_, idx) => (
              <Heart
                key={idx}
                className={`w-4 h-4 ${
                  idx < hud.lives ? 'text-rose-500 fill-rose-500' : 'text-slate-700'
                }`}
              />
            ))}
            <span className="font-mono-num text-xs text-slate-300 ml-0.5">{hud.lives}</span>
          </div>

          {/* Dash Meter + Combo + Coins + Score + Timer */}
          <div className="flex items-center gap-3 text-xs text-slate-300">
            <span
              className={`inline-flex items-center gap-1 font-mono-num whitespace-nowrap ${
                dashReady ? 'text-sky-400' : 'text-slate-500'
              }`}
            >
              <Wind className="w-3.5 h-3.5" />
              <span>{dashReady ? 'Dash Ready' : `Dash ${hud.dashReadyPct}%`}</span>
            </span>

            {hud.comboMultiplier > 1 && (
              <>
                <span className="text-slate-600" aria-hidden="true">
                  ·
                </span>
                <span className="inline-flex items-center gap-1 font-mono-num font-semibold text-orange-400 whitespace-nowrap">
                  <Flame className="w-3.5 h-3.5" />
                  <span>{hud.comboMultiplier}x</span>
                </span>
              </>
            )}

            <span className="text-slate-600" aria-hidden="true">
              ·
            </span>
            <span className="font-mono-num whitespace-nowrap">
              Coins {hud.coinsCollected}/{hud.totalCoins}
            </span>
            <span className="text-slate-600" aria-hidden="true">
              ·
            </span>
            <span className="font-mono-num text-amber-300 font-semibold whitespace-nowrap">
              Score {String(hud.score).padStart(5, '0')}
            </span>
            <span className="text-slate-600" aria-hidden="true">
              ·
            </span>
            <span className="font-mono-num text-slate-400 whitespace-nowrap">
              {mins}:{secs}
            </span>
          </div>
        </div>

        {/* Interactive Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleMute}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400"
            aria-label={hud.muted ? 'Unmute audio' : 'Mute audio'}
          >
            {hud.muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            <span>{hud.muted ? 'Muted' : 'Sound'}</span>
          </button>

          <button
            type="button"
            onClick={onTogglePause}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400"
          >
            {hud.gameState === 'PAUSED' ? (
              <>
                <Play className="w-3.5 h-3.5" />
                <span>Resume</span>
              </>
            ) : (
              <>
                <Pause className="w-3.5 h-3.5" />
                <span>Pause</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onRestartLevel}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restart</span>
          </button>
        </div>
      </div>

      {/* Boss Health Strip when encountering Obsidian Warden */}
      {hud.bossName && hud.bossHp !== null && hud.bossMaxHp !== null && (
        <div className="px-5 py-2 bg-[#1a1325] border-t border-rose-900/50 flex items-center justify-between gap-4">
          <span className="font-display text-xs font-semibold text-rose-300 whitespace-nowrap">
            Boss · {hud.bossName}
          </span>
          <div className="flex-1 max-w-md h-2 bg-slate-900 rounded-full overflow-hidden border border-rose-900/70">
            <div
              className="h-full bg-rose-500 transition-all duration-200"
              style={{ width: `${(hud.bossHp / hud.bossMaxHp) * 100}%` }}
            />
          </div>
          <span className="font-mono-num text-xs text-rose-200 whitespace-nowrap">
            {hud.bossHp}/{hud.bossMaxHp} HP · Stomp to break armor
          </span>
        </div>
      )}
    </header>
  );
}
