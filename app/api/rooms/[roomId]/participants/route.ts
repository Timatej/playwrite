// All comments should be in English.
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

function autoColor(name: string): string {
  // Simple deterministic color by name hash
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) | 0;
  const hue = Math.abs(hash) % 360;
  return `hsl(${hue} 70% 45%)`;
}

export async function POST(req: Request, { params }: { params: { roomId: string } }) {
  const { name } = await req.json();
  if (typeof name !== 'string' || name.trim().length < 1) {
    return NextResponse.json({ error: 'Invalid name' }, { status: 400 });
  }
  const room = await prisma.room.findUnique({ where: { id: params.roomId } });
  if (!room) return NextResponse.json({ error: 'Room not found' }, { status: 404 });
  const colorHex = autoColor(name.trim());
  const participant = await prisma.participant.upsert({
    where: { roomId_name: { roomId: params.roomId, name: name.trim() } },
    update: { colorHex },
    create: { name: name.trim(), roomId: params.roomId, colorHex },
  });
  return NextResponse.json(participant);
}

