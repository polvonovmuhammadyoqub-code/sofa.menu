import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { normalizePhone, normalizeTelegram, validEmail, validName } from '../src/contact.js';

// Band qilish va yetkazib berish so'rovlarini restoranning Telegram chatiga yuboradi.
// Kerakli o'zgaruvchilar: TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID
const HALLS = { main: 'Asosiy zal', vip: 'VIP xona', banquet: 'Banket zali' };
const LIMIT = 16 * 1024;
const read = (file) => JSON.parse(readFileSync(join(process.cwd(), 'src', file), 'utf8'));
const menu = new Map(read('dishes.json').map((d) => [d.id, d]));
const rules = read('booking.json');
const DAY = 86400_000;
const minutes = (s) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3));
const money = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

const line = (v, max, min = 0) => {
  if (typeof v !== 'string') return null;
  const s = v.replace(/\s+/g, ' ').trim();
  return s.length >= min && s.length <= max ? s : null;
};
const whole = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;

export function buildMessage(body, now = Date.now()) {
  if (!body || typeof body !== 'object') return null;
  const name = line(body.name, 60, 2), note = line(body.note ?? '', 300);
  const phone = normalizePhone(body.phone);
  if (!name || !validName(name) || !phone || note === null) return null;
  const tail = [`Ism: ${name}`, `Telefon: ${phone}`, note && `Izoh: ${note}`];

  if (body.kind === 'booking') {
    const { date, time, guests } = body;
    if (!Object.hasOwn(HALLS, body.hall) || !whole(guests, 1, rules.maxGuests[body.hall])) return null;
    if (!/^\d{4}-\d\d-\d\d$/.test(date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return null;
    // Faqat formadagi vaqtlar: ish vaqti ichida, oldindan va belgilangan kunlar oralig'ida
    const m = minutes(time), from = minutes(rules.open);
    if (m < from || m > minutes(rules.lastSlot) || (m - from) % rules.stepMinutes) return null;
    const at = Date.parse(`${date}T${time}:00+05:00`), today = Math.floor((now + 5 * 3600_000) / DAY);
    // 15 daqiqa: mehmon formani to'ldirguncha ketadigan vaqt
    if (!(at >= now + (rules.leadMinutes - 15) * 60_000) || Date.parse(date) / DAY - today >= rules.days) return null;
    const telegram = normalizeTelegram(body.telegram), email = line(body.email ?? '', 100);
    if (!telegram || email === null || (email && !validEmail(email))) return null;
    tail.splice(2, 0, `Telegram: ${telegram}`, email && `Email: ${email}`);
    tail.push('\n❗️ Avval qo‘ng‘iroq qilib tasdiqlang, keyin stolni band qiling.');
    return ['📅 Stol band qilish so‘rovi', `Zal: ${HALLS[body.hall]}`, `Sana: ${date.split('-').reverse().join('.')}`, `Vaqt: ${time}`, `Mehmonlar: ${guests}`, ...tail].filter(Boolean).join('\n');
  }

  if (body.kind === 'delivery') {
    const courier = body.mode === 'courier';
    if (!courier && body.mode !== 'pickup') return null;
    const address = courier ? line(body.address, 200, 5) : '';
    if (address === null || !Array.isArray(body.items) || !body.items.length || body.items.length > 60) return null;
    let total = 0;
    const seen = new Set(), rows = [];
    for (const item of body.items) {
      // Narx mijozdan emas, menyu faylidan olinadi
      const dish = menu.get(item?.id);
      if (!dish || seen.has(dish.id) || !whole(item.n, 1, 99)) return null;
      seen.add(dish.id); total += dish.price * item.n;
      rows.push(`${item.n} × ${dish.name}: ${money(dish.price * item.n)}`);
    }
    return [courier ? '🛵 Yetkazib berish buyurtmasi' : '🥡 Olib ketish buyurtmasi', ...rows, `Jami: ${money(total)} so‘m`, body.payment === 'demo' ? '⚠️ To‘lov: DEMO, pul OLINMAGAN' : 'To‘lov: qabul qilganda', courier && `Manzil: ${address}`, ...tail].filter(Boolean).join('\n');
  }
  return null;
}

async function readBody(req) {
  if (req.body !== undefined) return typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
  let text = '';
  for await (const chunk of req) { text += chunk; if (text.length > LIMIT) throw new Error('large'); }
  return JSON.parse(text);
}

export function createHandler({ env = process.env, send = fetch, now = Date.now } = {}) {
  const rates = new Map(), done = new Map(), booked = new Map();
  const reply = (res, status, data) => {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.end(JSON.stringify(data));
  };
  const allowed = (ip) => {
    const t = now();
    for (const [k, r] of rates) if (r.until <= t) rates.delete(k);
    const r = rates.get(ip) ?? { n: 0, until: t + 60_000 };
    rates.set(ip, r);
    return ++r.n <= 5 && rates.size < 5000;
  };

  /** Bitta raqam yoki Telegramdan bir kunda yuborilgan bronlar. Xotirada turadi, server qayta ishga tushsa nolga qaytadi. */
  const recent = (id) => {
    const list = (booked.get(id) ?? []).filter((t) => t > now() - DAY);
    if (list.length) booked.set(id, list); else booked.delete(id);
    return list;
  };

  return async (req, res) => {
    if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return reply(res, 405, { ok: false, error: 'method' }); }
    const { origin, host } = req.headers;
    try { if (origin && new URL(origin).host !== host) return reply(res, 403, { ok: false, error: 'origin' }); } catch { return reply(res, 403, { ok: false, error: 'origin' }); }
    if (!String(req.headers['content-type']).startsWith('application/json')) return reply(res, 415, { ok: false, error: 'type' });
    if (Number(req.headers['content-length']) > LIMIT) return reply(res, 413, { ok: false, error: 'large' });

    let text, key, people = [];
    try {
      const body = await readBody(req);
      if (body?.kind === 'booking') {
        // Yashirin maydonni to'ldirgan yoki formani 2 soniyadan tez yuborgan robot
        if (body.extra || !(body.spent >= 2000)) return reply(res, 400, { ok: false, error: 'input' });
        people = [...new Set([normalizePhone(body.phone), normalizeTelegram(body.telegram)?.toLowerCase()])];
      }
      text = buildMessage(body, now()); key = body?.key;
    } catch { return reply(res, 400, { ok: false, error: 'input' }); }
    if (!text || typeof key !== 'string' || !/^[a-f0-9]{24}$/.test(key)) return reply(res, 400, { ok: false, error: 'input' });

    const token = env.TELEGRAM_BOT_TOKEN?.trim(), chat = env.TELEGRAM_CHAT_ID?.trim();
    if (!token || !chat) return reply(res, 503, { ok: false, error: 'unavailable' });

    const id = createHash('sha256').update(key + text).digest('hex'), reference = `S-${id.slice(0, 6).toUpperCase()}`;
    if (done.has(id)) return reply(res, 200, { ok: true, reference });
    if (people.some((p) => recent(p).length >= rules.maxPerPhone)) return reply(res, 429, { ok: false, error: 'phone' });
    if (!allowed(String(req.headers['x-vercel-forwarded-for'] ?? req.socket?.remoteAddress ?? ''))) return reply(res, 429, { ok: false, error: 'rate' });
    try {
      const r = await send(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(8000),
        body: JSON.stringify({ chat_id: chat, text: `${text}\nSo‘rov raqami: ${reference}`, link_preview_options: { is_disabled: true } }),
      });
      if (!r.ok || (await r.json())?.ok !== true) throw new Error('telegram');
    } catch { return reply(res, 502, { ok: false, error: 'delivery' }); }
    if (done.size > 2000) done.clear();
    done.set(id, true);
    if (booked.size > 5000) booked.clear();
    for (const p of people) booked.set(p, [...recent(p), now()]);
    return reply(res, 200, { ok: true, reference });
  };
}

export default createHandler();
