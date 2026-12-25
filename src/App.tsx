import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { About } from './About';
import { Booking } from './Booking';
import { config, type HallId } from './config';
import { Delivery } from './Delivery';
import { formatPrice, strings, type Strings } from './i18n';
import { Icon } from './icons';
import { Kitchen } from './Kitchen';
import { categories, dishById, dishes, type Dish, type Lang } from './menu';
import type { PickedLine } from './pick';
import { PickMe } from './PickMe';
import type { DishStage } from './stage';
import { Stage3D } from './Stage3D';
import { Price, Sheet, Stepper, useStored } from './ui';
import { Welcome } from './Welcome';

type Cart = Record<string, number>;
const heroDishes = config.heroDishes.map((id) => dishById.get(id)).filter((d): d is Dish => !!d);
const langs: Lang[] = ['uz', 'ru', 'en'];

function DishSheet({ dish, lang, t, n, set, onClose }: { dish: Dish; lang: Lang; t: Strings; n: number; set: (n: number) => void; onClose: () => void }) {
  const list = useMemo(() => [dish], [dish]);
  return (
    <Sheet className="dish-sheet" label={dish.name} onClose={onClose} t={t}>
      <div className="dish-view">
        <Stage3D dishes={list} mode="single" />
        <span className="hint"><Icon name="turn" /> {t.drag}</span>
      </div>
      <div className="dish-info">
        <h2>{dish.name}</h2>
        <p className="lead">{dish.text[lang]}</p>
        <dl>
          <div><dt>{t.weight}</dt><dd>{dish.weight}</dd></div>
          <div><dt>{t.energy}</dt><dd>≈ {dish.kcal} kcal</dd></div>
          <div className="wide"><dt>{t.ingredients}</dt><dd>{dish.ingredients[lang]}</dd></div>
        </dl>
        <div className="buy">
          <Price value={dish.price} t={t} />
          {n ? <Stepper n={n} set={set} t={t} name={dish.name} /> : <button className="cta" onClick={() => set(1)}><Icon name="plus" /> {t.add}</button>}
        </div>
      </div>
    </Sheet>
  );
}

function CartSheet({ cart, setQty, clear, table, setTable, lang, t, onClose, onDelivery }: {
  cart: Cart; setQty: (id: string, n: number) => void; clear: () => void; table: string; setTable: (v: string) => void; lang: Lang; t: Strings; onClose: () => void; onDelivery: () => void;
}) {
  const [ticket, setTicket] = useState(false);
  const lines = dishes.filter((d) => cart[d.id]);
  const total = lines.reduce((s, d) => s + d.price * cart[d.id], 0);

  if (ticket && lines.length) return (
    <Sheet className="ticket" label={t.yourOrder} onClose={onClose} t={t}>
      <p className="ticket-hint">{t.ticketHint}</p>
      <h2>{table ? `${t.table} ${table}` : t.yourOrder}</h2>
      <ul>{lines.map((d) => <li key={d.id}><b>{cart[d.id]}×</b><span>{d.name}</span><span>{formatPrice(d.price * cart[d.id])}</span></li>)}</ul>
      <p className="sum"><span>{t.total}</span><Price value={total} t={t} /></p>
      <div className="ticket-actions">
        <button onClick={() => setTicket(false)}>{t.back}</button>
        <button onClick={() => { clear(); onClose(); }}>{t.done}</button>
      </div>
    </Sheet>
  );

  return (
    <Sheet className="cart" label={t.yourOrder} onClose={onClose} t={t}>
      <h2>{t.yourOrder}</h2>
      {!lines.length ? (
        <div className="empty"><p>{t.empty}</p><button className="cta" onClick={onClose}>{t.emptyCta}</button></div>
      ) : (
        <>
          <ul className="lines">{lines.map((d) => (
            <li key={d.id}>
              <img src={`./dishes/${d.id}-sm.webp`} alt="" width="72" height="72" />
              <div><strong lang={lang}>{d.name}</strong><Price value={d.price * cart[d.id]} t={t} /></div>
              <Stepper n={cart[d.id]} set={(n) => setQty(d.id, n)} t={t} name={d.name} />
            </li>
          ))}</ul>
          <label className="table-field"><span>{t.tableNo}</span><input value={table} inputMode="numeric" maxLength={3} onChange={(e) => setTable(e.target.value.replace(/\D/g, ''))} /></label>
          <p className="sum"><span>{t.total}</span><Price value={total} t={t} /></p>
          <div className="cart-actions">
            <button className={table ? 'cta' : 'ghost'} onClick={() => setTicket(true)}>{t.show}</button>
            <button className={table ? 'ghost' : 'cta'} onClick={onDelivery}>{t.toDelivery}</button>
          </div>
        </>
      )}
    </Sheet>
  );
}

