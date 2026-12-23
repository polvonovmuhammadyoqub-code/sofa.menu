import { useEffect, useRef, useState } from 'react';
import { config, halls, type HallId } from './config';
import { Hall3D } from './Hall3D';
import type { Strings } from './i18n';
import { Icon } from './icons';
import type { Lang } from './menu';
import { showPhone } from './request';

export function About({ lang, t, paused, onBook }: { lang: Lang; t: Strings; paused: boolean; onBook: (h: HallId) => void }) {
  const [hall, setHall] = useState<HallId>('main');
  const [near, setNear] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const current = halls.find((h) => h.id === hall)!;

  useEffect(() => {
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setNear(true); io.disconnect(); } }, { rootMargin: '500px' });
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);

  return (
    <section className="about" id="about" aria-labelledby="about-title">
      <div className="wrap about-head"><h2 id="about-title">{t.aboutTitle}</h2><p>{t.aboutText}</p></div>
      <div className="about-view" ref={box}>
        {near && <Hall3D view={hall} paused={paused} />}
        <span className="sketch">{t.sketch}</span>
        <div className="about-card wrap">
          <div className="chips">{halls.map((h) => <button key={h.id} aria-pressed={h.id === hall} onClick={() => setHall(h.id)}>{h.name[lang]}</button>)}</div>
          <p key={hall}>{current.text[lang]}</p>
          <button className="cta" onClick={() => onBook(hall)}><Icon name="calendar" /> {t.bookHall}</button>
        </div>
      </div>
      <div className="wrap contacts">
        {config.address && <span>{config.address}</span>}
        {config.phone && <a href={`tel:${config.phone}`}><Icon name="phone" /> {showPhone(config.phone)}</a>}
        {config.instagram && <a href={config.instagram} target="_blank" rel="noopener noreferrer"><Icon name="instagram" /> Instagram</a>}
      </div>
    </section>
  );
}
