import { Image } from 'expo-image';
import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import colors from '@/colors.json';
import { Button, Icon, Sprig, Tap } from '@/components/controls';
import { ScanRow } from '@/components/ScanPreview';
import { useScans } from '@/utils/scans';

const history = () => router.navigate('/history');

function Hero() {
  const { width, fontScale } = useWindowDimensions();
  const compact = width < 380;
  const stacked = fontScale > 1.02 || width < 350;
  const titleSize = Math.min(38, (width - 40) * 0.089);
  return (
    <View className="rounded-[26px] bg-linen overflow-hidden">
      <View style={stacked ? { height: 170 } : StyleSheet.absoluteFill}>
        <Image
          source={require('../../../assets/monstera.jpg')}
          style={StyleSheet.absoluteFill}
          contentPosition={stacked ? 'center' : 'bottom'}
          accessible
          accessibilityLabel="Monstera in afternoon sunlight"
        />
      </View>
      <View
        style={{
          paddingHorizontal: compact ? 20 : 24,
          paddingVertical: 18,
          minHeight: stacked ? undefined : Math.min(332, (width - 40) * 0.74),
          justifyContent: 'center',
          alignItems: 'flex-start',
        }}
      >
        <Text
          maxFontSizeMultiplier={1.55}
          accessibilityRole="header"
          className="font-display text-ink tracking-[-1px]"
          style={{ fontSize: titleSize, lineHeight: titleSize * 1.14 }}
        >
          {stacked ? 'What’s this plant?' : 'What’s\nthis plant?'}
        </Text>
        <Text
          maxFontSizeMultiplier={2}
          className="font-medium text-ink mt-3 mb-5"
          style={{ fontSize: compact ? 16 : 17, lineHeight: 22 }}
        >
          {stacked ? 'Identify plants and check toxicity.' : 'Identify plants and\ncheck toxicity.'}
        </Text>
        <Button icon="camera" label="Scan a plant" onPress={() => router.navigate('/scan')} />
      </View>
    </View>
  );
}

export default function Home() {
  const { top, bottom } = useSafeAreaInsets();
  const { scans } = useScans();
  const { fontScale } = useWindowDimensions();
  return (
    <ScrollView
      className="flex-1 bg-cream"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingTop: top + 4, paddingBottom: bottom + 8, paddingHorizontal: 20 }}
    >
      <View className="flex-row justify-center items-center gap-[6px] mb-4">
        <Sprig />
        <Text maxFontSizeMultiplier={1.4} className="font-display text-[34px] tracking-[-1.4px] text-ink">
          Folia
        </Text>
      </View>
      <Hero />
      <View className="flex-row items-center justify-between mt-4 flex-wrap">
        <Text
          maxFontSizeMultiplier={1.55}
          accessibilityRole="header"
          className="text-ink text-[24px] tracking-[-0.6px] font-display"
        >
          {scans.length ? 'Recent scans' : 'For a clearer photo'}
        </Text>
        {!!scans.length && (
          <Tap
            onPress={history}
            hitSlop={8}
            accessibilityLabel="View all scans"
            contentStyle={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44 }}
          >
            <Text maxFontSizeMultiplier={1.75} className="font-strong text-[16px] text-forest">
              View all
            </Text>
            <Icon name="arrow" size={17} color={colors.forest} />
          </Tap>
        )}
      </View>
      {scans.slice(0, 3).map((scan, index) => (
        <View key={scan.id}>
          {index > 0 && (
            <View
              className="bg-line"
              style={{ height: StyleSheet.hairlineWidth, marginLeft: fontScale > 1.2 ? 0 : 98 }}
            />
          )}
          <ScanRow scan={scan} />
        </View>
      ))}
      {!scans.length && (
        <View className="gap-5 mt-5">
          <PhotoTip
            icon="leaf"
            title="Start with a leaf"
            detail="Use daylight and keep the edges in focus."
          />
          <PhotoTip
            icon="flower"
            title="Look for flowers or fruit"
            detail="A close-up can help tell similar plants apart."
          />
          <PhotoTip icon="frame" title="Step back" detail="Show the shape of the whole plant." />
        </View>
      )}
    </ScrollView>
  );
}

function PhotoTip({
  icon,
  title,
  detail,
}: {
  icon: 'leaf' | 'flower' | 'frame';
  title: string;
  detail: string;
}) {
  return (
    <View className="flex-row items-center gap-4" accessible accessibilityLabel={title + '. ' + detail}>
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        className="w-12 h-12 rounded-full items-center justify-center bg-sage"
      >
        <Icon name={icon} size={23} color={colors.forest} />
      </View>
      <View className="flex-1 gap-1">
        <Text className="font-bold text-[18px] text-ink tracking-[-0.3px]">{title}</Text>
        <Text className="font-body text-[16px] leading-[21px] text-moss">{detail}</Text>
      </View>
    </View>
  );
}
