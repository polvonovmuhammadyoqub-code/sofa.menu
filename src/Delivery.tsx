import { useState, type FormEvent } from 'react';
import { config } from './config';
import { normalizePhone, validName } from './contact';
import { formatPrice, type Strings } from './i18n';
import { dishes } from './menu';
import { ContactFields, Field, Result, useContact, useRequest } from './request';
import { Price, Sheet, useStored } from './ui';

export function Delivery({ cart, t, onClose, onMenu, onCart, onSent }: { cart: Record<string, number>; t: Strings; onClose: () => void; onMenu: () => void; onCart: () => void; onSent: () => void }) {
  const [mode, setMode] = useState<'courier' | 'pickup'>('courier');
  const [address, setAddress] = useStored('sofa-address', '', 'sessionStorage');
  const [note, setNote] = useState('');
  const [contact, setContact] = useContact();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { state, send, reset } = useRequest();
  const lines = dishes.filter((d) => cart[d.id]);
  const total = lines.reduce((s, d) => s + d.price * cart[d.id], 0);
  const text = `${config.name}: ${mode === 'courier' ? t.delivery : t.pickup}\n${lines.map((d) => `${cart[d.id]} × ${d.name}`).join('\n')}\n${t.total}: ${formatPrice(total)} ${t.sum}\n${mode === 'courier' ? `${t.address}: ${address}\n` : ''}${contact.name}, ${normalizePhone(contact.phone) ?? contact.phone}${note ? `\n${note}` : ''}`;

  const submit = async (e?: FormEvent) => {
    e?.preventDefault();
    const phone = normalizePhone(contact.phone), errs: Record<string, string> = {};
    if (!validName(contact.name)) errs.name = t.errName;
    if (!phone) errs.phone = t.errPhone;
    if (mode === 'courier' && address.trim().length < 5) errs.address = t.errAddress;
    setErrors(errs);
    if (Object.keys(errs).length) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>('.delivery [aria-invalid]')?.focus());
      return;
    }
    await send({ kind: 'delivery', mode, items: lines.map((d) => ({ id: d.id, n: cart[d.id] })), address: mode === 'courier' ? address.trim() : '', name: contact.name.trim(), phone, note: note.trim() });
  };
  const finish = () => { onSent(); onClose(); };

  return (
    <Sheet className="delivery" label={t.delivery} onClose={state.step === 'sent' ? finish : onClose} t={t}>
      {state.step === 'sent' || state.step === 'failed' ? <Result state={state} text={text} t={t} retry={() => { reset(); void submit(); }} close={finish} />
        : !lines.length ? <><h2>{t.delivery}</h2><div className="empty"><p>{t.firstPick}</p><button className="cta" onClick={onMenu}>{t.openMenu}</button></div></> : (
          <form onSubmit={submit} onChange={() => setErrors({})} noValidate>
            <h2>{t.delivery}</h2>
            <div className="chips two"><button type="button" aria-pressed={mode === 'courier'} onClick={() => setMode('courier')}>{t.courier}</button><button type="button" aria-pressed={mode === 'pickup'} onClick={() => setMode('pickup')}>{t.pickup}</button></div>
            <ul className="mini">{lines.map((d) => <li key={d.id}><span>{cart[d.id]} × {d.name}</span><span>{formatPrice(d.price * cart[d.id])}</span></li>)}</ul>
            <button type="button" className="text" onClick={onCart}>{t.editCart}</button>
            {mode === 'courier' && <Field label={t.address} error={errors.address}>{(p) => <input {...p} autoComplete="street-address" maxLength={200} placeholder={t.addressHint} value={address} onChange={(e) => setAddress(e.target.value)} />}</Field>}
            <ContactFields value={contact} set={setContact} errors={errors} t={t} />
            <Field label={t.note}>{(p) => <input {...p} maxLength={300} placeholder={t.noteOrder} value={note} onChange={(e) => setNote(e.target.value)} />}</Field>
            <p className="sum"><span>{t.total}</span><Price value={total} t={t} /></p>
            {mode === 'courier' && <p className="muted">{t.feeNote}</p>}
            <button className="cta full" disabled={state.step === 'sending'}>{state.step === 'sending' ? `${t.sending}…` : t.sendOrder}</button>
          </form>
        )}
    </Sheet>
  );
}
