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
      <Stack>
        <Stack.Screen 
          name="index" 
          options={{ headerShown: false }} 
        />
        
        <Stack.Screen 
          name="registration/start" 
          options={{ headerShown: false }} 
        />

        <Stack.Screen 
          name="registration/code" 
          options={{ headerShown: false }} 
        />

        <Stack.Screen 
          name="registration/verify" 
          options={{ headerShown: false }} 
        />

        <Stack.Screen 
          name="registration/complete" 
          options={{ headerShown: false }} 
        />
        
        <Stack.Screen 
          name="login" 
          options={{ headerShown: false }} 
        />
        
        <Stack.Screen 
          name="register" 
          options={{ headerShown: false }} 
        />
      </Stack>
    </LanguageProvider>
  );
}