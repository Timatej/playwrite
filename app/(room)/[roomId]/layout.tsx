// All comments should be in English.
import type { ReactNode } from 'react';

export async function generateMetadata({ params }: { params: { roomId: string } }) {
  const base = process.env.NEXT_PUBLIC_BASE_URL || '';
  const ogUrl = `${base}/api/og/room/${params.roomId}`;
  return {
    title: `Комната ${params.roomId} — Договоримся о времени`,
    description: 'Простая совместная отметка слотов 30 минут без авторизации.',
    openGraph: {
      images: [ogUrl],
    },
    twitter: {
      card: 'summary_large_image',
      images: [ogUrl],
    },
  } as const;
}

export default function RoomLayout({ children }: { children: ReactNode }) {
  return children;
}

