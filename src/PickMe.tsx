import { useEffect, useRef, useState } from 'react';
import { formatPrice, type Strings } from './i18n';
import { Icon } from './icons';
import { dishById, dishes } from './menu';
import { minBudget, pickSet, swapLine, totalOf, type Extra, type PickedLine, type PickOptions, type Taste } from './pick';
import { Price, Sheet, Stepper } from './ui';

const tastes: Taste[] = ['meat', 'chicken', 'fish', 'meatless'];
const extras: Extra[] = ['drink', 'salad', 'dessert'];
const reel = ['ribeye-steak', 'pizza-margherita', 'beef-ramen', 'grilled-salmon', 'virgin-mojito', 'tiramisu', 'crispy-shrimp', 'chicken-caesar'];
const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
const round = (n: number) => Math.ceil(n / 10000) * 10000;
const LAST = 2;

/** Bir nechta savol berib, byudjetga mos to'plam tanlaydi. */
export function PickMe({ t, onClose, onAdd }: { t: Strings; onClose: () => void; onAdd: (lines: PickedLine[]) => void }) {
  const [step, setStep] = useState(0);
  const [o, setO] = useState<PickOptions>({ people: 2, tastes: [], extras: ['drink', 'salad'], budget: 400000 });
  const [touched, setTouched] = useState(false);
  const [set, setSet] = useState<PickedLine[] | null>(null);
  const [spinning, setSpinning] = useState(false);
  const [stuck, setStuck] = useState('');
  const timer = useRef(0);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => { title.current?.focus({ preventScroll: true }); }, [step, set, spinning]);

  const min = round(minBudget(dishes, o.people, o.tastes)), max = o.people * 450000;
  const change = (next: Partial<PickOptions>) => setO((p) => {
    const n = { ...p, ...next };
    // Mehmonlar soni o'zgarsa taklif qilingan summa ham moslashadi
    if (next.people && !touched) n.budget = next.people * 200000;
    return n;
  });
  const presets = [[t.pickSave, Math.max(min, o.people * 120000)], [t.pickMid, Math.max(min, o.people * 200000)], [t.pickRich, o.people * 350000]] as const;
  const enough = o.budget >= min;

  const run = () => {
    const next = pickSet(dishes, o, set ?? []);
    if (!next) return;
    setStuck('');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setSet(next); return; }
    setSpinning(true);
    timer.current = window.setTimeout(() => { setSet(next); setSpinning(false); }, 1500);
  };
  const total = set ? totalOf(dishes, set) : 0;

  return (
    <Sheet className="pick" label="Pick me" onClose={onClose} t={t}>
      {spinning ? (
        <div className="spin" role="status">
          <div className="drum">{reel.map((id, i) => <img key={id} src={`./dishes/${id}-sm.webp`} alt="" style={{ transform: `rotateY(${i * 45}deg) translateZ(190px)` }} />)}</div>
          <h2 ref={title} tabIndex={-1}>{t.picking}</h2>
        </div>
      ) : set ? (
        <>
          <h2 ref={title} tabIndex={-1}>{t.picked}</h2>
          <ul className="lines">{set.map((l, i) => {
            const d = dishById.get(l.id)!;
            return (
              <li key={l.id} style={{ animationDelay: `${i * 70}ms` }}>
                <img src={`./dishes/${d.id}-sm.webp`} alt="" width="64" height="64" />
                <div><strong>{l.n} × {d.name}</strong><Price value={d.price * l.n} t={t} /></div>
                <button className="round" aria-label={`${t.swap}: ${d.name}`} onClick={() => { const next = swapLine(dishes, set, l.id, o); if (next) { setSet(next); setStuck(''); } else setStuck(d.name); }}><Icon name="turn" /></button>
              </li>
            );
          })}</ul>
          {stuck && <p className="muted" role="status">{stuck}: {t.noSwap}</p>}
          <p className="muted">{o.people} {t.persons} · {t.leftOver} {formatPrice(o.budget - total)} {t.sum}</p>
          <div className="pick-total">
            <p className="sum"><span>{t.total}</span><Price value={total} t={t} /></p>
            <button className="cta full" onClick={() => onAdd(set)}><Icon name="bag" /> {t.addAll}</button>
          </div>
          <div className="cart-actions">
            <button className="ghost" onClick={run}>{t.again}</button>
            <button className="text" onClick={() => { setSet(null); setStep(0); }}>{t.changeAnswers}</button>
          </div>
        </>
      ) : (
        <>
          <div className="steps" role="img" aria-label={`${step + 1} / ${LAST + 1}`}>{[0, 1, 2].map((i) => <i key={i} className={i <= step ? 'on' : ''} />)}</div>
          <div className="q" key={step}>
            {step === 0 && <>
              <h2 ref={title} tabIndex={-1}>{t.qPeople}</h2>
              <div className="chips people">{[1, 2, 3, 4, 5, 6].map((n) => <button key={n} aria-pressed={o.people === n} onClick={() => change({ people: n })}>{n}</button>)}</div>
              <div className="row"><span>{t.otherNumber}</span><Stepper n={o.people} set={(people) => change({ people })} t={t} name={t.guests} min={1} max={30} /></div>
            </>}
            {step === 1 && <>
              <h2 ref={title} tabIndex={-1}>{t.qTaste}</h2>
              <div className="chips"><button aria-pressed={!o.tastes.length} onClick={() => change({ tastes: [] })}>{t.anyTaste}</button>{tastes.map((x) => <button key={x} aria-pressed={o.tastes.includes(x)} onClick={() => change({ tastes: toggle(o.tastes, x) })}>{t[x]}</button>)}</div>
              <h3>{t.qExtras}</h3>
              <div className="chips">{extras.map((x) => <button key={x} aria-pressed={o.extras.includes(x)} onClick={() => change({ extras: toggle(o.extras, x) })}>{t[`x_${x}`]}</button>)}</div>
            </>}
            {step === 2 && <>
              <h2 ref={title} tabIndex={-1}>{t.qBudget}</h2>
              <label className="budget"><input inputMode="numeric" aria-label={t.qBudget} value={o.budget ? formatPrice(o.budget) : ''} onChange={(e) => { setTouched(true); change({ budget: Math.min(99999999, Number(e.target.value.replace(/\D/g, ''))) }); }} /><span>{t.sum}</span></label>
              <input type="range" aria-label={t.qBudget} min={min} max={max} step={10000} value={Math.min(max, Math.max(min, o.budget))} onChange={(e) => { setTouched(true); change({ budget: Number(e.target.value) }); }} />
              <div className="chips three">{presets.map(([label, value]) => <button key={label} aria-pressed={o.budget === value} onClick={() => { setTouched(true); change({ budget: value }); }}>{label}</button>)}</div>
              <p className="muted" role="status">{enough ? `≈ ${formatPrice(Math.round(o.budget / o.people / 1000) * 1000)} ${t.sum} ${t.perPerson}` : `${t.tooLow} ${formatPrice(min)} ${t.sum}.`}</p>
            </>}
          </div>
          <div className="pick-nav">
            {step > 0 && <button className="ghost" onClick={() => setStep(step - 1)}>{t.stepBack}</button>}
            <button className="cta" disabled={step === LAST && !enough} onClick={() => (step < LAST ? setStep(step + 1) : run())}>{step < LAST ? t.stepNext : t.pickForMe}</button>
          </div>
        </>
      )}
    </Sheet>
  );
}
