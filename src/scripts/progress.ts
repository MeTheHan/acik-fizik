// Tarayıcıda (localStorage) saklanan ilerleme ve günlük çalışma serisi — hesap gerekmez.
const KEY = 'af-progress';
const STREAK_KEY = 'af-streak';

export function getProgress(): string[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}

const dayStr = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function recordActivity() {
  const today = dayStr();
  const yest = dayStr(new Date(Date.now() - 86400000));
  try {
    const raw = JSON.parse(localStorage.getItem(STREAK_KEY) || '{"count":0,"last":""}');
    if (raw.last === today) return;
    const count = raw.last === yest ? (raw.count || 0) + 1 : 1;
    localStorage.setItem(STREAK_KEY, JSON.stringify({ count, last: today }));
  } catch {
    localStorage.setItem(STREAK_KEY, JSON.stringify({ count: 1, last: today }));
  }
}

export function getStreak(): number {
  try {
    const raw = JSON.parse(localStorage.getItem(STREAK_KEY) || '{"count":0,"last":""}');
    const today = dayStr();
    const yest = dayStr(new Date(Date.now() - 86400000));
    return raw.last === today || raw.last === yest ? raw.count || 0 : 0;
  } catch {
    return 0;
  }
}

export function toggleLesson(id: string) {
  const set = new Set(getProgress());
  if (set.has(id)) {
    set.delete(id);
  } else {
    set.add(id);
    recordActivity();
  }
  localStorage.setItem(KEY, JSON.stringify([...set]));
}

export function resetProgress() {
  localStorage.removeItem(KEY);
  localStorage.removeItem(STREAK_KEY);
}
