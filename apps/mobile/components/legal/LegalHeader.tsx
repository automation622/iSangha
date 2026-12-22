import { Image, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Text } from '@isangha/ui';
import { LogoMark } from '../brand/LogoMark';
import { cinematic } from '../../lib/cinematic';
import { useTheme } from '../../lib/theme';

/** Cinematic brand header for legal screens: hero dawn, vector lotus, tagline. */
export function LegalHeader({ title, updated }: { title: string; updated: string }) {
  const { radius, hero } = useTheme();
  return (
    <View style={{ height: 220, borderRadius: radius.xxl, overflow: 'hidden' }}>
      <Image
        source={cinematic.heroDawn}
        resizeMode="cover"
        style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, width: '100%', height: '100%' }}
        accessibilityIgnoresInvertColors
      />
      <LinearGradient colors={[...hero.scrim]} locations={[0, 0.55, 1]} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
      <View style={{ flex: 1, justifyContent: 'flex-end', padding: 20, gap: 6 }}>
        <LogoMark variant={hero.light ? 'plain' : 'onDark'} size={44} />
        <Text variant="title1" style={{ color: hero.text }}>{title}</Text>
        <Text variant="footnote" style={{ color: hero.textSecondary }}>
          iSangha · Together in Wisdom · {updated}
        </Text>
      </View>
    </View>
  );
}
