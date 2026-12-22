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
import { SharedElementProvider } from '../components/motion/SharedElement';
import { CelebrationHost } from '../components/shell/CelebrationHost';
import { GlobalWebStyles } from '../lib/web/globalStyles';
import { bootstrapBackground } from '../lib/bootstrapBg';
import { initTelemetry } from '../lib/telemetry';
import { loadFeedbackPrefs } from '../lib/feedback';
import { I18nProvider } from '../lib/i18n';
import { OfflineBanner } from '../components/product/ProductHeadCards';
import { startConnectivityWatch } from '../lib/offline';
SplashScreen.preventAutoHideAsync();
initTelemetry();
void loadFeedbackPrefs();
startConnectivityWatch();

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
  const { resolved, colors, motion } = useTheme();
  /** Web stack fades through black; instant cuts keep semantic bg visible between onboarding routes. */
  const routeAnim = Platform.OS === 'web' ? ('none' as const) : ('slide_from_right' as const);
  const fadeAnim = Platform.OS === 'web' ? ('none' as const) : ('fade' as const);
  const rootScreenOptions = {
    headerShown: false,
    animation: routeAnim,
    gestureEnabled: true,
    contentStyle: { backgroundColor: colors.bg as string },
  };
  const webStackOpts =
    Platform.OS === 'web'
      ? ({ animationDuration: 0 } as const)
      : null;
  const onboardingFade = Platform.OS === 'web' ? ('none' as const) : ('fade' as const);
  /** iOS-only tweak; the stack is the single owner of route transitions. */
  const nativeDuration = (ms: number) =>
    Platform.OS === 'ios' ? ({ animationDuration: ms } as const) : null;
  return (
    <>
      <StatusBar style={resolved === 'dark' ? 'light' : 'dark'} />
      <GlobalWebStyles />
      <Stack screenOptions={{ ...rootScreenOptions, ...webStackOpts }}>
        <Stack.Screen name="index" options={{ animation: 'none' }} />
        <Stack.Screen
          name="onboarding/splash"
          options={{ animation: onboardingFade, gestureEnabled: false, ...nativeDuration(240) }}
        />
        <Stack.Screen
          name="onboarding/intro"
          options={{ animation: onboardingFade, gestureEnabled: false, ...nativeDuration(240) }}
        />
        <Stack.Screen
          name="onboarding/login"
          options={{ animation: routeAnim, gestureEnabled: true, ...nativeDuration(260) }}
        />
        <Stack.Screen
          name="onboarding/signup"
          options={{ animation: routeAnim, gestureEnabled: true, ...nativeDuration(260) }}
        />
        <Stack.Screen
          name="onboarding/verify"
          options={{ animation: routeAnim, gestureEnabled: true, ...nativeDuration(260) }}
        />
        <Stack.Screen
          name="onboarding/guidelines"
          options={{ gestureEnabled: false, animation: routeAnim, ...nativeDuration(260) }}
        />
        <Stack.Screen name="(tabs)" options={{ animation: fadeAnim }} />
        <Stack.Screen name="rooms/waiting" options={{ animation: fadeAnim }} />
        <Stack.Screen name="rooms/call" options={{ animation: fadeAnim, gestureEnabled: false }} />
        <Stack.Screen name="karma/feedback" options={{ gestureEnabled: false }} />
        <Stack.Screen name="practices/session" options={{ animation: fadeAnim, gestureEnabled: false }} />
        {/* Settings family: M3 shared-axis X (slide + fade) at sharedAxis duration. */}
        <Stack.Screen name="settings" options={{ animation: routeAnim, ...nativeDuration(motion.duration.sharedAxis) }} />
        <Stack.Screen name="notifications" options={{ animation: routeAnim, ...nativeDuration(motion.duration.sharedAxis) }} />
        <Stack.Screen name="help" options={{ animation: routeAnim, ...nativeDuration(motion.duration.sharedAxis) }} />
        <Stack.Screen name="trust" options={{ animation: routeAnim, ...nativeDuration(motion.duration.sharedAxis) }} />
        <Stack.Screen name="donate" options={{ animation: routeAnim, ...nativeDuration(motion.duration.sharedAxis) }} />
        <Stack.Screen name="sos" options={{ animation: routeAnim, ...nativeDuration(motion.duration.sharedAxis) }} />
        <Stack.Screen name="rooms/create" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
        <Stack.Screen name="feeds/create" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
      </Stack>
      <CelebrationHost />
      <OfflineBanner />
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
            <I18nProvider><AppProvider>
              <NavThemeBridge>
                <WebFrame>
                  <ToastProvider>
                    <SharedElementProvider>
                      <RootStack />
                    </SharedElementProvider>
                  </ToastProvider>
                </WebFrame>
              </NavThemeBridge>
            </AppProvider></I18nProvider>
          </ThemedGestureRoot>
        </ThemeProvider>
      </WebInsetFloor>
    </SafeAreaProvider>
  );
}