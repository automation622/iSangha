import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, fontSize, spacing } from '@isangha/ui';

export default function SplashScreen() {
  const router = useRouter();
  useEffect(() => {
    const t = setTimeout(() => router.replace('/onboarding/intro'), 1400);
    return () => clearTimeout(t);
  }, [router]);

  return (
    <View style={styles.wrap}>
      <Text style={styles.logo}>iSangha</Text>
      <Text style={styles.sub}>Practice community</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    backgroundColor: colors.baseBlue1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  logo: {
    fontFamily: 'Barlow_700Bold',
    fontSize: fontSize.heading1,
    color: colors.actionPrimary,
  },
  sub: {
    fontFamily: 'Barlow_500Medium',
    fontSize: fontSize.body,
    color: colors.textSecondary,
  },
});