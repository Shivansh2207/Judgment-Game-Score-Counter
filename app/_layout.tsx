import 'react-native-gesture-handler';
import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { Timestamp } from 'firebase/firestore';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
} from '@expo-google-fonts/plus-jakarta-sans';
import { DMSerifDisplay_400Regular } from '@expo-google-fonts/dm-serif-display';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { observeAuth } from '../src/services/authService';
import { useAuthStore } from '../src/stores/authStore';
import { startNetworkMonitor } from '../src/stores/networkStore';
import { useAppTheme } from '../src/hooks/useAppTheme';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { dark, colors } = useAppTheme();
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
    DMSerifDisplay_400Regular,
  });

  useEffect(() => {
    if (fontsLoaded) void SplashScreen.hideAsync();
  }, [fontsLoaded]);

  useEffect(() => startNetworkMonitor(), []);

  useEffect(() =>
    observeAuth((user) => {
      useAuthStore.getState().setUser(user);
      useAuthStore.getState().setProfile(
        user
          ? {
              uid: user.uid,
              email: user.email ?? '',
              displayName: user.displayName ?? user.email?.split('@')[0] ?? 'Player',
              username: user.email?.split('@')[0] ?? 'player',
              usernameNormalized: (user.email?.split('@')[0] ?? 'player').toLowerCase(),
              avatarType: 'initials',
              avatarValue: user.displayName ?? 'Player',
              themePreference: 'system',
              emailVerified: user.emailVerified,
              leaderboardEligible: false,
              accountStatus: 'active',
              createdAt: Timestamp.now(),
              updatedAt: Timestamp.now(),
            }
          : null,
      );
    }),
  []);

  if (!fontsLoaded) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.background },
            animation: 'slide_from_right',
          }}
        />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
