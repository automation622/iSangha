import { View, type ViewProps } from 'react-native';
import { GhostButton } from './GhostButton';
import { Text } from './Text';
import { Badge } from './Badge';
import { useTheme } from '../theme';
export interface SectionHeaderProps {
  title: string; subtitle?: string; count?: number; actionLabel?: string; onAction?: () => void;
  first?: boolean; style?: ViewProps['style'];
}
export function SectionHeader({ title, subtitle, count, actionLabel, onAction, first, style }: SectionHeaderProps) {
  const theme = useTheme();
  return (
    <View style={[{ marginTop: first ? 0 : 12, marginBottom: 4, flexDirection: 'row', alignItems: 'flex-start', gap: 8 }, style]}>
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Text variant="title3">{title}</Text>
          {count != null ? <Badge label={String(count)} /> : null}
        </View>
        {subtitle ? <Text variant="footnote" tone="secondary">{subtitle}</Text> : null}
      </View>
      {actionLabel && onAction ? <GhostButton title={actionLabel} size="sm" onPress={onAction} /> : null}
    </View>
  );
}
