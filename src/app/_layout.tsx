import { ScansProvider } from '@/utils/scans';
import '@/global.css';

import { HankenGrotesk_400Regular } from '@expo-google-fonts/hanken-grotesk/400Regular';
import { HankenGrotesk_400Regular_Italic } from '@expo-google-fonts/hanken-grotesk/400Regular_Italic';
import { HankenGrotesk_500Medium } from '@expo-google-fonts/hanken-grotesk/500Medium';
import { HankenGrotesk_600SemiBold } from '@expo-google-fonts/hanken-grotesk/600SemiBold';
import { HankenGrotesk_700Bold } from '@expo-google-fonts/hanken-grotesk/700Bold';
import { YoungSerif_400Regular } from '@expo-google-fonts/young-serif/400Regular';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { useReducedMotion } from 'react-native-reanimated';
import colors from '@/colors.json';

SplashScreen.preventAutoHideAsync();

export const unstable_settings = { anchor: '(tabs)' };

export default function RootLayout() {
  const [ready, error] = useFonts({
    YoungSerif: YoungSerif_400Regular,
    Hanken: HankenGrotesk_400Regular,
    HankenItalic: HankenGrotesk_400Regular_Italic,
    HankenMedium: HankenGrotesk_500Medium,
    HankenSemiBold: HankenGrotesk_600SemiBold,
    HankenBold: HankenGrotesk_700Bold,
  });
  const reduced = useReducedMotion();
  useEffect(() => {
    if (ready || error) SplashScreen.hideAsync();
  }, [ready, error]);

  if (!ready && !error) return null;
  return (
    <ScansProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.cream },
          animation: reduced ? 'none' : 'default',
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="scan/[id]"
          options={{
            animation: reduced ? 'none' : 'slide_from_bottom',
            contentStyle: { backgroundColor: colors.pine },
          }}
        />
        <Stack.Screen name="results/[id]" options={{ animation: reduced ? 'none' : 'fade' }} />
      </Stack>
    </ScansProvider>
  );
}
