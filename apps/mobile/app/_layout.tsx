import { Stack } from 'expo-router';
import {
  useFonts,
  Barlow_300Light,
  Barlow_400Regular,
  Barlow_500Medium,
  Barlow_600SemiBold,
  Barlow_700Bold,
} from '@expo-google-fonts/barlow';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useMemo } from 'react';
import { LogBox, Platform, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import {
  SafeAreaInsetsContext,
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { AppProvider } from '../lib/AppContext';
import { ThemeProvider, useTheme } from '../lib/theme';
import { WebFrame } from '../components/shell/WebFrame';
import { NavThemeBridge } from '../components/shell/NavThemeBridge';
import { ToastProvider } from '../components/shell/Toast';
import { CelebrationHost } from '../components/shell/CelebrationHost';
import { GlobalWebStyles } from '../lib/web/globalStyles';
import { bootstrapBackground } from '../lib/bootstrapBg';
SplashScreen.preventAutoHideAsync();

/** iPhone-like insets so web / Playwright toasts clear the status bar. */
const WEB_SAFE_AREA = {
  frame: { x: 0, y: 0, width: 402, height: 874 },
  insets: { top: 59, left: 0, right: 0, bottom: 34 },
};

if (Platform.OS === 'web') {
  LogBox.ignoreLogs(['transform-origin', 'Transform origin', 'You are trying to set transformOrigin']);
}

/**
 * Browsers report a 0 top inset (initialMetrics are replaced after mount), which
 * pins header chrome such as SOS to the very top edge. Keep a floor on web.
 */
const WEB_MIN_TOP_INSET = 24;

function WebInsetFloor({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  const value = useMemo(
    () =>
      Platform.OS === 'web' ? { ...insets, top: Math.max(insets.top, WEB_MIN_TOP_INSET) } : insets,
    [insets],
  );
  return <SafeAreaInsetsContext.Provider value={value}>{children}</SafeAreaInsetsContext.Provider>;
}

function ThemedGestureRoot({ children }: { children: React.ReactNode }) {
  const { colors } = useTheme();
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.bg as string }}>
      {children}
    </GestureHandlerRootView>
  );
}

function RootStack() {
  const { resolved, colors } = useTheme();
  const rootScreenOptions = {
    headerShown: false,
    animation: 'slide_from_right' as const,
    gestureEnabled: true,
    contentStyle: { backgroundColor: colors.bg as string },
  };
  return (
    <>
      <StatusBar style={resolved === 'dark' ? 'light' : 'dark'} />
      <GlobalWebStyles />
      <Stack screenOptions={rootScreenOptions}>
        <Stack.Screen name="index" options={{ animation: 'none' }} />
        <Stack.Screen name="onboarding/splash" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="onboarding/intro" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="onboarding/guidelines" options={{ gestureEnabled: false }} />
        <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
        <Stack.Screen name="rooms/waiting" options={{ animation: 'fade' }} />
        <Stack.Screen name="rooms/call" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="karma/feedback" options={{ gestureEnabled: false }} />
        <Stack.Screen name="practices/session" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="rooms/create" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
        <Stack.Screen name="feeds/create" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
      </Stack>
      <CelebrationHost />
    </>
  );
}

export default function RootLayout() {
  const [loaded] = useFonts({
    Barlow_300Light,
    Barlow_400Regular,
    Barlow_500Medium,
    Barlow_600SemiBold,
    Barlow_700Bold,
  });

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync();
  }, [loaded]);

  if (!loaded) {
    return <View style={{ flex: 1, backgroundColor: bootstrapBackground() }} />;
  }

  return (
    <SafeAreaProvider initialMetrics={WEB_SAFE_AREA}>
      <WebInsetFloor>
        <ThemeProvider>
          <ThemedGestureRoot>
            <AppProvider>
              <NavThemeBridge>
                <WebFrame>
                  <ToastProvider>
                    <RootStack />
                  </ToastProvider>
                </WebFrame>
              </NavThemeBridge>
            </AppProvider>
          </ThemedGestureRoot>
        </ThemeProvider>
      </WebInsetFloor>
    </SafeAreaProvider>
  );
}