import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildMessage, createHandler } from '../api/telegram.js';

const now = Date.parse('2026-12-23T07:00:00Z');
const key = 'a'.repeat(24);
const booking = { kind: 'booking', hall: 'vip', date: '2026-12-24', time: '19:00', guests: 4, name: 'Test Mehmon', phone: '+998901234567', note: '' };
const order = { kind: 'delivery', mode: 'courier', items: [{ id: 'beef-ramen', n: 2 }], address: 'Test ko‘cha 1', name: 'Test Mehmon', phone: '+998901234567', note: 'piyozsiz' };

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
  assert.match(buildMessage({ ...order, mode: 'pickup', address: '' }, now), /Olib ketish/);
});
test('server javoblari', async () => {
  const ok = await call({ ...booking, key });
  assert.equal(ok.status, 200); assert.match(ok.data.reference, /^S-[0-9A-F]{6}$/); assert.equal(ok.sent.length, 1);
  assert.equal((await call({ ...booking, key }, { env: {} })).status, 503);
  assert.equal((await call({ ...booking, key }, { fail: true })).status, 502);
  assert.equal((await call({ ...booking, key }, {}, { origin: 'https://boshqa.uz' })).status, 403);
  assert.equal((await call({ ...booking, key: 'x' })).status, 400);
});
test('takror so‘rov bir marta yuboriladi, spam to‘xtatiladi', async () => {
  let n = 0;
  const handler = createHandler({ env: { TELEGRAM_BOT_TOKEN: '1:t', TELEGRAM_CHAT_ID: '5' }, now: () => now, send: async () => { n++; return { ok: true, json: async () => ({ ok: true }) }; } });
  await call({ ...order, key }, { handler }); await call({ ...order, key }, { handler });
  assert.equal(n, 1);
  let last; for (let i = 0; i < 6; i++) last = await call({ ...order, key: String(i).repeat(24) }, { handler });
  assert.equal(last.status, 429);
});
