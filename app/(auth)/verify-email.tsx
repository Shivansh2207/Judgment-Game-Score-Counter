import { Redirect } from 'expo-router';

/**
 * Kept as a compatibility route for existing navigation state. Email
 * confirmation is disabled, so older sessions go straight into the app.
 */
export default function VerifyEmailScreen() {
  return <Redirect href="/(tabs)" />;
}
