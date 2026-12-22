import { type ReactNode } from 'react';
import { View, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { withSpring, withTiming } from 'react-native-reanimated';
import { Text } from '@isangha/ui';
import { useTheme } from '../../lib/theme';
import { PIXEL } from '../../lib/cinematic';
import { LogoMark } from '../brand/LogoMark';
import { TextReveal } from '../motion/TextReveal';

export interface ChatMessageBubbleProps {
  mine: boolean;
  children: ReactNode;
  style?: ViewStyle;
  /** Coach lotus avatar for incoming bubbles (storyboard chat). */
  showAvatar?: boolean;
  reveal?: boolean;
}

/** Storyboard bubble: gradient mine, glass theirs, lotus avatar, soft tail radius. */
export function ChatMessageBubble({ mine, children, style, showAvatar = !mine, reveal = false }: ChatMessageBubbleProps) {
  const { colors, radius, motion, reduceMotion } = useTheme();
  const bubble: ViewStyle = {
    maxWidth: '82%',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: radius.xl,
    borderBottomRightRadius: mine ? 6 : radius.xl,
    borderBottomLeftRadius: mine ? radius.xl : 6,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: mine ? 'rgba(255,255,255,0.22)' : (colors.glassBorder as string),
    backgroundColor: mine ? (colors.accent as string) : (colors.glassFillStrong as string),
    ...PIXEL.navyShadowSoft,
    ...style,
  };
  const inner = (
    <>
      {mine ? (
        <LinearGradient colors={['#3D6BE0', '#305DC7', '#126B43']} start={{x:0,y:0}} end={{x:1,y:1}} style={{position:'absolute',top:0,left:0,right:0,bottom:0}} pointerEvents="none" />
      ) : (
        <LinearGradient colors={['rgba(255,255,255,0.16)','rgba(255,255,255,0)']} style={{position:'absolute',top:0,left:0,right:0,height:28}} pointerEvents="none" />
      )}
      {typeof children === 'string' ? (
        reveal && !mine ? <TextReveal text={children} /> : <Text variant="body" style={mine ? { color: '#FFFFFF' } : undefined}>{children}</Text>
      ) : children}
    </>
  );
  const row = (
    <View style={{ flexDirection:'row', alignItems:'flex-end', gap:8, alignSelf: mine?'flex-end':'flex-start', maxWidth:'92%' }}>
      {showAvatar && !mine ? (
        <View style={{ width:28, height:28, borderRadius:14, overflow:'hidden', borderWidth:1, borderColor:'rgba(255,255,255,0.25)', backgroundColor:'#0F1E4B', alignItems:'center', justifyContent:'center' }} accessible={false}>
          <LogoMark size={20} variant="onDark" />
        </View>
      ) : null}
      <View style={bubble}>{inner}</View>
    </View>
  );
  if (reduceMotion) return row;
  return (
    <Animated.View entering={() => { 'worklet'; return { initialValues:{opacity:0,transform:[{translateY:8},{scale:0.96}]}, animations:{opacity:withTiming(1,{duration:160}),transform:[{translateY:withSpring(0,motion.spring.snappy)},{scale:withSpring(1,motion.spring.snappy)}]} }; }}>
      {row}
    </Animated.View>
  );
}
