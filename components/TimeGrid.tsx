// All comments should be in English.
"use client";
import { useEffect, useMemo, useRef, useState } from 'react';
import { generateHalfHourSlotsForDay, formatHourLabel, toUtcISOString } from '@/lib/slots';

type ParticipantRow = {
  participantId: string;
  name: string;
  color: string;
  intervals: Array<{ startIndex: number; endIndex: number }>; // half-open
};

type Props = {
  roomId: string;
};

export default function TimeGrid({ roomId }: Props) {
  const [name, setName] = useState<string | null>(null);
  const [rows, setRows] = useState<ParticipantRow[]>([]);
  const [myIntervals, setMyIntervals] = useState<Array<{ startIndex: number; endIndex: number }>>([]);
  const [participantId, setParticipantId] = useState<string | null>(null);

  const slots = useMemo(() => generateHalfHourSlotsForDay(), []);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stored = localStorage.getItem('pw_name');
    if (stored) setName(stored);
  }, []);

  useEffect(() => {
    let active = true;
    async function fetchData() {
      const res = await fetch(`/api/rooms/${roomId}/selections`);
      if (!res.ok) return;
      const data = await res.json();
      if (!active) return;
      const map = new Map<string, ParticipantRow>();
      for (const sel of data.selections as any[]) {
        const p = sel.participant;
        if (!map.has(p.id)) {
          map.set(p.id, { participantId: p.id, name: p.name, color: p.colorHex, intervals: [] });
        }
        const row = map.get(p.id)!;
        const startIndex = Math.max(0, Math.floor((new Date(sel.startUtc).getHours() * 60 + new Date(sel.startUtc).getMinutes()) / 30));
        const endIndex = Math.min(48, Math.ceil((new Date(sel.endUtc).getHours() * 60 + new Date(sel.endUtc).getMinutes()) / 30));
        row.intervals.push({ startIndex, endIndex });
      }
      setRows(Array.from(map.values()));
    }
    fetchData();
    const id = setInterval(fetchData, 4000);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, [roomId]);

  function ensureName() {
    if (name) return Promise.resolve(name);
    const n = prompt('Ваше имя');
    if (!n) return Promise.reject(new Error('Name required'));
    localStorage.setItem('pw_name', n);
    setName(n);
    return Promise.resolve(n);
  }

  function toggleSlot(index: number) {
    let intervals = [...myIntervals];
    const hit = intervals.find(it => index >= it.startIndex && index < it.endIndex);
    if (hit) {
      // Remove index from interval
      if (hit.startIndex + 1 === hit.endIndex) {
        intervals = intervals.filter(it => it !== hit);
      } else if (index === hit.startIndex) {
        hit.startIndex += 1;
      } else if (index === hit.endIndex - 1) {
        hit.endIndex -= 1;
      } else {
        const left = { startIndex: hit.startIndex, endIndex: index };
        const right = { startIndex: index + 1, endIndex: hit.endIndex };
        intervals = intervals.filter(it => it !== hit).concat([left, right]);
      }
    } else {
      // Add as new single-slot interval and merge adjacent
      intervals.push({ startIndex: index, endIndex: index + 1 });
      intervals.sort((a, b) => a.startIndex - b.startIndex);
      const merged: typeof intervals = [];
      for (const it of intervals) {
        const last = merged[merged.length - 1];
        if (last && it.startIndex <= last.endIndex) {
          last.endIndex = Math.max(last.endIndex, it.endIndex);
        } else {
          merged.push({ ...it });
        }
      }
      intervals = merged;
    }
    setMyIntervals(intervals);
  }

  async function save() {
    try {
      const n = await ensureName();
      const day = new Date();
      day.setHours(0, 0, 0, 0);
      const intervalsUtc = myIntervals.map(it => {
        const start = new Date(day.getTime() + it.startIndex * 30 * 60 * 1000);
        const end = new Date(day.getTime() + it.endIndex * 30 * 60 * 1000);
        return { startUtc: toUtcISOString(start), endUtc: toUtcISOString(end) };
      });
      const res = await fetch(`/api/rooms/${roomId}/selections`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: n, intervals: intervalsUtc, participantId: participantId ?? undefined }),
      });
      const data = await res.json();
      if (data.participantId) setParticipantId(data.participantId);
    } catch (e) {
      // noop
    }
  }

  return (
    <div className="mt-6">
      <div className="overflow-x-auto">
        <div className="min-w-[900px]">
          {/* Header row with time labels */}
          <div className="sticky top-0 z-10 grid grid-cols-[200px_repeat(48,1fr)] bg-white/80 p-2 backdrop-blur dark:bg-neutral-900/80">
            <div className="text-sm font-medium text-neutral-500">Участник</div>
            {slots.map((s) => (
              <div key={s.index} className="text-center text-xs text-neutral-500">
                {formatHourLabel(s.label)}
              </div>
            ))}
          </div>

          {/* My row (interactive) */}
          <div ref={gridRef} className="grid grid-cols-[200px_repeat(48,1fr)]">
            <div className="sticky left-0 z-10 bg-white p-2 text-sm font-medium dark:bg-neutral-900">{name ?? 'Вы'}</div>
            {slots.map((s) => {
              const active = myIntervals.some(it => s.index >= it.startIndex && s.index < it.endIndex);
              return (
                <button
                  key={s.index}
                  onClick={() => toggleSlot(s.index)}
                  className={`h-10 border border-neutral-200 text-[0px] hover:bg-brand-50 dark:border-neutral-800 ${active ? 'bg-brand-200 dark:bg-brand-700' : ''}`}
                  title={s.label}
                />
              );
            })}
          </div>

          {/* Other participants */}
          {rows.map((row) => (
            <div key={row.participantId} className="grid grid-cols-[200px_repeat(48,1fr)]">
              <div className="sticky left-0 z-10 bg-white p-2 text-sm font-medium dark:bg-neutral-900" style={{ color: row.color }}>{row.name}</div>
              {slots.map((s) => {
                const active = row.intervals.some(it => s.index >= it.startIndex && s.index < it.endIndex);
                return (
                  <div key={s.index} className={`h-10 border border-neutral-200 text-[0px] dark:border-neutral-800 ${active ? 'bg-neutral-900/10 dark:bg-neutral-50/10' : ''}`} />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 flex gap-3">
        <button onClick={save} className="inline-flex items-center rounded-md bg-brand-600 px-4 py-2 text-white hover:bg-brand-700">Сохранить</button>
        <button onClick={() => navigator.clipboard.writeText(location.href)} className="inline-flex items-center rounded-md border border-neutral-300 px-4 py-2 hover:bg-neutral-50 dark:border-neutral-700 dark:hover:bg-neutral-800">Поделиться</button>
      </div>
    </div>
  );
}

