import { useRef, useState } from 'react';
import { config } from './config';
import { normalizePhone } from './contact';
import type { Strings } from './i18n';
import { useStored } from './ui';

export const showPhone = (p: string) => p.replace(/^\+998(\d\d)(\d{3})(\d\d)(\d\d)$/, '+998 $1 $2 $3 $4');

export type SendState = { step: 'form' | 'sending' } | { step: 'failed'; limit?: boolean } | { step: 'sent'; reference: string };

/** So'rovni serverga yuboradi. Qayta urinishda bir xil kalit ketadi, shuning uchun ikki marta yozilmaydi. */
export function useRequest() {
  const [state, setState] = useState<SendState>({ step: 'form' });
  const key = useRef({ body: '', id: '' });
  const send = async (payload: Record<string, unknown>, meta: Record<string, unknown> = {}) => {
    const body = JSON.stringify(payload);
    if (key.current.body !== body) key.current = { body, id: Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, '0')).join('') };
    setState({ step: 'sending' });
    try {
      const r = await fetch('/api/telegram', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...payload, ...meta, key: key.current.id }), signal: AbortSignal.timeout(12000) });
      const data = await r.json();
      if (data?.error === 'phone') { setState({ step: 'failed', limit: true }); return false; }
      if (!r.ok || data?.ok !== true || typeof data.reference !== 'string') throw new Error();
      setState({ step: 'sent', reference: data.reference });
      return true;
    } catch {
      setState({ step: 'failed' });
      return false;
    }
  };
  return { state, send, reset: () => setState({ step: 'form' }) };
}

export interface Contact { name: string; phone: string; telegram: string; sameTelegram: boolean; email: string }
const blank: Contact = { name: '', phone: '', telegram: '', sameTelegram: false, email: '' };
export const useContact = () => {
  const [value, set] = useStored<Contact>('sofa-contact', blank, 'sessionStorage');
  return [{ ...blank, ...value }, set] as const;
};

export function ContactFields({ value, set, errors, t }: { value: Contact; set: (c: Contact) => void; errors: Record<string, string>; t: Strings }) {
  return (
    <div className="pair">
      <Field label={t.name} error={errors.name}>{(p) => <input {...p} autoComplete="name" maxLength={60} value={value.name} onChange={(e) => set({ ...value, name: e.target.value })} />}</Field>
      <Field label={t.phone} error={errors.phone}>{(p) => <input {...p} type="tel" inputMode="tel" autoComplete="tel" maxLength={20} placeholder="90 000 00 00" value={value.phone} onChange={(e) => set({ ...value, phone: e.target.value })} />}</Field>
    </div>
  );
}

/** Band qilish uchun: Telegram majburiy, email ixtiyoriy. */
export function ExtraContactFields({ value, set, errors, t }: { value: Contact; set: (c: Contact) => void; errors: Record<string, string>; t: Strings }) {
  return (
    <div className="pair">
      <div>
        <Field label={t.telegram} error={errors.telegram}>{(p) => <input {...p} autoCapitalize="none" autoCorrect="off" spellCheck={false} maxLength={60} placeholder={t.telegramHint} disabled={value.sameTelegram} value={value.sameTelegram ? (normalizePhone(value.phone) ? showPhone(normalizePhone(value.phone)!) : value.phone) : value.telegram} onChange={(e) => set({ ...value, telegram: e.target.value })} />}</Field>
        <label className="check"><input type="checkbox" checked={value.sameTelegram} onChange={(e) => set({ ...value, sameTelegram: e.target.checked })} /> {t.sameTelegram}</label>
      </div>
      <Field label={t.email} error={errors.email}>{(p) => <input {...p} type="email" inputMode="email" autoComplete="email" maxLength={100} placeholder="ism@mail.com" value={value.email} onChange={(e) => set({ ...value, email: e.target.value })} />}</Field>
    </div>
  );
}

export function Field({ label, error, children }: { label: string; error?: string; children: (p: { 'aria-invalid'?: true }) => React.ReactNode }) {
  return <label className="field"><span>{label}</span>{children(error ? { 'aria-invalid': true } : {})}{error && <em role="alert">{error}</em>}</label>;
}

export function Result({ state, text, note, t, retry, close }: { state: SendState; text: string; note?: string; t: Strings; retry: () => void; close: () => void }) {
  const [copied, setCopied] = useState(false);
  if (state.step === 'sent') return (
    <div className="result" role="status">
      <svg className="tick" viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="36" /><path d="M24 41l11 11 22-24" /></svg>
      <h2>{t.sentTitle}</h2><p>{t.sentText} <b>{state.reference}</b></p>
      {note && <p className="demo-tag">{note}</p>}
      <button className="cta full" onClick={close}>{t.ok}</button>
    </div>
  );
  return (
    <div className="result" role="alert">
      <h2>{t.failTitle}</h2><p>{state.step === 'failed' && state.limit ? t.limitText : t.failText}</p>
      <pre>{text}</pre>
      {config.phone && <p className="big-phone">{showPhone(config.phone)}</p>}
      <div className="result-actions">
        {config.phone && <a className="cta" href={`tel:${config.phone}`}>{t.call}</a>}
        {config.phone && <a className="ghost" href={`sms:${config.phone}?&body=${encodeURIComponent(text)}`}>{t.sms}</a>}
        <button className="ghost" onClick={() => navigator.clipboard?.writeText(text).then(() => setCopied(true), () => {})}>{copied ? t.copied : t.copy}</button>
        <button className="ghost" onClick={retry}>{t.retry}</button>
      </div>
    </div>
  );
}
