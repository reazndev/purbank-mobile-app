import { useEffect } from 'react';
import { useFonts } from 'expo-font';
import { SplashScreen, Stack } from 'expo-router';
import { LanguageProvider } from '../contexts/LanguageContext';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    'SpecialGothic-Regular': require('../assets/fonts/SpecialGothic-Regular.ttf'),
    'SpecialGothic-Medium': require('../assets/fonts/SpecialGothic-Medium.ttf'),
    'SpecialGothic-Bold': require('../assets/fonts/SpecialGothic-Bold.ttf'),
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      if (fontError) {
        console.error('Font loading error:', fontError);
      }
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <LanguageProvider>
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="login" />
        <Stack.Screen name="register" />
        <Stack.Screen name="registration" />
        <Stack.Screen name="(authenticated)" />
      </Stack>
    </LanguageProvider>
  );
}