import { useEffect, useRef, useState, type ReactNode } from 'react';
import { formatPrice, type Strings } from './i18n';
import { Icon } from './icons';

export function useStored<T>(key: string, initial: T, store: 'localStorage' | 'sessionStorage' = 'localStorage') {
  const [v, set] = useState<T>(() => {
    try { return JSON.parse(window[store].getItem(key) ?? 'null') ?? initial; } catch { return initial; }
  });
  useEffect(() => { try { window[store].setItem(key, JSON.stringify(v)); } catch { /* maxfiy rejim */ } }, [key, v, store]);
  return [v, set] as const;
}

export const Price = ({ value, t }: { value: number; t: Strings }) => <span className="price">{formatPrice(value)} <small>{t.sum}</small></span>;

export function Stepper({ n, set, t, name, min = 0, max = 99 }: { n: number; set: (n: number) => void; t: Strings; name: string; min?: number; max?: number }) {
  return (
    <div className="stepper">
      <button type="button" disabled={n <= min} onClick={() => set(n - 1)} aria-label={`${t.less}: ${name}`}><Icon name="minus" /></button>
      <output>{n}</output>
      <button type="button" disabled={n >= max} onClick={() => set(n + 1)} aria-label={`${t.more}: ${name}`}><Icon name="plus" /></button>
    </div>
  );
}

let openSheets = 0;
export function Sheet({ className, label, onClose, t, children }: { className: string; label: string; onClose: () => void; t: Strings; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const downOutside = useRef(false);
  useEffect(() => {
    const el = ref.current!;
    if (!el.open) el.showModal();
    openSheets++;
    document.documentElement.classList.add('locked');
    return () => { if (!--openSheets) document.documentElement.classList.remove('locked'); el.close(); };
  }, []);
  return (
    <dialog ref={ref} className={`sheet ${className}`} aria-label={label} onCancel={(e) => { e.preventDefault(); onClose(); }} onClose={() => { if (!ref.current?.open) onClose(); }}
      onPointerDown={(e) => { downOutside.current = e.target === ref.current; }} onClick={(e) => { if (e.target === ref.current && downOutside.current) onClose(); }}>
      <div className="sheet-body">
        <button type="button" className="round sheet-close" onClick={onClose} aria-label={t.close}><Icon name="close" /></button>
        {children}
      </div>
    </dialog>
  );
}
