import { router } from 'expo-router';
import { SymbolView, type AndroidSymbol, type SFSymbol } from 'expo-symbols';
import { useState, type ReactNode } from 'react';
import { Pressable, Text, View, type PressableProps, type ViewStyle } from 'react-native';
import Animated, { cubicBezier, useReducedMotion } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import colors from '@/colors.json';

const symbols = {
  camera: ['camera', 'photo_camera'],
  back: ['arrow.left', 'arrow_back'],
  next: ['chevron.right', 'chevron_right'],
  arrow: ['arrow.right', 'arrow_forward'],
  close: ['xmark', 'close'],
  trash: ['trash', 'delete'],
  plus: ['plus', 'add'],
  flash: ['bolt.fill', 'flash_on'],
  noFlash: ['bolt.slash', 'flash_off'],
  gallery: ['photo.on.rectangle', 'photo_library'],
  likely: ['checkmark.circle.fill', 'check_circle'],
  possible: ['circle.lefthalf.filled', 'contrast'],
  unsure: ['questionmark.circle', 'help'],
  leaf: ['leaf', 'eco'],
  flower: ['camera.macro', 'local_florist'],
  frame: ['viewfinder', 'crop_free'],
  info: ['info.circle', 'info'],
  warning: ['exclamationmark.triangle.fill', 'warning'],
  external: ['arrow.up.right', 'north_east'],
  phone: ['phone.fill', 'call'],
  people: ['person', 'person'],
  dogs: ['dog', 'pets'],
  cats: ['cat', 'pets'],
  expand: ['arrow.up.left.and.arrow.down.right', 'open_in_full'],
  lock: ['lock', 'lock'],
  retry: ['arrow.clockwise', 'refresh'],
} satisfies Record<string, [SFSymbol, AndroidSymbol]>;

export type IconName = keyof typeof symbols;

export function Icon({
  name,
  size = 22,
  color = colors.ink,
}: {
  name: IconName;
  size?: number;
  color?: string;
}) {
  const [ios, android] = symbols[name];
  return (
    <SymbolView name={{ ios, android }} size={size} weight="medium" tintColor={color} accessible={false} />
  );
}

export function Sprig({ size = 38 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40" accessible={false}>
      <Path d="M15.3 28.5C2.4 25.4 4 15.6 3.3 10.2c10.5 2.5 15.8 7.4 13.8 17.6Z" fill={colors.olive} />
      <Path d="M17.8 22C16.8 8.8 24.7 5.5 36 2c.6 10.5-3 19.4-16.8 20.5Z" fill={colors.forest} />
      <Path d="M16.9 34.4C20.4 25.4 27 23 37 24c-3.3 9.7-12.2 12.8-20.1 10.4Z" fill={colors.olive} />
      <Path
        fill="none"
        d="M15.9 38c.8-12.9 1.3-18.6 12.9-28.3M16.6 30.4 10 18M16.8 34l12.6-5.6"
        stroke={colors.forest}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <Path
        fill="none"
        d="M19.1 22.5q2.8-6.8 10.1-12.8M15.4 28.7Q14 24 9.8 18M18 34q5.2-3.8 11.4-5.6"
        stroke={colors.cream}
        strokeWidth="1.2"
      />
    </Svg>
  );
}

type TapProps = Omit<PressableProps, 'children' | 'style'> & {
  children: ReactNode;
  style?: ViewStyle;
  contentStyle?: ViewStyle;
};

export function Tap({ children, contentStyle, accessibilityRole = 'button', ...props }: TapProps) {
  const [pressed, setPressed] = useState(false);
  const reduce = useReducedMotion();
  return (
    <Pressable
      accessibilityRole={accessibilityRole}
      pressRetentionOffset={16}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      {...props}
    >
      <Animated.View
        style={[
          contentStyle,
          {
            opacity: props.disabled ? 0.52 : pressed ? 0.78 : 1,
            transform: [{ scale: pressed && !reduce ? 0.97 : 1 }],
            transitionProperty: ['transform', 'opacity'],
            transitionDuration: '120ms',
            transitionTimingFunction: cubicBezier(0.23, 1, 0.32, 1),
          },
        ]}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
}

type ActionProps = {
  icon: IconName;
  label: string;
  onPress: () => void;
  disabled?: boolean;
};

export function CircleButton({
  icon,
  label,
  onPress,
  tone = 'plain',
  disabled,
}: ActionProps & {
  tone?: 'plain' | 'light' | 'dark' | 'delete';
}) {
  return (
    <Tap
      onPress={onPress}
      accessibilityLabel={label}
      hitSlop={5}
      disabled={disabled}
      contentStyle={{
        width: 44,
        height: 44,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 22,
        backgroundColor: tone === 'dark' ? '#11231699' : tone === 'plain' ? '#EFEAD9' : '#FFFDF7EA',
      }}
    >
      <Icon
        name={icon}
        size={21}
        color={tone === 'dark' ? colors.paper : tone === 'delete' ? colors.alert : colors.ink}
      />
    </Tap>
  );
}

export function Button({
  label,
  icon,
  onPress,
  disabled,
  light = false,
}: ActionProps & { light?: boolean }) {
  const tint = light ? colors.pine : colors.paper;
  return (
    <Tap
      accessibilityLabel={label}
      onPress={onPress}
      disabled={disabled}
      contentStyle={{
        minHeight: 54,
        paddingHorizontal: 22,
        paddingVertical: 12,
        borderRadius: 40,
        backgroundColor: light ? colors.paper : colors.forest,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
      }}
    >
      <Icon name={icon} color={tint} size={23} />
      <Text
        maxFontSizeMultiplier={1.7}
        className="shrink font-bold text-[17px] text-center"
        style={{ color: tint }}
      >
        {label}
      </Text>
    </Tap>
  );
}

export function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

export function Notice({ children }: { children: string }) {
  return (
    <View className="flex-row items-start gap-3 rounded-2xl bg-honey p-4">
      <Icon name="info" size={20} color={colors.amber} />
      <Text
        maxFontSizeMultiplier={2.3}
        className="flex-1 font-medium text-[15px] leading-[21px] text-amber"
      >
        {children}
      </Text>
    </View>
  );
}
