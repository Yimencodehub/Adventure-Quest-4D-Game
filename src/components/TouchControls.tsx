import { ArrowLeft, ArrowRight, ArrowUp, Wind } from 'lucide-react';

interface TouchControlsProps {
  dashReady: boolean;
  onInput: (action: 'left' | 'right' | 'jump' | 'dash', active: boolean) => void;
}

export function TouchControls({ dashReady, onInput }: TouchControlsProps) {
  return (
    <div className="w-full flex items-center justify-between gap-4 px-4 py-3 bg-[#141a26] border-t border-slate-800 rounded-b-xl select-none">
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onPointerDown={() => onInput('left', true)}
          onPointerUp={() => onInput('left', false)}
          onPointerLeave={() => onInput('left', false)}
          onPointerCancel={() => onInput('left', false)}
          className="w-12 h-11 inline-flex items-center justify-center bg-slate-800 active:bg-amber-400 active:text-slate-950 text-slate-100 border border-slate-700 rounded-lg transition-colors cursor-pointer"
          aria-label="Move Left"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          onPointerDown={() => onInput('right', true)}
          onPointerUp={() => onInput('right', false)}
          onPointerLeave={() => onInput('right', false)}
          onPointerCancel={() => onInput('right', false)}
          className="w-12 h-11 inline-flex items-center justify-center bg-slate-800 active:bg-amber-400 active:text-slate-950 text-slate-100 border border-slate-700 rounded-lg transition-colors cursor-pointer"
          aria-label="Move Right"
        >
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>

      <p className="hidden md:block text-xs text-slate-400">
        Move <span className="text-slate-200 font-medium">A / D</span> · Double Jump{' '}
        <span className="text-slate-200 font-medium">Space / W</span> · Dash{' '}
        <span className="text-sky-300 font-medium">Shift / K</span>
      </p>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onPointerDown={() => onInput('dash', true)}
          onPointerUp={() => onInput('dash', false)}
          disabled={!dashReady}
          className="px-4 h-11 inline-flex items-center justify-center gap-1.5 bg-sky-500 active:bg-sky-300 disabled:opacity-45 text-slate-950 font-semibold text-sm rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          aria-label="Dash"
        >
          <Wind className="w-4 h-4" />
          <span>Dash</span>
        </button>

        <button
          type="button"
          onPointerDown={() => onInput('jump', true)}
          onPointerUp={() => onInput('jump', false)}
          onPointerLeave={() => onInput('jump', false)}
          onPointerCancel={() => onInput('jump', false)}
          className="px-5 h-11 inline-flex items-center justify-center gap-2 bg-amber-500 active:bg-amber-300 text-slate-950 font-semibold text-sm rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          aria-label="Jump"
        >
          <ArrowUp className="w-4 h-4" />
          <span>Jump</span>
        </button>
      </div>
    </div>
  );
}
