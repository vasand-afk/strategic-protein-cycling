import { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useStore } from '../src/store/useStore';
import { Colors } from '../src/theme';

export default function Index() {
  const hydrated = useStore(s => s.hydrated);
  const profile = useStore(s => s.profile);
  const router = useRouter();

  useEffect(() => {
    if (!hydrated) return;
    if (!profile?.onboardingComplete) {
      router.replace('/onboarding');
    } else {
      router.replace('/(tabs)/home');
    }
  }, [hydrated, profile]);

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.surface }}>
      <ActivityIndicator size="large" color={Colors.anabolic} />
    </View>
  );
}
