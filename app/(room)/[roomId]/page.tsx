// All comments should be in English.
import Link from 'next/link';
import TimeGrid from '@/components/TimeGrid';

export default function RoomPage({ params }: { params: { roomId: string } }) {
  return (
    <main className="container-responsive py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Комната {params.roomId}</h1>
        <Link href="/" className="text-brand-600 hover:underline">Новая</Link>
      </div>
      <div className="mt-6 rounded-lg border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
        <TimeGrid roomId={params.roomId} />
      </div>
    </main>
  );
}

