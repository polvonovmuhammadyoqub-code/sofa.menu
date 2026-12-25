// Forma ham, server ham shu tekshiruvlardan foydalanadi.

/** 9 xonali mahalliy raqamga +998 qo'shadi; noto'g'ri yoki yaqqol soxta bo'lsa null. */
export function normalizePhone(raw) {
  if (typeof raw !== 'string' || raw.length > 30) return null;
  let d = raw.replace(/\D/g, '');
  if (d.length === 9) d = `998${d}`;
  if (d.startsWith('998') ? !/^998[2-9]\d{8}$/.test(d) : !/^[1-9]\d{10,14}$/.test(d)) return null;
  // 000 00 00, 777 77 77 yoki 123 45 67 kabi raqamlar
  const tail = d.slice(-7);
  return /^(\d)\1{6}$/.test(tail) || tail === '1234567' || tail === '7654321' ? null : `+${d}`;
}

/** @username, t.me havolasi yoki telefon raqami; noto'g'ri bo'lsa null. */
export function normalizeTelegram(raw) {
  if (typeof raw !== 'string') return null;
  const s = raw.trim().replace(/^(https?:\/\/)?(t|telegram)\.me\//i, '').replace(/^@/, '').replace(/\/$/, '');
  if (/^[a-z][a-z0-9_]{3,30}[a-z0-9]$/i.test(s)) return `@${s}`;
  return /^[+\d\s()-]+$/.test(s) ? normalizePhone(s) : null;
}

export const validEmail = (s) => typeof s === 'string' && s.length <= 100 && /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.]{2,}$/.test(s);
/** Ismda kamida ikkita harf bo'lsin va havola bo'lmasin */
export const validName = (s) => typeof s === 'string' && (s.match(/\p{L}/gu)?.length ?? 0) >= 2 && !/https?:|www\.|\.[a-z]{2,}\//i.test(s);
