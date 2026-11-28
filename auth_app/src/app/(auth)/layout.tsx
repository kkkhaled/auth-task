import type { ReactNode } from 'react';
import { GuestGuard } from '@/core/guards/GuestGuard';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl ring-1 shadow-slate-200/60 ring-slate-200 sm:p-10">
        <GuestGuard>{children}</GuestGuard>
      </div>
    </main>
  );
}
