'use client';

import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/core/store/hooks';
import {
  dismissNotification,
  type Notification,
  type NotificationType,
} from './notifications.slice';

/** Errors stay a little longer, since they usually ask the user to do something. */
const DURATION_MS: Record<NotificationType, number> = {
  success: 4000,
  info: 5000,
  error: 6000,
};

const STYLES: Record<NotificationType, { box: string; icon: string; path: string }> = {
  success: {
    box: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    icon: 'text-emerald-600',
    path: 'M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  },
  error: {
    box: 'border-red-200 bg-red-50 text-red-900',
    icon: 'text-red-600',
    path: 'M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z',
  },
  info: {
    box: 'border-sky-200 bg-sky-50 text-sky-900',
    icon: 'text-sky-600',
    path: 'm11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z',
  },
};

function Toast({ notification }: { notification: Notification }) {
  const dispatch = useAppDispatch();
  const { id, type, message } = notification;
  const style = STYLES[type];

  useEffect(() => {
    const timer = setTimeout(() => dispatch(dismissNotification(id)), DURATION_MS[type]);
    return () => clearTimeout(timer);
  }, [dispatch, id, type]);

  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      className={`animate-toast-in pointer-events-auto flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-lg ${style.box}`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        className={`mt-px size-5 shrink-0 ${style.icon}`}
      >
        <path strokeLinecap="round" strokeLinejoin="round" d={style.path} />
      </svg>
      <p className="flex-1 leading-5">{message}</p>
      <button
        type="button"
        onClick={() => dispatch(dismissNotification(id))}
        aria-label="Dismiss"
        className="-m-1 rounded p-1 opacity-60 transition hover:opacity-100 focus-visible:outline-2 focus-visible:outline-current"
      >
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="size-4">
          <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
        </svg>
      </button>
    </div>
  );
}

/** Success, error and info alerts, top right on desktop and top centre on mobile. */
export function Toaster() {
  const notifications = useAppSelector((state) => state.notifications.items);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 flex flex-col items-center gap-3 p-4 sm:items-end sm:p-6"
    >
      {notifications.map((notification) => (
        <div key={notification.id} className="w-full max-w-sm">
          <Toast notification={notification} />
        </div>
      ))}
    </div>
  );
}
