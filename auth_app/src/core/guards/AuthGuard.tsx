'use client';

import { useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { FullPageSpinner } from '@/components/ui/Spinner';
import { useAppSelector } from '@/core/store/hooks';

/**
 * Only renders its children for a signed-in user, otherwise redirects to /signin.
 * Navigation/UX only: the backend enforces authorization on every request.
 */
export function AuthGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { isInitialized, isAuthenticated } = useAppSelector((state) => state.auth);

  useEffect(() => {
    if (isInitialized && !isAuthenticated) router.replace('/signin');
  }, [isInitialized, isAuthenticated, router]);

  // Wait for the session check to avoid flashing protected content or redirecting too early.
  if (!isInitialized || !isAuthenticated) return <FullPageSpinner />;
  return children;
}
