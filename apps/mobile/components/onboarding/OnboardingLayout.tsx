import { type ReactNode } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  GlassCard,
  IconButton,
  Text,
} from '@isangha/ui';
import { Screen } from '../Screen';
import { SosButton } from '../SosButton';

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

  return (
    <Screen header="none" background="onboarding" keyboardAware scroll={false} showSos={false}>
      <View style={{ flex: 1 }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            minHeight: 52,
            marginBottom: 8,
          }}
        >
          {back ? (
            <IconButton
              icon="chevron-back"
              accessibilityLabel="Back"
              variant="ghost"
              onPress={() => router.back()}
            />
          ) : (
            <View style={{ width: 44 }} />
          )}
          {topRight}
        </View>

        <View style={{ flex: 1 }}>
          <View style={{ paddingTop: 24, gap: 8, alignItems: art ? 'center' : undefined }}>
            {art ? <View style={{ marginBottom: 16 }}>{art}</View> : null}
            {eyebrow ? (
              <Text variant="overline" tone="accent" style={{ alignSelf: art ? 'center' : undefined }}>
                {eyebrow}
              </Text>
            ) : null}
            <Text variant="title1" style={{ textAlign: art ? 'center' : 'left' }}>
              {title}
            </Text>
            {subtitle ? (
              <Text variant="body" tone="secondary" style={{ textAlign: art ? 'center' : 'left' }}>
                {subtitle}
              </Text>
            ) : null}
          </View>

          <View style={{ marginTop: 28, gap: 16, flex: 1 }}>
            <GlassCard>{children}</GlassCard>
          </View>
        </View>

        {footer ? (
          <View style={{ paddingTop: 16, paddingBottom: 8, gap: 12 }}>{footer}</View>
        ) : null}
      </View>
    </Screen>
  );
}