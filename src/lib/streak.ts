/** Racha: días seguidos en los que se habló. Trabaja con fechas locales AAAA-MM-DD. */

export function dayKey(date: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}

export function addDays(date: Date, days: number): Date {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

/** Si hoy aún no se practica, la racha de ayer sigue viva hasta que termine el día. */
export function currentStreak(days: string[], today: Date): number {
  const set = new Set(days);
  let cursor = set.has(dayKey(today)) ? today : addDays(today, -1);
  let count = 0;
  while (set.has(dayKey(cursor))) {
    count++;
    cursor = addDays(cursor, -1);
  }
  return count;
}

/** Los siete días de la semana actual, de lunes a domingo. */
export function weekOf(today: Date): Date[] {
  const monday = addDays(today, -((today.getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}
