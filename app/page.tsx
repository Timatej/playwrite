import { prisma } from '@/lib/prisma';
import { customAlphabet } from 'nanoid';
import { redirect } from 'next/navigation';

const nanoid = customAlphabet('0123456789abcdefghijklmnopqrstuvwxyz', 12);

export default function HomePage() {
  async function createRoomAction() {
    'use server';
    const id = nanoid();
    await prisma.room.create({ data: { id, slotMinutes: 30 } });
    redirect(`/${id}`);
  }

  return (
    <main className="container-responsive py-24">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Договоримся о времени</h1>
        <p className="mt-4 text-lg text-neutral-600 dark:text-neutral-300">Простая комната без логина. Создайте ссылку и отметьте слоты.</p>
        <form action={createRoomAction}>
          <button
            type="submit"
            className="mt-10 inline-flex items-center rounded-lg bg-brand-600 px-5 py-3 text-white shadow hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2"
          >
            Задать время
          </button>
        </form>
      </div>
    </main>
  );
}

