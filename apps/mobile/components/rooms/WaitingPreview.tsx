import { View } from 'react-native';
import { Avatar, GlassSurface, Text } from '@isangha/ui';
import { CoverArt } from '../ui/CoverArt';
import { useTheme } from '../../lib/theme';

type Props = {
  displayName: string;
  cameraOn: boolean;
  width: number;
  maxHeight: number;
};

export function WaitingPreview({ displayName, cameraOn, width, maxHeight }: Props) {
  const { radius, immersive } = useTheme();
  const h = Math.min(width * (4 / 3), maxHeight);
  return (
    <GlassSurface level="immersive" radius="xxl" padding={0} style={{ width, height: h, alignSelf: 'center' }}>
      {cameraOn ? (
        <CoverArt variant="night" height={h} radius={radius.xxl} style={{ width: '100%' }}>
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 16 }}>
            <Text variant="footnote" style={{ color: immersive.textSecondary as string }}>
              Demo preview — not your camera
            </Text>
          </View>
        </CoverArt>
      ) : (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 24 }}>
          <Avatar name={displayName} size="xl" variant="immersive" decorative={false} />
          <Text variant="headline" style={{ color: immersive.text as string }}>
            {displayName}
          </Text>
          <Text variant="footnote" tone="secondary">
            Camera off — that's completely fine
          </Text>
        </View>
      )}
    </GlassSurface>
  );
}