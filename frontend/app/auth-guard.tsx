'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useUser } from './user-provider';

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useUser();
  const router = useRouter();

  useEffect(() => {
    // If loading is finished and there's no user, redirect to home page
    if (!loading && !user) {
      router.replace('/');
    }
  }, [user, loading, router]);

  // While loading, show a loading indicator to prevent flicker
  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>جارٍ التحميل...</p>
      </div>
    );
  }

  // If user is authenticated, render the children components
  return <>{children}</>;
}