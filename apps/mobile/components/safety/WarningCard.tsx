import { View } from 'react-native';
import { warningCardCopy } from '@isangha/shared';
import { Banner, GhostButton, GlassCard, Text } from '@isangha/ui';
import { useApp } from '../../lib/AppContext';

type Props = {
  /** Prefer glass card overlay on immersive call; banner elsewhere. */
  variant?: 'card' | 'banner';
  style?: object;
};

export function WarningCard({ variant = 'card', style }: Props) {
  const { activeWarning, clearActiveWarning } = useApp();
  if (!activeWarning) return null;

  const copy = warningCardCopy(activeWarning.level, activeWarning.reason);
  const tone = activeWarning.level >= 3 ? 'danger' : activeWarning.level === 2 ? 'warning' : 'info';

  if (variant === 'banner') {
    return (
      <Banner
        tone={tone}
        title={copy.title}
        message={`${copy.body}\n${copy.footer}`}
        onDismiss={clearActiveWarning}
        style={style}
      />
    );
  }

  return (
    <GlassCard level="strong" style={style}>
      <View style={{ gap: 8 }}>
        <Text variant="headline">{copy.title}</Text>
        <Text variant="body" tone="secondary">
          {copy.body}
        </Text>
        <Text variant="footnote" tone="tertiary">
          {copy.footer}
        </Text>
        <GhostButton
          title="Dismiss"
          size="sm"
          onPress={clearActiveWarning}
          style={{ alignSelf: 'flex-end', marginTop: 4 }}
        />
      </View>
    </GlassCard>
  );
}
