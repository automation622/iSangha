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
          A plain-language preview for review — not final legal text yet. We would rather say that honestly than dress it up.
        </Text>
        <Text variant="headline">What iSangha is</Text>
        <Text variant="body" tone="secondary">
          iSangha is a small, free, not-for-profit space for anonymous peer support — a sangha,
          not a funnel. It is not a substitute for professional care and not an emergency
          service. If you or someone else is in immediate danger, please contact your local
          emergency number.
        </Text>
        <Text variant="headline">Being here</Text>
        <Text variant="body" tone="secondary">
          Be kind, and keep what is shared in circles confidential. Harassment, threats, or
          sharing another person's private information may end your access, so that everyone
          here can feel safe. Please only use iSangha if you are old enough to do so in your
          country.
        </Text>
        <Text variant="headline">Your content</Text>
        <Text variant="body" tone="secondary">
          What you write remains yours. You give iSangha only the limited permission needed to
          show it to the people you chose to share it with, and to keep the service working.
        </Text>
        <Text variant="headline">Free core</Text>
        <Text variant="body" tone="secondary">
          The whole experience is free, and free is complete. Giving is gratitude only — it
          never buys access, features or status, and choosing not to give changes nothing.
        </Text>
      </View>
    </Screen>
  );
}
