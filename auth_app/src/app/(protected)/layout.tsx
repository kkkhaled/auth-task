import type { ReactNode } from 'react';
import { AuthGuard } from '@/core/guards/AuthGuard';

export default function ProtectedLayout({ children }: { children: ReactNode }) {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <AuthGuard>{children}</AuthGuard>
    </main>
  );
}
