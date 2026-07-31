import type { Metadata } from 'next';
import './globals.css';
import { UserProvider } from './user-provider';

export const metadata: Metadata = { title: 'ESTA | Business Operating System', description: 'Enterprise operations, intelligence and finance.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl">
      <body><UserProvider>{children}</UserProvider></body>
    </html>
  );
}
