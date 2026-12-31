import { QueryClientProvider } from '@tanstack/react-query';
import { type ErrorBoundaryProps, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { setupAuth } from '@/api/auth';
import { queryClient } from '@/api/client';
import { type SessionState, useSession } from '@/session';
import { ThemeProvider } from '@/theme';
import { DialogHost, ErrorView, ToastHost } from '@/designsystem';

SplashScreen.preventAutoHideAsync();
setupAuth();

export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);
  return (
    <ThemeProvider>
      <ErrorView message="예상하지 못한 문제가 생겼어요." onRetry={retry} />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  const status = useSession((state: SessionState) => state.status);
  const restore = useSession((state: SessionState) => state.restore);

  useEffect(() => {
    restore();
  }, [restore]);

  useEffect(() => {
    if (status !== 'restoring') SplashScreen.hideAsync();
  }, [status]);

  if (status === 'restoring') return null;

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <StatusBar style="auto" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Protected guard={status === 'signedIn'}>
            <Stack.Screen name="(main)" />
          </Stack.Protected>
          <Stack.Protected guard={status === 'signedOut'}>
            <Stack.Screen name="(auth)" />
          </Stack.Protected>
        </Stack>
        <ToastHost />
        <DialogHost />
      </ThemeProvider>
    </QueryClientProvider>
  );
}
