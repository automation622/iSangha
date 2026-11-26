import { Redirect } from 'expo-router';

/** Karma insights live under Account to preserve 4-tab thumb layout. */
export default function KarmaTabRedirect() {
  return <Redirect href="/account/karma" />;
}