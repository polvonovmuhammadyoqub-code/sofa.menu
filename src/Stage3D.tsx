import { useEffect, useRef, useState, type RefObject } from 'react';
import type { DishStage, StageDish } from './stage';

interface Props {
  dishes: StageDish[];
  mode: 'ring' | 'single';
  index?: number;
  paused?: boolean;
  onSelect?: (i: number) => void;
  api?: RefObject<DishStage | null>;
}

/** WebGL sahna; WebGL bo'lmasa oddiy suratni ko'rsatadi. */
export function Stage3D({ dishes, mode, index = 0, paused = false, onSelect, api }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<DishStage | null>(null);
  const select = useRef(onSelect);
  const pausedRef = useRef(paused);
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  select.current = onSelect;
  pausedRef.current = paused;

  useEffect(() => {
    let alive = true;
    import('./stage').then(({ DishStage }) => {
      if (!alive || !canvas.current) return;
      stage.current = new DishStage(canvas.current, {
        dishes, mode,
        onSelect: (i) => select.current?.(i),
        onReady: () => alive && setState('ready'),
      });
      if (pausedRef.current) stage.current.setPaused(true);
      if (api) api.current = stage.current;
    }).catch(() => alive && setState('failed'));
    return () => {
      alive = false;
      stage.current?.dispose();
      stage.current = null;
      if (api) api.current = null;
    };
  }, [dishes, mode, api]);

  useEffect(() => { stage.current?.setPaused(paused); }, [paused]);

  return (
    <div className={`stage stage-${mode} is-${state}`}>
      {state !== 'ready' && <img src={`./dishes/${dishes[index].id}.webp`} alt="" />}
      {state !== 'failed' && <canvas ref={canvas} aria-hidden="true" />}
    </div>
  );
}
