import React from 'react';
import { View, type ViewProps } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GlassSurface } from './Glass';
import { PressableScale } from './PressableScale';
import { Switch } from './Switch';
import { Text } from './Text';
import { toneColors } from '../theme/tone';
import { useTheme } from '../theme';
import type { IconName, Tone } from '../theme/types';

export interface ListRowProps {
  title: string;
  subtitle?: string;
  leading?: IconName | React.ReactNode;
  leadingTone?: Tone;
  value?: string;
  trailing?: 'chevron' | 'none' | React.ReactNode;
  badge?: number | string;
  switchValue?: boolean;
  onSwitchChange?: (v: boolean) => void;
  destructive?: boolean;
  disabled?: boolean;
  onPress?: () => void;
  accessibilityHint?: string;
  testID?: string;
}

export interface ListGroupProps {
  title?: string;
  titleAccessory?: React.ReactNode;
  footer?: string;
  children: React.ReactNode;
  style?: ViewProps['style'];
}

export function ListRow({
  title,
  subtitle,
  leading,
  leadingTone = 'accent',
  value,
  trailing = 'chevron',
  badge,
  switchValue,
  onSwitchChange,
  destructive,
  disabled,
  onPress,
  accessibilityHint,
  testID,
}: ListRowProps) {
  const { colors, radius } = useTheme();
  const tc = toneColors(colors, destructive ? 'danger' : leadingTone);
  const content = (
    <View
      style={{
        minHeight: subtitle ? 64 : 56,
        paddingHorizontal: 16,
        paddingVertical: 12,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
      }}
    >
      {typeof leading === 'string' ? (
        <View
          style={{
            width: 32,
            height: 32,
            borderRadius: radius.sm,
            backgroundColor: tc.soft,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons
            name={leading as IconName}
            size={18}
            color={destructive ? (colors.danger as string) : tc.fg}
          />
        </View>
      ) : leading ? (
        leading
      ) : null}
      <View style={{ flex: 1 }}>
        <Text variant="bodyStrong" tone={destructive ? 'danger' : 'primary'}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="footnote" tone="secondary">
            {subtitle}
          </Text>
        ) : null}
      </View>
      {value ? (
        <Text variant="callout" tone="secondary">
          {value}
        </Text>
      ) : null}
      {badge != null ? (
        <View style={{ paddingHorizontal: 8, paddingVertical: 2, borderRadius: radius.pill, backgroundColor: colors.accentSoft as string }}>
          <Text variant="caption" tone="accent">
            {String(badge)}
          </Text>
        </View>
      ) : null}
      {switchValue != null ? (
        <Switch value={switchValue} onValueChange={(v) => onSwitchChange?.(v)} accessibilityLabel={title} />
      ) : trailing === 'chevron' && onPress ? (
        <Ionicons name="chevron-forward" size={18} color={colors.textTertiary as string} />
      ) : trailing !== 'chevron' && trailing !== 'none' ? (
        trailing
      ) : null}
    </View>
  );
  if (onPress || switchValue != null) {
    return (
      <PressableScale
        testID={testID}
        disabled={disabled}
        onPress={() => {
          if (switchValue != null && onSwitchChange) onSwitchChange(!switchValue);
          else onPress?.();
        }}
        accessibilityRole={switchValue != null ? 'switch' : 'button'}
        accessibilityLabel={[title, subtitle, value].filter(Boolean).join('. ')}
        accessibilityState={switchValue != null ? { checked: switchValue, disabled: !!disabled } : { disabled: !!disabled }}
        accessibilityHint={accessibilityHint}
        style={{ minHeight: 44, opacity: disabled ? 0.45 : 1 }}
      >
        {content}
      </PressableScale>
    );
  }
  return <View testID={testID}>{content}</View>;
}

export function ListGroup({ title, titleAccessory, footer, children, style }: ListGroupProps) {
  const { space } = useTheme();
  const rows = React.Children.toArray(children);
  return (
    <View style={style}>
      {title ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, marginBottom: 8 }}>
          <Text variant="overline" tone="tertiary">
            {title}
          </Text>
          {titleAccessory}
        </View>
      ) : null}
      <GlassSurface level="card" radius="xl" padding={0}>
        {rows.map((row, i) => (
          <View key={i}>
            {row}
            {i < rows.length - 1 ? (
              <View
                style={{
                  height: 1,
                  backgroundColor: 'transparent',
                  borderBottomWidth: 1,
                  borderBottomColor: 'rgba(0,0,0,0.06)',
                  marginLeft: 60,
                }}
              />
            ) : null}
          </View>
        ))}
      </GlassSurface>
      {footer ? (
        <Text variant="footnote" tone="secondary" style={{ marginTop: 8, paddingHorizontal: 16 }}>
          {footer}
        </Text>
      ) : null}
    </View>
  );
}