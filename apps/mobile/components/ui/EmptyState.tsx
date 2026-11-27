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
}

export interface ErrorStateProps {
  title?: string;
  body?: string;
  onRetry?: () => void;
  retryLabel?: string;
  actionLabel?: string;
  onAction?: () => void;
  illustration?: IllustrationName;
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
}: EmptyStateProps) {
  const inner = (
    <View style={{ alignItems: 'center', gap: compact ? 12 : 16, maxWidth: 300, alignSelf: 'center' }}>
      <Illustration name={illustration} size={compact ? 72 : 120} />
      <Text variant="title3" align="center">
        {title}
      </Text>
      <Text variant="callout" tone="secondary" align="center">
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
    <GlassSurface level="subtle" radius="xl" padding={6} style={{ width: '100%' }}>
      {inner}
    </GlassSurface>
  );
}

export function ErrorState({
  title = 'Something went wrong',
  body = 'Please try again in a moment.',
  onRetry,
  retryLabel = 'Try again',
  actionLabel,
  onAction,
  illustration = 'error',
}: ErrorStateProps) {
  return (
    <EmptyState
      illustration={illustration}
      title={title}
      body={body}
      actionLabel={onRetry ? retryLabel : actionLabel}
      onAction={onRetry ?? onAction}
      inCard
    />
  );
}