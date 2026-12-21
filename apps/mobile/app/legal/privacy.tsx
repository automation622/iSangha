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
          Placeholder copy for review. This is not final legal text.
        </Text>
        <Text variant="headline">Anonymous first</Text>
        <Text variant="body" tone="secondary">
          You appear under an alias in rooms. Your real name is never shown to other members. You
          choose what to share, and camera stays off until you turn it on.
        </Text>
        <Text variant="headline">What we store</Text>
        <Text variant="body" tone="secondary">
          Account contact details, the content you create, and the minimum technical data needed to
          run the service. Session preferences stay on your device. Chat with another member only
          unlocks after you share a room and both choose to stay in touch.
        </Text>
        <Text variant="headline">What we never do</Text>
        <Text variant="body" tone="secondary">
          We do not sell your data. We do not show public scores or follower counts. Reflections
          gate the next room, nothing else.
        </Text>
        <Text variant="headline">Safety</Text>
        <Text variant="body" tone="secondary">
          Reports and SOS events are handled by the safety process described in the app. In an
          emergency, contact local emergency services.
        </Text>
      </View>
    </Screen>
  );
}
