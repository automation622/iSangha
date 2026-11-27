import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BrandGradient } from '../brand/BrandGradient';
import { LogoMark } from '../brand/LogoMark';
import { useTheme } from '../../lib/theme';

type Props = {
  title?: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  variant?: 'navy' | 'light';
};

export function OnboardingLayout({
  title,
  subtitle,
  children,
  footer,
  variant = 'light',
}: Props) {
  const { colors, fontSize, spacing } = useTheme();
  const light = variant === 'light';

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: light ? colors.background : '#0f1a30' }]} edges={['top', 'bottom']}>
      {light ? (
        <View style={{ padding: spacing.lg, paddingBottom: spacing.md }}>
          <LogoMark size={48} />
        </View>
      ) : (
        <BrandGradient variant="navy" style={{ padding: spacing.lg, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 }}>
          <LogoMark size={52} />
          <Text style={{ fontFamily: 'Barlow_700Bold', fontSize: fontSize.heading2, color: '#fff', marginTop: spacing.md }}>
            iSangha
          </Text>
          <Text style={{ fontFamily: 'Barlow_400Regular', color: 'rgba(255,255,255,0.85)', marginTop: 4 }}>
            Your sangha, your pace
          </Text>
        </BrandGradient>
      )}
      <View style={[styles.body, { padding: spacing.lg, gap: spacing.md, flex: 1 }]}>
        {title ? (
          <Text
            style={{
              fontFamily: 'Barlow_700Bold',
              fontSize: fontSize.heading3,
              color: light ? colors.textPrimary : '#fff',
            }}
          >
            {title}
          </Text>
        ) : null}
        {subtitle ? (
          <Text
            style={{
              fontFamily: 'Barlow_400Regular',
              fontSize: fontSize.body,
              color: light ? colors.textSecondary : 'rgba(255,255,255,0.8)',
              lineHeight: 22,
            }}
          >
            {subtitle}
          </Text>
        ) : null}
        {children}
      </View>
      {footer ? <View style={{ padding: spacing.lg, paddingTop: 0 }}>{footer}</View> : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: {},
});