import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Eclipse: Between Two Worlds',
  description: 'Cooperative romantic long-form multiplayer story game for two players.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <main className="mx-auto min-h-screen max-w-5xl px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
