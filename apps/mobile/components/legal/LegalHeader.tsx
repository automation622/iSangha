import { Image, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Text } from '@isangha/ui';
import { LogoMark } from '../brand/LogoMark';
import { cinematic, NAVY_SCRIM } from '../../lib/cinematic';
import { useTheme } from '../../lib/theme';

/** Cinematic brand header for legal screens: hero dawn, vector lotus, tagline. */
export function LegalHeader({ title, updated }: { title: string; updated: string }) {
  const { radius } = useTheme();
  return (
    <View style={{ height: 220, borderRadius: radius.xxl, overflow: 'hidden' }}>
      <Image
        source={cinematic.heroDawn}
        resizeMode="cover"
        style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, width: '100%', height: '100%' }}
        accessibilityIgnoresInvertColors
      />
      <LinearGradient colors={[...NAVY_SCRIM]} locations={[0, 0.55, 1]} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
      <View style={{ flex: 1, justifyContent: 'flex-end', padding: 20, gap: 6 }}>
        <LogoMark variant="onDark" size={44} />
        <Text variant="title1" style={{ color: '#FFFFFF' }}>{title}</Text>
        <Text variant="footnote" style={{ color: 'rgba(255,255,255,0.85)' }}>
          iSangha · Together in Wisdom · {updated}
        </Text>
      </View>
    </View>
  );
}
