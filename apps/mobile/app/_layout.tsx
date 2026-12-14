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
import { useEffect } from 'react';
import { LogBox, Platform, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';
import { AppProvider } from '../lib/AppContext';
import { ThemeProvider, useTheme } from '../lib/theme';
import { WebFrame } from '../components/shell/WebFrame';
import { NavThemeBridge } from '../components/shell/NavThemeBridge';
import { ToastProvider } from '../components/shell/Toast';
import { CelebrationHost } from '../components/shell/CelebrationHost';
import { GlobalWebStyles } from '../lib/web/globalStyles';
import { LogoMark } from '../components/brand/LogoMark';
import { AppBackground } from '@isangha/ui';

SplashScreen.preventAutoHideAsync();

if (Platform.OS === 'web') {
  LogBox.ignoreLogs(['transform-origin', 'Transform origin', 'You are trying to set transformOrigin']);
}

function RootStack() {
  const { colors, resolved } = useTheme();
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
    return (
      <View style={{ flex: 1, backgroundColor: '#070B16', alignItems: 'center', justifyContent: 'center' }}>
        <AppBackground variant="immersive" />
        <LogoMark size={64} variant="onDark" />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: '#070B16' }}>
      <ThemeProvider>
        <AppProvider>
          <NavThemeBridge>
            <WebFrame>
              <ToastProvider>
                <RootStack />
              </ToastProvider>
            </WebFrame>
          </NavThemeBridge>
        </AppProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}