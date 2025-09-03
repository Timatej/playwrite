// All comments should be in English.
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { customAlphabet } from 'nanoid';

const nanoid = customAlphabet('0123456789abcdefghijklmnopqrstuvwxyz', 12);

export async function POST() {
  const id = nanoid();
  await prisma.room.create({ data: { id, slotMinutes: 30 } });
  return NextResponse.json({ roomId: id });
}

