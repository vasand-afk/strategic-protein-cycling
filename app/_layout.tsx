import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useStore } from '../src/store/useStore';
import { LightTheme } from '../src/theme';

export default function RootLayout() {
  const hydrate = useStore(s => s.hydrate);

  useEffect(() => {
    hydrate();
  }, []);

  return (
    <SafeAreaProvider>
      <PaperProvider theme={LightTheme}>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="onboarding" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen
            name="add-meal"
            options={{ presentation: 'modal', headerShown: true, title: 'Log Meal' }}
          />
          <Stack.Screen
            name="recipe-detail"
            options={{ presentation: 'modal', headerShown: true, title: 'Recipe' }}
          />
        </Stack>
      </PaperProvider>
    </SafeAreaProvider>
  );
}
