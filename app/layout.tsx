import './globals.css';
import type { ReactNode } from 'react';

export const metadata = {
  title: 'Time Coordination',
  description: 'Agree on a time together without logins or ads.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru">
      <body>
        {children}
      </body>
    </html>
  );
}

