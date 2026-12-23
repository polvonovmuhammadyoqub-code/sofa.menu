import { useEffect, useRef, useState, type ReactNode } from 'react';
import { config } from './config';
import { Hall3D } from './Hall3D';
import type { HallScene } from './hall';
import type { Strings } from './i18n';
import { Icon } from './icons';

/** Kirish: eshiklar ochiladi, kamera zalga kiradi, keyin variantlar chiqadi. */
export function Welcome({ t, langs, replay, leaving, paused, onMenu, onBook, onDelivery, onAbout }: {
  t: Strings; langs: ReactNode; replay: boolean; leaving: boolean; paused: boolean; onMenu: () => void; onBook: () => void; onDelivery: () => void; onAbout: () => void;
}) {
  const [arrived, setArrived] = useState(!replay);
  const scene = useRef<HallScene | null>(null);

  useEffect(() => {
    document.documentElement.classList.add('welcoming');
    // Tarmoq sekin bo'lsa ham variantlar kutib qolmaydi
    const timer = setTimeout(() => setArrived(true), 9000);
    return () => { clearTimeout(timer); document.documentElement.classList.remove('welcoming'); };
  }, []);
  useEffect(() => { if (leaving) scene.current?.leave(); }, [leaving]);

  return (
    <section className={`welcome${arrived ? ' arrived' : ''}${leaving ? ' leaving' : ''}`} aria-label={t.welcome} inert={leaving} onClick={() => setArrived(true)}>
      <Hall3D view="inside" intro={replay} skip={arrived} paused={paused} onArrive={() => setArrived(true)} api={scene} />
      <div className="welcome-top" onClick={(e) => e.stopPropagation()}>{langs}</div>
      {!arrived && <button className="skip" onClick={() => setArrived(true)}>{t.skip}</button>}
      {arrived && (
        <div className="welcome-ui">
          <p>{t.welcome}</p>
          <h1>{config.name}</h1>
          <nav>
            <button className="cta" onClick={onMenu}><Icon name="plate" /> {t.openMenu}</button>
            <button onClick={onBook}><Icon name="calendar" /> {t.book}</button>
            <button onClick={onDelivery}><Icon name="scooter" /> {t.delivery}</button>
            {config.instagram && <a href={config.instagram} target="_blank" rel="noopener noreferrer"><Icon name="instagram" /> {t.insta}</a>}
            <button onClick={onAbout}><Icon name="home" /> {t.about}</button>
          </nav>
        </div>
      )}
    </section>
  );
}
