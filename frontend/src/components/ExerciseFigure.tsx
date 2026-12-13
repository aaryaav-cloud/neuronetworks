import { useEffect, useRef, useState } from 'react';
import { H, W, scene, type FigureDef } from '../figure/engine';
import { FIGURES } from '../figure/poses';

export interface TimerState {
  kind: 'ready' | 'hold' | 'rest' | 'switch' | 'done';
  side: number;
  running: boolean;
  started: boolean;
}

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

// Animated figure for one exercise card. Before the timer starts it plays the
// movement on a loop. Once started it follows the timer: it moves into the
// position during "Hold" and back out during "Relax", and mirrors for side 2.
export default function ExerciseFigure({
  id, name, timer, small,
}: { id: number; name: string; timer?: TimerState; small?: boolean }) {
  const def: FigureDef | undefined = FIGURES[id];
  const [p, setP] = useState(0);
  const pRef = useRef(0);
  const timerRef = useRef(timer);
  timerRef.current = timer;

  useEffect(() => {
    if (!def) return;
    const n = def.frames.length;
    if (prefersReducedMotion()) {
      setP(n - 1);
      return;
    }
    const speed = 1 / (def.move ?? 1.4);
    let last = performance.now();
    let pause = 0.6;
    let way = 1;
    let raf = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const t = timerRef.current;
      let q = pRef.current;
      const demo = !t || !t.started || t.kind === 'done';
      const paused = !!t && t.started && !t.running && t.kind !== 'done';

      if (paused) {
        // hold still
      } else if (def.mode === 'cycle' && (demo || t?.kind === 'hold')) {
        q = (q + dt * speed) % n;
      } else if (demo) {
        if (pause > 0) pause -= dt;
        else {
          q += way * dt * speed;
          if (q >= n - 1) { q = n - 1; way = -1; pause = 1.2; }
          if (q <= 0) { q = 0; way = 1; pause = 0.8; }
        }
      } else {
        const target = t?.kind === 'hold' ? n - 1 : 0;
        if (def.mode === 'cycle' && q > n - 1) q = (q + dt * speed) % n; // finish the wrap
        else if (q < target) q = Math.min(target, q + dt * speed);
        else if (q > target) q = Math.max(target, q - dt * speed);
      }

      if (q !== pRef.current) {
        pRef.current = q;
        setP(q);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [def]);

  if (!def) return null;
  const mirror = (timer?.side ?? 1) === 2;
  const shapes = scene(def, p, { ghost: true });

  return (
    <svg className={small ? 'figure figure-small' : 'figure'} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Animated figure showing the ${name} exercise`}>
      <rect x="0" y="0" width={W} height={H} rx={small ? 0 : 24} fill="#F3F8F7" />
      <g transform={mirror ? `translate(${W} 0) scale(-1 1)` : undefined}>
        {shapes.map((s, i) =>
          s.t === 'line' ? (
            <line key={i} x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} stroke={s.c} strokeWidth={s.w} strokeLinecap="round" opacity={s.o ?? 1} />
          ) : s.t === 'circle' ? (
            <circle key={i} cx={s.cx} cy={s.cy} r={s.r} fill={s.c} stroke={s.stroke} strokeWidth={s.stroke ? 1.5 : undefined} opacity={s.o ?? 1} />
          ) : (
            <rect key={i} x={s.x} y={s.y} width={s.w} height={s.h} rx={s.r ?? 0} fill={s.c} stroke={s.stroke} strokeWidth={s.stroke ? 1.5 : undefined} opacity={s.o ?? 1} />
          ),
        )}
      </g>
    </svg>
  );
}
