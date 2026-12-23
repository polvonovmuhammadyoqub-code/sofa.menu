import { useEffect, useRef, type RefObject } from 'react';
import { config } from './config';
import type { HallScene, HallView } from './hall';

interface Props { view: HallView; intro?: boolean; skip?: boolean; paused?: boolean; onArrive?: () => void; api?: RefObject<HallScene | null> }

/** 3D zal; WebGL bo'lmasa iliq fon qoladi va sayt ishlayveradi. */
export function Hall3D({ view, intro = false, skip = false, paused = false, onArrive, api }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<HallScene | null>(null);
  const live = useRef({ view, skip, paused, onArrive });
  live.current = { view, skip, paused, onArrive };

  useEffect(() => {
    let alive = true;
    import('./hall').then(({ HallScene }) => {
      if (!alive || !canvas.current) return;
      const s = new HallScene(canvas.current, {
        view: intro ? 'outside' : live.current.view, sign: config.name,
        video: intro || live.current.view === 'main' ? './video/plov.mp4' : undefined,
        onArrive: () => alive && live.current.onArrive?.(),
      });
      scene.current = s;
      if (api) api.current = s;
      if (live.current.skip) s.skip();
      s.setPaused(live.current.paused);
    }).catch(() => alive && live.current.onArrive?.());
    return () => { alive = false; scene.current?.dispose(); scene.current = null; if (api) api.current = null; };
  }, [intro, api]);

  useEffect(() => { if (!intro) scene.current?.goTo(view); }, [view, intro]);
  useEffect(() => { if (skip) scene.current?.skip(); }, [skip]);
  useEffect(() => { scene.current?.setPaused(paused); }, [paused]);

  return <canvas ref={canvas} className="hall-canvas" aria-hidden="true" />;
}
