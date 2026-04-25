'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles: ('admin' | 'builder' | 'buyer')[];
}

export default function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { isAuthenticated, user } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    // Basic Hydration Protection
    if (!isAuthenticated || !user) {
      if (pathname.includes('/admin')) {
         router.push('/admin/login');
      } else {
         router.push('/login'); // Generic login override
      }
      return;
    }

    if (!allowedRoles.includes(user.role as any)) {
      router.push('/unauthorized');
      return;
    }

    setIsAuthorized(true);
  }, [isAuthenticated, user, allowedRoles, router, pathname]);

  if (!isAuthorized) {
    return null; // Return empty until auth redirect completes or mounts correctly
  }

  return <>{children}</>;
}
