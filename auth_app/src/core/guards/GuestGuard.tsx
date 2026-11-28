'use client';

import { useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { FullPageSpinner } from '@/components/ui/Spinner';
import { useAppSelector } from '@/core/store/hooks';

/** Only renders its children for a guest, otherwise redirects to the app. */
export function GuestGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { isInitialized, isAuthenticated } = useAppSelector((state) => state.auth);

  useEffect(() => {
    if (isInitialized && isAuthenticated) router.replace('/');
  }, [isInitialized, isAuthenticated, router]);

  if (!isInitialized || isAuthenticated) return <FullPageSpinner />;
  return children;
}
