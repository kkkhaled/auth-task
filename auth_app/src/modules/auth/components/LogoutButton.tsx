'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { useAppDispatch, useAppSelector } from '@/core/store/hooks';
import { logout } from '../store/auth.thunks';

export function LogoutButton() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const isLoading = useAppSelector((state) => state.auth.isLoading);

  const handleLogout = async () => {
    await dispatch(logout());
    router.replace('/signin');
  };

  return (
    <Button variant="secondary" isLoading={isLoading} onClick={handleLogout}>
      Log out
    </Button>
  );
}
