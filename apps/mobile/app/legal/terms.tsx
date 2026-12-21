import { View } from 'react-native';
import { Text } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { LegalHeader } from '../../components/legal/LegalHeader';

/**
 * Placeholder legal copy. NOT legal advice and NOT final.
 * Review with counsel before launch.
 */
export default function TermsScreen() {
  return (
    <Screen entrance title="Terms of use" back>
      <LegalHeader title="Terms of use" updated="Last updated December 2026" />
      <View style={{ gap: 16, paddingBottom: 32, maxWidth: 640, alignSelf: 'center', width: '100%' }}>
        <Text variant="footnote" tone="tertiary">
          Placeholder copy for review. This is not final legal text.
        </Text>
        <Text variant="headline">What iSangha is</Text>
        <Text variant="body" tone="secondary">
          iSangha is a small, free, private space for anonymous peer support. It is not a
          substitute for professional care, and it is not an emergency service. If you or someone
          else is in immediate danger, contact your local emergency number.
        </Text>
        <Text variant="headline">Being here</Text>
        <Text variant="body" tone="secondary">
          Be kind. Keep what is shared in rooms confidential. Harassment, threats, and sharing
          another person's private information may end your access. You must be old enough to use
          the service in your country.
        </Text>
        <Text variant="headline">Your content</Text>
        <Text variant="body" tone="secondary">
          You keep ownership of what you write. You give iSangha the limited permission needed to
          show it to the people you chose to share it with and to keep the service working.
        </Text>
        <Text variant="headline">Free core</Text>
        <Text variant="body" tone="secondary">
          The core healing experience is free. Support never unlocks anything.
        </Text>
      </View>
    </Screen>
  );
}