const tilt = (e: PointerEvent<HTMLElement>) => {
  if (e.pointerType !== 'mouse') return;
  const el = e.currentTarget, r = el.getBoundingClientRect();
  el.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - 0.5) * -14}deg`);
  el.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 16}deg`);
};
const untilt = (e: PointerEvent<HTMLElement>) => { e.currentTarget.style.removeProperty('--rx'); e.currentTarget.style.removeProperty('--ry'); };

function Card({ dish, n, set, open, t }: { dish: Dish; n: number; set: (n: number) => void; open: () => void; t: Strings }) {
  return (
    <article className="card" onPointerMove={tilt} onPointerLeave={untilt}>
      <div className="card-in">
        <img src={`./dishes/${dish.id}-sm.webp`} alt="" loading="lazy" width="560" height="560" />
        <h4><button className="card-open" onClick={open}>{dish.name}</button></h4>
        <div className="card-foot">
          <Price value={dish.price} t={t} />
          <button className={n ? 'add has' : 'add'} onClick={() => set(Math.min(99, n + 1))} aria-label={`${t.add}: ${dish.name}`}>{n || <Icon name="plus" />}</button>
        </div>
      </div>
    </article>
  );
}

export function App() {
  const [lang, setLang] = useStored<Lang>('sofa-lang', 'uz');
  const [cart, setCart] = useStored<Cart>('sofa-cart', {});
  const [table, setTable] = useState(() => (new URLSearchParams(location.search).get('table') ?? '').replace(/\D/g, '').slice(0, 3));
  const [hero, setHero] = useState(0);
  const [openDish, setOpenDish] = useState<Dish | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [booking, setBooking] = useState<HallId | null>(null);
  const [delivery, setDelivery] = useState(false);
  const [picking, setPicking] = useState(false);
  const [inMenu, setInMenu] = useState(false);
  const [welcome, setWelcome] = useState<'open' | 'leaving' | null>('open');
  const [replay, setReplay] = useState(true);
  const [query, setQuery] = useState('');
  const [activeCat, setActiveCat] = useState(categories[0].id);
  const [notice, setNotice] = useState('');
  const stage = useRef<DishStage | null>(null);
  const tabs = useRef<HTMLElement>(null);
  const t = strings[lang] ?? strings.uz;
  const current = heroDishes[hero];

  const setQty = useCallback((id: string, n: number) => {
    setCart((c) => { const next = { ...c }; if (n > 0) next[id] = n; else delete next[id]; return next; });
    if (n > 0) setNotice(`${dishById.get(id)?.name} × ${n}`);
  }, [setCart]);
  const count = dishes.reduce((s, d) => s + (cart[d.id] ?? 0), 0);
  const total = dishes.reduce((s, d) => s + (cart[d.id] ?? 0) * d.price, 0);

  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  // Variant tanlangach kamera zal ichiga uchadi, ostidan tanlangan bo'lim chiqadi. Video va 3D taomlar menyudan tepada
  const enter = (then?: () => void) => {
    setWelcome('leaving');
    scrollTo({ top: 0, behavior: 'instant' });
    setTimeout(() => { setWelcome(null); }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 900);
    if (then) requestAnimationFrame(() => requestAnimationFrame(then));
  };
  const scrollToId = (id: string, behavior: ScrollBehavior = 'smooth') => document.getElementById(id)?.scrollIntoView({ behavior });
  const entered = welcome === null || welcome === 'leaving';
  const sheetOpen = !!openDish || cartOpen || !!booking || delivery || picking;

  const groups = useMemo(() => {
    const plain = (s: string) => s.toLowerCase().replace(/[‘’ʻʼ'`]/g, '');
    const q = plain(query.trim());
    const hit = (d: Dish) => !q || plain([d.name, d.text[lang], d.ingredients[lang], categories.find((c) => c.id === d.category)!.name[lang]].join(' ')).includes(q);
    return categories.map((c) => ({ ...c, items: dishes.filter((d) => d.category === c.id && hit(d)) })).filter((c) => c.items.length);
  }, [query, lang]);

  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActiveCat(e.target.id.slice(4))), { rootMargin: '-25% 0px -70% 0px' });
    document.querySelectorAll('.group').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [groups, entered]);

  // Pick me tugmasi faqat menyu bo'limida ko'rinadi
  useEffect(() => {
    const el = document.getElementById('menu');
    if (!el) { setInMenu(false); return; }
    const io = new IntersectionObserver((es) => setInMenu(es[es.length - 1].isIntersecting), { rootMargin: '-45% 0px -45% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [entered]);

  const addPicked = (lines: PickedLine[]) => {
    setCart((c) => { const next = { ...c }; for (const l of lines) next[l.id] = Math.min(99, (next[l.id] ?? 0) + l.n); return next; });
    setPicking(false);
    setCartOpen(true);
  };

  useEffect(() => {
    const el = tabs.current, b = el?.querySelector<HTMLElement>('[aria-current]');
    if (el && b) el.scrollTo({ left: b.offsetLeft - el.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' });
  }, [activeCat]);

  // WebGL bo'lmasa ham taomlar almashadi
  const step = (d: number) => (stage.current ? stage.current.go(d) : setHero((hero + d + heroDishes.length) % heroDishes.length));

  const toCategory = (id: string) => {
    setQuery('');
    requestAnimationFrame(() => document.getElementById(`cat-${id}`)?.scrollIntoView());
  };

  const langNav = (
    <nav className="langs" aria-label={t.language}>
      {langs.map((l) => <button key={l} aria-pressed={l === lang} onClick={() => setLang(l)}>{l.toUpperCase()}</button>)}
    </nav>
  );

  return (
    <>
      {welcome && <Welcome t={t} langs={langNav} replay={replay} leaving={welcome === 'leaving'} paused={!!booking || delivery}
        onMenu={() => enter(() => scrollToId('menu', 'instant'))} onBook={() => setBooking('main')} onDelivery={() => setDelivery(true)} onAbout={() => enter(() => scrollToId('about', 'instant'))} />}
      {entered && <>
      <header className="top">
        <button className="round sections" onClick={() => { setReplay(false); setWelcome('open'); }} aria-label={t.sections}><Icon name="grid" /></button>
        <a className="brand" href="#top">{config.name}</a>
        {table && <span className="table-tag">{t.table} {table}</span>}
        <nav className="links" aria-label={t.sections}>
          <button onClick={() => scrollToId('menu')}>{t.menu}</button>
          <button onClick={() => scrollToId('about')}>{t.about}</button>
          <button onClick={() => setBooking('main')}>{t.book}</button>
          <button onClick={() => setDelivery(true)}>{t.delivery}</button>
        </nav>
        {langNav}
      </header>

      <main id="top">
        <section className="hero" aria-roledescription="carousel">
          <h1 aria-label={`${config.name}: ${t.menu}`}>{config.name}</h1>
          <Stage3D dishes={heroDishes} mode="ring" index={hero} onSelect={setHero} paused={sheetOpen} api={stage} />
          <div className="hero-ui">
            <div className="hero-dish" key={current.id} aria-live="polite">
              <h2>{current.name}</h2>
              <p>{current.text[lang]}</p>
            </div>
            <div className="hero-buy">
              <Price value={current.price} t={t} />
              <button className="ghost" onClick={() => setOpenDish(current)}>{t.open}</button>
              <button className="cta" onClick={() => setQty(current.id, (cart[current.id] ?? 0) + 1)}><Icon name="plus" /> {t.add}</button>
            </div>
            <div className="hero-nav">
              <button className="round" onClick={() => step(-1)} aria-label={t.prev}><Icon name="left" /></button>
              <div className="dots">{heroDishes.map((d, i) => <button key={d.id} aria-label={d.name} aria-current={i === hero || undefined} onClick={() => (stage.current ? stage.current.goTo(i) : setHero(i))} />)}</div>
              <button className="round" onClick={() => step(1)} aria-label={t.next}><Icon name="right" /></button>
            </div>
          </div>
        </section>

        <Kitchen lang={lang} t={t} onCategory={toCategory} />

        <section className="menu" id="menu" aria-labelledby="menu-title">
          <div className="wrap menu-head">
            <h2 id="menu-title">{t.menu}</h2>
            <label className="search"><Icon name="search" /><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.search} aria-label={t.search} /></label>
          </div>
          <nav className="tabs" ref={tabs} aria-label={t.menu}>
            <div>{categories.map((c) => <button key={c.id} aria-current={c.id === activeCat || undefined} onClick={() => toCategory(c.id)}>{c.name[lang]}</button>)}</div>
          </nav>
          <div className="wrap">
            {!groups.length && <p className="nothing">{t.nothing}</p>}
            {groups.map((g) => (
              <section className="group" id={`cat-${g.id}`} key={g.id}>
                <h3>{g.name[lang]}</h3>
                <div className="grid">{g.items.map((d) => <Card key={d.id} dish={d} n={cart[d.id] ?? 0} set={(n) => setQty(d.id, n)} open={() => setOpenDish(d)} t={t} />)}</div>
              </section>
            ))}
          </div>
        </section>

        <About lang={lang} t={t} paused={sheetOpen} onBook={setBooking} />
      </main>

      <footer className="wrap foot">
        <span className="brand">{config.name}</span>
        <details>
          <summary>{t.credits}</summary>
          <p>
            “<a href="https://commons.wikimedia.org/wiki/File:Cooking_Plov.webm">Cooking Plov</a>”, Lokk1y, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> (cropped, muted, re-encoded).{' '}
            <a href="https://mixkit.co/license/modal/videoFree/">Mixkit</a>: pasta, pizza, plating.
          </p>
        </details>
      </footer>
      </>}

      {count > 0 && !sheetOpen && !welcome && (
        <button className="cart-bar" aria-label={`${t.order}: ${count}, ${total} ${t.sum}`} onClick={() => setCartOpen(true)}><Icon name="bag" /><span>{t.order}</span><b key={count}>{count}</b><Price value={total} t={t} /></button>
      )}
      {inMenu && !sheetOpen && !welcome && <div className="pick-dock"><button className="pick-fab" aria-label="Pick me" onClick={() => setPicking(true)}><Icon name="spark" /><span>Pick me</span></button></div>}
      <p className="sr" role="status">{notice && `${notice} ${t.added}`}</p>

      {openDish && <DishSheet dish={openDish} lang={lang} t={t} n={cart[openDish.id] ?? 0} set={(n) => setQty(openDish.id, n)} onClose={() => setOpenDish(null)} />}
      {cartOpen && <CartSheet cart={cart} setQty={setQty} clear={() => setCart({})} table={table} setTable={setTable} lang={lang} t={t} onClose={() => setCartOpen(false)} onDelivery={() => { setCartOpen(false); setDelivery(true); }} />}
      {picking && <PickMe t={t} onClose={() => setPicking(false)} onAdd={addPicked} />}
      {booking && <Booking lang={lang} t={t} hall={booking} onClose={() => setBooking(null)} />}
      {delivery && <Delivery cart={cart} t={t} onClose={() => setDelivery(false)} onSent={() => setCart({})}
        onMenu={() => { setDelivery(false); if (welcome) enter(() => scrollToId('menu', 'instant')); else scrollToId('menu'); }}
        onCart={() => { setDelivery(false); setCartOpen(true); }} />}
    </>
  );
}
