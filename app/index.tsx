import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { useAuthStore } from '../src/stores/authStore';
import { useAppTheme } from '../src/hooks/useAppTheme';

export default function Entry() {
  const { colors } = useAppTheme();
  const { user, initialized } = useAuthStore();
  if (!initialized)
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.background,
        }}
      >
        <ActivityIndicator size="large" color={colors.gold} />
      </View>
    );
  return <Redirect href={user ? '/(tabs)' : '/(auth)/welcome'} />;
}
