import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { BrandGradient } from '../../components/brand/BrandGradient';
import { LogoMark } from '../../components/brand/LogoMark';

export default function SplashScreen() {
  const router = useRouter();

  useEffect(() => {
    const t = setTimeout(() => router.replace('/onboarding/intro'), 1600);
    return () => clearTimeout(t);
  }, [router]);

  return (
    <BrandGradient variant="navy" style={styles.root}>
      <LogoMark size={72} />
      <Text style={styles.tag}>Unity in diversity, harmony in connection</Text>
    </BrandGradient>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
    padding: 32,
  },
  tag: {
    fontFamily: 'Barlow_500Medium',
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    maxWidth: 280,
    lineHeight: 24,
  },
});