import type { Metadata } from 'next';
import { SignUpForm } from '@/modules/auth/components/SignUpForm';

export const metadata: Metadata = { title: 'Sign up | Auth App' };

export default function SignUpPage() {
  return (
    <>
      <header className="mb-8 space-y-2 text-center">
        <h1 className="text-2xl font-bold tracking-tight">Create an account</h1>
        <p className="text-sm text-slate-500">It only takes a minute</p>
      </header>
      <SignUpForm />
    </>
  );
}
