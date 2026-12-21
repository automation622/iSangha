import { type ReactNode } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { GlassCard, IconButton, Text } from '@isangha/ui';
import { Screen } from '../Screen';
import { SosButton } from '../SosButton';
import { OnboardingScreenInset } from './OnboardingScreenInset';
import { OnboardingTopBar } from './OnboardingTopBar';
import { ONBOARDING_SECTION_GAP, ONBOARDING_TITLE_BLOCK_GAP } from './onboardingChrome';

export interface OnboardingLayoutProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  children: ReactNode;
  footer?: ReactNode;
  back?: boolean;
  topRight?: ReactNode;
  art?: ReactNode;
  /** @deprecated kept for compatibility */
  variant?: 'light' | 'navy';
}

export function OnboardingLayout({
  title,
  subtitle,
  eyebrow,
  children,
  footer,
  back,
  topRight = <SosButton />,
  art,
}: OnboardingLayoutProps) {
  const router = useRouter();
  const centered = !!art;

  return (
    <Screen header="none" background="onboarding" keyboardAware scroll={false} showSos={false} contentInsets={false}>
      <OnboardingScreenInset>
        <OnboardingTopBar
          left={
            back ? (
              <IconButton
                icon="chevron-back"
                accessibilityLabel="Back"
                variant="ghost"
                onPress={() => router.back()}
              />
            ) : null
          }
          right={topRight}
        />

        <View style={{ flex: 1, justifyContent: 'flex-start' }}>
          <View
            style={{
              gap: ONBOARDING_TITLE_BLOCK_GAP,
              alignItems: centered ? 'center' : undefined,
              marginBottom: ONBOARDING_SECTION_GAP,
            }}
          >
            {art ? <View style={{ marginBottom: 4 }}>{art}</View> : null}
            {eyebrow ? (
              <Text variant="overline" tone="accent" style={{ alignSelf: centered ? 'center' : undefined }}>
                {eyebrow}
              </Text>
            ) : null}
            <Text variant="title1" style={{ textAlign: centered ? 'center' : 'left' }}>
              {title}
            </Text>
            {subtitle ? (
              <Text variant="body" tone="secondary" style={{ textAlign: centered ? 'center' : 'left' }}>
                {subtitle}
              </Text>
            ) : null}
          </View>

          <GlassCard style={{ flexGrow: 0 }}>{children}</GlassCard>
        </View>

        {footer ? <View style={{ paddingTop: 12, gap: 12 }}>{footer}</View> : null}
      </OnboardingScreenInset>
    </Screen>
  );
}