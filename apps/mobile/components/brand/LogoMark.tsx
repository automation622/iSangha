import { Image, StyleSheet, View, type ViewStyle } from 'react-native';

type Props = { size?: number; style?: ViewStyle };

export function LogoMark({ size = 40, style }: Props) {
  return (
    <View style={[styles.wrap, { width: size, height: size, borderRadius: size * 0.22 }, style]}>
      <Image
        source={require('../../assets/icon.png')}
        style={{ width: size, height: size, borderRadius: size * 0.22 }}
        accessibilityLabel="iSangha"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    shadowColor: '#305DC7',
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
});