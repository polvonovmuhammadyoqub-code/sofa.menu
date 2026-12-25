import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildMessage, createHandler } from '../api/telegram.js';
import { normalizePhone, normalizeTelegram } from '../src/contact.js';

const now = Date.parse('2026-12-23T07:00:00Z');
const key = 'a'.repeat(24);
const booking = { kind: 'booking', hall: 'vip', date: '2026-12-24', time: '19:00', guests: 4, name: 'Test Mehmon', phone: '+998901112233', telegram: '@test_mehmon', email: '', note: '' };
const human = { spent: 20000, extra: '' };
const order = { kind: 'delivery', mode: 'courier', items: [{ id: 'beef-ramen', n: 2 }], address: 'Test ko‘cha 1', name: 'Test Mehmon', phone: '+998901112233', note: 'piyozsiz' };

async function call(body, opts = {}, headers = {}) {
  const sent = [];
  const handler = opts.handler ?? createHandler({ env: { TELEGRAM_BOT_TOKEN: '1:t', TELEGRAM_CHAT_ID: '5' }, now: () => now, send: async (_, r) => { sent.push(JSON.parse(r.body)); return { ok: true, json: async () => ({ ok: !opts.fail }) }; }, ...opts });
  let out = '';
  const res = { setHeader() {}, end(s) { out = s; } };
  await handler({ method: 'POST', headers: { 'content-type': 'application/json', host: 'sofa.uz', origin: 'https://sofa.uz', ...headers }, body }, res);
  return { status: res.statusCode, data: JSON.parse(out), sent };
}

test('band qilish xabari', () => {
  assert.match(buildMessage(booking, now), /VIP xona\nSana: 24\.12\.2026\nVaqt: 19:00\nMehmonlar: 4/);
  for (const bad of [{ date: '2026-12-22' }, { time: '25:00' }, { hall: 'constructor' }, { guests: 0 }, { phone: '123' }, { name: '' }]) assert.equal(buildMessage({ ...booking, ...bad }, now), null);
});
test('narx serverda hisoblanadi', () => {
  assert.match(buildMessage({ ...order, items: [{ id: 'beef-ramen', n: 2, price: 1 }] }, now), /Jami: 178 000 so‘m/);
  for (const bad of [{ items: [] }, { items: [{ id: 'yoq', n: 1 }] }, { items: [{ id: 'beef-ramen', n: -1 }] }, { address: '' }]) assert.equal(buildMessage({ ...order, ...bad }, now), null);
  assert.match(buildMessage({ ...order, payment: 'demo' }, now), /DEMO, pul OLINMAGAN/); assert.match(buildMessage({ ...order, payment: 'paid' }, now), /To‘lov: qabul qilganda/);
  assert.match(buildMessage({ ...order, mode: 'pickup', address: '' }, now), /Olib ketish/);
});
test('server javoblari', async () => {
  const ok = await call({ ...booking, ...human, key });
  assert.equal(ok.status, 200); assert.match(ok.data.reference, /^S-[0-9A-F]{6}$/); assert.equal(ok.sent.length, 1);
  assert.equal((await call({ ...booking, ...human, key }, { env: {} })).status, 503);
  assert.equal((await call({ ...booking, ...human, key }, { fail: true })).status, 502);
  assert.equal((await call({ ...booking, ...human, key }, {}, { origin: 'https://boshqa.uz' })).status, 403);
  assert.equal((await call({ ...booking, ...human, key: 'x' })).status, 400);
});
test('takror so‘rov bir marta yuboriladi, spam to‘xtatiladi', async () => {
  let n = 0;
  const handler = createHandler({ env: { TELEGRAM_BOT_TOKEN: '1:t', TELEGRAM_CHAT_ID: '5' }, now: () => now, send: async () => { n++; return { ok: true, json: async () => ({ ok: true }) }; } });
  await call({ ...order, key }, { handler }); await call({ ...order, key }, { handler });
  assert.equal(n, 1);
  let last; for (let i = 0; i < 6; i++) last = await call({ ...order, key: String(i).repeat(24) }, { handler });
  assert.equal(last.status, 429);
});

test('telefon va Telegram tekshiruvi', () => {
  assert.equal(normalizePhone('90 111 22 33'), '+998901112233'); assert.equal(normalizePhone('+7 912 345-67-89'), '+79123456789');
  for (const bad of ['', '90 111', '90 000 00 00', '90 123 45 67', '00 111 22 33', '998 90 111 22 3', '+998 90 777 77 77']) assert.equal(normalizePhone(bad), null, bad);
  assert.equal(normalizeTelegram('https://t.me/Sofa_menu'), '@Sofa_menu'); assert.equal(normalizeTelegram('90 111 22 33'), '+998901112233');
  for (const bad of ['', 'ab', '@1abcde', 'ali vali', '90 000 00 00']) assert.equal(normalizeTelegram(bad), null, bad);
});
test('band qilish: majburiy va ixtiyoriy maydonlar, vaqt va mehmon chegarasi', () => {
  assert.match(buildMessage({ ...booking, email: 'a@b.uz' }, now), /Telegram: @test_mehmon\nEmail: a@b\.uz/);
  assert.doesNotMatch(buildMessage(booking, now), /Email/); assert.ok(buildMessage({ ...booking, email: undefined }, now));
  assert.ok(buildMessage({ ...booking, hall: 'banquet', guests: 30 }, now));
  assert.ok(buildMessage({ ...booking, date: '2026-12-23', time: '12:00' }, now));
  for (const bad of [{ telegram: '' }, { email: 'xato' }, { phone: '+998900000000' }, { name: '12345' }, { name: 'www.spam.uz' }, { time: '23:00' }, { time: '19:10' }, { time: '10:30' }, { date: '2026-12-25' }, { date: '2026-12-23', time: '11:30' }, { guests: 13 }, { hall: 'banquet', guests: 31 }]) assert.equal(buildMessage({ ...booking, ...bad }, now), null, JSON.stringify(bad));
});
test('robot va bitta raqamdan ko‘p bron to‘xtatiladi', async () => {
  assert.equal((await call({ ...booking, key, spent: 20000, extra: 'spam' })).status, 400);
  assert.equal((await call({ ...booking, key, spent: 500 })).status, 400); assert.equal((await call({ ...booking, key })).status, 400);
  let t = now, n = 0;
  const handler = createHandler({ env: { TELEGRAM_BOT_TOKEN: '1:t', TELEGRAM_CHAT_ID: '5' }, now: () => t, send: async () => { n++; return { ok: true, json: async () => ({ ok: true }) }; } });
  const go = (i, over = {}) => call({ ...booking, ...human, date: '2026-12-24', key: String(i).repeat(24), ...over }, { handler });
  assert.equal((await go(1)).status, 200); assert.equal((await go(2)).status, 200);
  const third = await go(3); assert.equal(third.status, 429); assert.equal(third.data.error, 'phone');
  assert.equal((await go(4, { phone: '+998902223344' })).status, 429); assert.equal((await go(5, { phone: '+998902223344', telegram: '@boshqa_odam' })).status, 200);
  t += 25 * 3600_000; assert.equal((await go(6)).status, 200); assert.equal(n, 4);
});
