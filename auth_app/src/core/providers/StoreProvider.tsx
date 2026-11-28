'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { Provider } from 'react-redux';
import { setupInterceptors } from '@/core/api/interceptor';
import { makeStore } from '@/core/store/store';
import { getCurrentUser } from '@/modules/auth/store/auth.thunks';

export function StoreProvider({ children }: { children: ReactNode }) {
  const [store] = useState(makeStore);

  useEffect(() => {
    const removeInterceptors = setupInterceptors(store);
    // Restore the session on load / reload from the HttpOnly cookies.
    store.dispatch(getCurrentUser());
    return removeInterceptors;
  }, [store]);

  return <Provider store={store}>{children}</Provider>;
}
