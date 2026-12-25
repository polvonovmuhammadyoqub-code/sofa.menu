import { useMemo, useRef, useState, type FormEvent } from 'react';
import { config, halls, type HallId } from './config';
import { normalizePhone, normalizeTelegram, validEmail, validName } from './contact';
import { Hall3D } from './Hall3D';
import type { Strings } from './i18n';
import type { Lang } from './menu';
import { ContactFields, ExtraContactFields, Field, Result, useContact, useRequest } from './request';
import { Sheet, Stepper } from './ui';

const cfg = config.booking;
const minutes = (s: string) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3));
const clock = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
/** O'zbekiston vaqti doim UTC+5; Date faqat hisob uchun UTC sifatida ishlatiladi. */
const tashkentNow = () => new Date(Date.now() + 5 * 3600_000);
const weekdays: Record<Lang, string[]> = { uz: ['Yak', 'Du', 'Se', 'Chor', 'Pay', 'Ju', 'Sha'], ru: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'], en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] };

const slotsFor = (date: string) => {
  const now = tashkentNow(), today = now.toISOString().slice(0, 10) === date;
  const from = today ? now.getUTCHours() * 60 + now.getUTCMinutes() + cfg.leadMinutes : 0;
  const out: string[] = [];
  for (let m = minutes(cfg.open); m <= minutes(cfg.lastSlot); m += cfg.stepMinutes) if (m >= from) out.push(clock(m));
  return out;
};

export function Booking({ lang, t, hall: first, onClose }: { lang: Lang; t: Strings; hall: HallId; onClose: () => void }) {
  const days = useMemo(() => Array.from({ length: cfg.days }, (_, i) => new Date(tashkentNow().getTime() + i * 86400_000).toISOString().slice(0, 10)), []);
  const [hall, setHall] = useState<HallId>(first);
  const [date, setDate] = useState(() => (slotsFor(days[0]).length ? days[0] : days[1]));
  const [time, setTime] = useState('');
  const [guestsRaw, setGuests] = useState(2);
  const maxGuests = cfg.maxGuests[hall], guests = Math.min(guestsRaw, maxGuests);
  const opened = useRef(Date.now());
  const trap = useRef<HTMLInputElement>(null);
  const [note, setNote] = useState('');
  const [contact, setContact] = useContact();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { state, send, reset } = useRequest();
  const slots = slotsFor(date);
  const chosen = slots.includes(time) ? time : '';
  const human = date.split('-').reverse().join('.');
  const telegram = contact.sameTelegram ? normalizePhone(contact.phone) : normalizeTelegram(contact.telegram);
  const text = `${config.name}: ${t.book}\n${t.hall}: ${halls.find((h) => h.id === hall)!.name[lang]}\n${t.day}: ${human}, ${chosen}\n${t.guests}: ${guests}\n${contact.name}, ${normalizePhone(contact.phone) ?? contact.phone}\nTelegram: ${telegram ?? ''}${note ? `\n${note}` : ''}`;

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    const phone = normalizePhone(contact.phone), errs: Record<string, string> = {};
    if (!chosen) errs.time = t.errTime;
    if (!validName(contact.name)) errs.name = t.errName;
    if (!phone) errs.phone = t.errPhone;
    if (!telegram && !(contact.sameTelegram && !phone)) errs.telegram = t.errTelegram;
    const email = contact.email.trim();
    if (email && !validEmail(email)) errs.email = t.errEmail;
    setErrors(errs);
    if (Object.keys(errs).length) {
      requestAnimationFrame(() => document.querySelector('.booking [aria-invalid], .booking .slots-error')?.scrollIntoView({ block: 'center', behavior: 'smooth' }));
      return;
    }
    void send({ kind: 'booking', hall, date, time: chosen, guests, name: contact.name.trim(), phone, telegram, email, note: note.trim() }, { spent: Date.now() - opened.current, extra: trap.current?.value ?? '' });
  };

  return (
    <Sheet className="booking" label={t.book} onClose={onClose} t={t}>
      <div className="booking-view"><Hall3D view={hall} /><span>{t.sketch}</span></div>
      {state.step === 'sent' || state.step === 'failed' ? <Result state={state} text={text} t={t} retry={() => { reset(); submit(); }} close={onClose} /> : (
        <form onSubmit={submit} onChange={() => setErrors({})} noValidate>
          <h2>{t.book}</h2>
          <fieldset><legend>{t.hall}</legend><div className="chips">{halls.map((h) => <button type="button" key={h.id} aria-pressed={h.id === hall} onClick={() => setHall(h.id)}>{h.name[lang]}</button>)}</div></fieldset>
          <fieldset><legend>{t.day}</legend><div className="chips days">{days.map((d, i) => (
            <button type="button" key={d} aria-pressed={d === date} onClick={() => setDate(d)}><small>{i === 0 ? t.today : i === 1 ? t.tomorrow : weekdays[lang][new Date(d).getUTCDay()]}</small>{d.slice(8)}.{d.slice(5, 7)}</button>
          ))}</div></fieldset>
          <fieldset><legend>{t.time}</legend>
            {slots.length ? <div className="chips slots">{slots.map((s) => <button type="button" key={s} aria-pressed={s === chosen} onClick={() => { setTime(s); setErrors(({ time: _, ...rest }) => rest); }}>{s}</button>)}</div> : <p className="muted">{t.noSlots}</p>}
            {errors.time && <em className="slots-error" role="alert">{errors.time}</em>}
          </fieldset>
          <div className="row"><span>{t.guests}</span><Stepper n={guests} set={setGuests} t={t} name={t.guests} min={1} max={maxGuests} /></div>
          <p className="muted form-note">{t.maxGuests.replace('{n}', String(maxGuests))}</p>
          <ContactFields value={contact} set={setContact} errors={errors} t={t} />
          <ExtraContactFields value={contact} set={setContact} errors={errors} t={t} />
          <Field label={t.note}>{(p) => <input {...p} maxLength={300} placeholder={t.noteBook} value={note} onChange={(e) => setNote(e.target.value)} />}</Field>
          <input ref={trap} className="trap" name="sofa_extra" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <p className="muted form-note">{t.confirmNote}</p>
          <button className="cta full" disabled={state.step === 'sending'}>{state.step === 'sending' ? `${t.sending}…` : t.sendBook}</button>
        </form>
      )}
    </Sheet>
  );
}
