// All comments should be in English.

export type TimeSlot = {
  index: number;
  localStart: Date;
  localEnd: Date;
  label: string; // e.g., 10:00, 10:30
};

export function startOfLocalDay(date = new Date()): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function generateHalfHourSlotsForDay(baseDate = new Date()): TimeSlot[] {
  const start = startOfLocalDay(baseDate);
  const slots: TimeSlot[] = [];
  for (let i = 0; i < 48; i++) {
    const localStart = new Date(start.getTime() + i * 30 * 60 * 1000);
    const localEnd = new Date(localStart.getTime() + 30 * 60 * 1000);
    const hh = localStart.getHours().toString().padStart(2, '0');
    const mm = localStart.getMinutes().toString().padStart(2, '0');
    slots.push({ index: i, localStart, localEnd, label: `${hh}:${mm}` });
  }
  return slots;
}

export function toUtcISOString(d: Date): string {
  return new Date(d.getTime() - d.getTimezoneOffset() * 60 * 1000).toISOString();
}

export function formatHourLabel(label: string): string {
  return label.endsWith(':00') ? label : '';
}

