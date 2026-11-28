import type { Metadata } from 'next';
import { LogoutButton } from '@/modules/auth/components/LogoutButton';

export const metadata: Metadata = { title: 'Home | Auth App' };

export default function HomePage() {
  return (
    <section className="w-full max-w-md space-y-6 rounded-2xl bg-white p-8 text-center shadow-xl ring-1 shadow-slate-200/60 ring-slate-200 sm:p-10">
      <h1 className="text-2xl font-bold tracking-tight">Welcome to the application.</h1>
      <LogoutButton />
    </section>
  );
}
