import { View } from 'react-native';
import { GlassSurface, PrimaryButton, GhostButton, Text } from '@isangha/ui';
import { Illustration, type IllustrationName } from './Illustration';

export interface EmptyStateProps {
  illustration?: IllustrationName;
  title: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
  compact?: boolean;
  inCard?: boolean;
  tone?: 'default' | 'immersive';
  /** Announce when the state swaps in (Android live region; harmless on iOS/web). */
  liveRegion?: 'polite' | 'assertive' | 'none';
}

export interface ErrorStateProps {
  title?: string;
  body?: string;
  onRetry?: () => void;
  retryLabel?: string;
  actionLabel?: string;
  onAction?: () => void;
  illustration?: IllustrationName;
  tone?: 'default' | 'immersive';
}

export function EmptyState({
  illustration = 'rooms',
  title,
  body,
  actionLabel,
  onAction,
  secondaryLabel,
  onSecondary,
  compact,
  inCard = true,
  tone = 'default',
  liveRegion = 'polite',
}: EmptyStateProps) {
  const immersive = tone === 'immersive';
  const titleTone = immersive ? 'immersive' : undefined;
  const bodyTone = immersive ? 'immersiveSecondary' : 'secondary';
  const surface = immersive ? 'immersive' : 'subtle';

  const inner = (
    <View accessibilityLiveRegion={liveRegion} style={{ alignItems: 'center', gap: compact ? 12 : 16, maxWidth: 300, alignSelf: 'center' }}>
      <Illustration name={illustration} size={compact ? 72 : 120} />
      <Text variant="title3" align="center" tone={titleTone}>
        {title}
      </Text>
      <Text variant="callout" tone={bodyTone} align="center">
        {body}
      </Text>
      <View style={{ flexDirection: 'row', gap: 12, marginTop: 8 }}>
        {actionLabel ? <PrimaryButton title={actionLabel} size="md" onPress={onAction} /> : null}
        {secondaryLabel ? <GhostButton title={secondaryLabel} size="md" onPress={onSecondary} /> : null}
      </View>
    </View>
  );
  if (!inCard) return inner;
  return (
    <GlassSurface level={surface} radius="xl" padding={6} style={{ width: '100%' }}>
      {inner}
    </GlassSurface>
  );
}

export function ErrorState({
  title = 'Sorry — that didn\'t go through',
  body = 'Nothing is lost. Take a breath, and try once more when you\'re ready.',
  onRetry,
  retryLabel = 'Try once more',
  actionLabel,
  onAction,
  illustration = 'error',
  tone = 'default',
}: ErrorStateProps) {
  return (
    <EmptyState
      illustration={illustration}
      title={title}
      body={body}
      actionLabel={onRetry ? retryLabel : actionLabel}
      onAction={onRetry ?? onAction}
      inCard
      tone={tone}
      liveRegion="assertive"
    />
  );
}
