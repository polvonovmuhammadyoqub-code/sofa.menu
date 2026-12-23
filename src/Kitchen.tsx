import { useCallback, useEffect, useRef, useState } from 'react';
import { Icon } from './icons';
import type { Strings } from './i18n';
import { categories, type Lang, type Text } from './menu';

const clips: { id: string; title: Text; category: string }[] = [
  { id: 'plov', title: { uz: 'Qozon va olov', ru: 'Казан и огонь', en: 'Cauldron and fire' }, category: 'asian' },
  { id: 'pasta', title: { uz: 'Issiq pasta', ru: 'Горячая паста', en: 'Hot pasta' }, category: 'italian' },
  { id: 'pizza', title: { uz: 'Xamir ustida sous', ru: 'Соус на тесто', en: 'Sauce on dough' }, category: 'italian' },
  { id: 'plating', title: { uz: 'So‘nggi bezak', ru: 'Последний штрих', en: 'The final touch' }, category: 'salad' },
];

/** Videolar egri devor bo'ylab turadi; o'rtadagisi ijro etiladi. */
export function Kitchen({ lang, t, onCategory }: { lang: Lang; t: Strings; onCategory: (id: string) => void }) {
  const rail = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(1);
  const [playing, setPlaying] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [inView, setInView] = useState(false);

  const layout = useCallback(() => {
    const el = rail.current;
    if (!el) return;
    const mid = el.scrollLeft + el.clientWidth / 2;
    let best = 0, dist = Infinity;
    [...el.children].forEach((c, i) => {
      const item = c as HTMLElement;
      const d = (item.offsetLeft + item.offsetWidth / 2 - mid) / item.offsetWidth;
      item.style.setProperty('--d', String(Math.max(-2, Math.min(2, d))));
      item.style.setProperty('--a', String(Math.min(2, Math.abs(d))));
      if (Math.abs(d) < dist) { dist = Math.abs(d); best = i; }
    });
    setActive(best);
  }, []);

  const goTo = (i: number, smooth = true) => {
    const el = rail.current, item = el?.children[i] as HTMLElement | undefined;
    if (el && item) el.scrollTo({ left: item.offsetLeft + item.offsetWidth / 2 - el.clientWidth / 2, behavior: smooth ? 'smooth' : 'instant' });
  };

  useEffect(() => {
    goTo(1, false);
    layout();
    const io = new IntersectionObserver((es) => setInView(es[es.length - 1].isIntersecting), { threshold: 0.25 });
    io.observe(rail.current!);
    addEventListener('resize', layout);
    return () => { io.disconnect(); removeEventListener('resize', layout); };
  }, [layout]);

  useEffect(() => {
    rail.current?.querySelectorAll('video').forEach((v, i) => {
      if (playing && inView && i === active) void v.play().catch(() => {});
      else v.pause();
    });
  }, [active, playing, inView]);

  return (
    <section className="kitchen" aria-labelledby="kitchen-title">
      <div className="wrap kitchen-head">
        <div>
          <h2 id="kitchen-title">{t.videoTitle}</h2>
          <p>{t.videoText}</p>
        </div>
        <button className="round" onClick={() => setPlaying(!playing)} aria-label={playing ? t.pause : t.play}><Icon name={playing ? 'pause' : 'play'} /></button>
      </div>
      <div className="rail" ref={rail} onScroll={layout}>
        {clips.map((c, i) => (
          <figure key={c.id} className={i === active ? 'clip on' : 'clip'} onClick={() => i !== active && goTo(i)}>
            <video src={`./video/${c.id}.mp4`} poster={`./video/${c.id}.webp`} muted loop playsInline preload="none" />
            <figcaption>
              <strong>{c.title[lang]}</strong>
              <button onFocus={() => goTo(i)} onClick={(e) => { if (i === active) { e.stopPropagation(); onCategory(c.category); } }}>
                {categories.find((k) => k.id === c.category)!.name[lang]} <Icon name="right" />
              </button>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
