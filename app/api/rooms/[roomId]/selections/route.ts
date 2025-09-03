// All comments should be in English.
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

type SelectionPayload = {
  participantId?: string;
  name?: string;
  intervals: Array<{ startUtc: string; endUtc: string }>;
};

export async function GET(_: Request, { params }: { params: { roomId: string } }) {
  const room = await prisma.room.findUnique({ where: { id: params.roomId } });
  if (!room) return NextResponse.json({ error: 'Room not found' }, { status: 404 });
  const selections = await prisma.selection.findMany({
    where: { roomId: params.roomId },
    include: { participant: true },
    orderBy: { startUtc: 'asc' },
  });
  return NextResponse.json({ room, selections });
}

export async function POST(req: Request, { params }: { params: { roomId: string } }) {
  const body = (await req.json()) as SelectionPayload;
  const room = await prisma.room.findUnique({ where: { id: params.roomId } });
  if (!room) return NextResponse.json({ error: 'Room not found' }, { status: 404 });
  if (!Array.isArray(body.intervals) || body.intervals.length === 0) {
    return NextResponse.json({ error: 'No intervals' }, { status: 400 });
  }

  let participantId = body.participantId;
  if (!participantId) {
    const name = body.name?.trim();
    if (!name) return NextResponse.json({ error: 'Name required' }, { status: 400 });
    const colorHex = '#1d98ff';
    const p = await prisma.participant.upsert({
      where: { roomId_name: { roomId: params.roomId, name } },
      update: {},
      create: { roomId: params.roomId, name, colorHex },
    });
    participantId = p.id;
  }

  // Normalize and store
  const data = body.intervals.map((it) => ({
    roomId: params.roomId,
    participantId: participantId!,
    startUtc: new Date(it.startUtc),
    endUtc: new Date(it.endUtc),
  }));

  // Remove old intervals of participant then insert new batch
  await prisma.$transaction([
    prisma.selection.deleteMany({ where: { roomId: params.roomId, participantId } }),
    prisma.selection.createMany({ data }),
  ]);

  return NextResponse.json({ ok: true, participantId });
}

