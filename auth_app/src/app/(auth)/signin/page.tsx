import type { Metadata } from 'next';
import { SignInForm } from '@/modules/auth/components/SignInForm';

export const metadata: Metadata = { title: 'Sign in | Auth App' };

export default function SignInPage() {
  return (
    <>
      <header className="mb-8 space-y-2 text-center">
        <h1 className="text-2xl font-bold tracking-tight">Welcome back</h1>
        <p className="text-sm text-slate-500">Sign in to your account</p>
      </header>
      <SignInForm />
    </>
  );
}
