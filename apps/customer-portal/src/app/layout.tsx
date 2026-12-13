import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { toCssVariables } from '@spl/ui-tokens';
import { AuthProvider } from '@/lib/auth';
import { Nav } from '@/components/Nav';
import './globals.css';

export const metadata: Metadata = { title: 'SmartPhone Labs - Customer' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <style dangerouslySetInnerHTML={{ __html: toCssVariables() }} />
      </head>
      <body>
        <AuthProvider>
          <Nav />
          <main className="container">{children}</main>
        </AuthProvider>
      </body>
    </html>
  );
}
