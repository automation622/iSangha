import { View } from 'react-native';
import { Text } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { LegalHeader } from '../../components/legal/LegalHeader';

/**
 * Placeholder legal copy. NOT legal advice and NOT final.
 * Review with counsel before launch.
 */
export default function PrivacyScreen() {
  return (
    <Screen entrance title="Privacy policy" back>
      <LegalHeader title="Privacy policy" updated="Last updated December 2026" />
      <View style={{ gap: 16, paddingBottom: 32, maxWidth: 640, alignSelf: 'center', width: '100%' }}>
        <Text variant="footnote" tone="tertiary">
          A plain-language preview for review — not final legal text yet. We would rather say that honestly than dress it up.
        </Text>
        <Text variant="headline">Anonymous first</Text>
        <Text variant="body" tone="secondary">
          You appear under an alias in circles. Your real name is never shown to other members.
          You choose what to share, in your own time, and your camera stays off until you turn
          it on.
        </Text>
        <Text variant="headline">What we store</Text>
        <Text variant="body" tone="secondary">
          Account contact details, the content you create, and the minimum technical data needed
          to run the service. Session preferences stay on your device. 1-on-1 chat begins only
          after a shared circle, and only when both of you choose to stay in touch — either of
          you can close it anytime.
        </Text>
        <Text variant="headline">What we never do</Text>
        <Text variant="body" tone="secondary">
          We do not sell your data, and giving never changes your access. We do not show public
          scores or follower counts. A short reflection is asked for before your next circle, to
          keep circles safe — nothing else is held back.
        </Text>
        <Text variant="headline">Safety</Text>
        <Text variant="body" tone="secondary">
          Reports and SOS events are handled through the safety process described in the app,
          and reporting never counts against you. iSangha is peer support, not emergency care:
          in an emergency, please contact your local emergency services.
        </Text>
      </View>
    </Screen>
  );
}
