"use client";

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useAppDispatch } from '../store/hooks';
import { fetchMeAsync } from '../store/authSlice';

const publicRoutes = ['/login', '/register'];

export default function AuthSessionHandler() {
  const dispatch = useAppDispatch();
  const pathname = usePathname();

  useEffect(() => {
    if (!publicRoutes.includes(pathname)) {
      dispatch(fetchMeAsync());
    }
  }, [dispatch, pathname]);

  return null;
}
