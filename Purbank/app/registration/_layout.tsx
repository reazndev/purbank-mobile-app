import { Stack } from 'expo-router';

export default function RegistrationLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="start" />
      <Stack.Screen name="code" />
      <Stack.Screen name="verify" />
      <Stack.Screen name="complete" />
    </Stack>
  );
}
