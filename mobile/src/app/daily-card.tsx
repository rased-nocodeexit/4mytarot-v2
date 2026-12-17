import { Redirect } from 'expo-router';

/** Deep link fourmytarot://daily-card (and the notification's 4mytarot://daily-card): today's card. */
export default function DailyCardLink() {
  return <Redirect href="/" />;
}
