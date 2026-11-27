import { View, type ViewProps } from 'react-native';
import { useTheme } from '../theme';
export interface DividerProps { inset?: number; style?: ViewProps['style']; }
export function Divider({ inset = 0, style }: DividerProps) {
  const { colors } = useTheme();
  return <View style={[{ height: 1, backgroundColor: colors.separator as string, marginLeft: inset, marginRight: inset }, style]} />;
}
