import { router, useIsFocused, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ScrollView, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedReaction,
  useAnimatedRef,
  useAnimatedStyle,
  useScrollOffset,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import colors from '@/colors.json';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, CircleButton, goBack, Notice } from '@/components/controls';
import Photos from '@/components/Photos';
import { ConfidenceLabel } from '@/components/ScanPreview';
import { SafetyNote, Toxicity } from '@/components/Toxicity';
import type { Match } from '@/types';
import { useScans } from '@/utils/scans';

const explanations = {
  likely: 'Your photos closely match this plant. Check the details before relying on it.',
  possible: 'This could be right, but similar plants are hard to tell apart.',
  unsure: 'Add a clear photo of a leaf, flower or fruit to narrow it down.',
};

function PlantName({ match, primary = false }: { match: Match; primary?: boolean }) {
  return (
    <View>
      <View className="flex-row items-center justify-between gap-x-2 gap-y-1 flex-wrap">
        <Text
          maxFontSizeMultiplier={1.5}
          accessibilityRole="header"
          className="font-display text-ink tracking-[-0.8px]"
          style={{ fontSize: primary ? 32 : 24 }}
        >
          {match.common}
        </Text>
        <View>
          <ConfidenceLabel level={match.confidence} />
        </View>
      </View>
      <Text maxFontSizeMultiplier={1.9} className="font-latin text-moss text-[17px] mt-1">
        {match.scientific}
      </Text>
    </View>
  );
}

export default function Results() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { scans, confirmDelete } = useScans();
  const focused = useIsFocused();
  const { top, bottom } = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const photoHeight = Math.min(width * 1.1, height * 0.43);
  const scroll = useAnimatedRef<ScrollView>();
  const offset = useScrollOffset(scroll);
  const [compact, setCompact] = useState(false);
  const threshold = photoHeight - top - 88;
  const barStyle = useAnimatedStyle(() => ({
    opacity: interpolate(offset.get(), [threshold - 56, threshold], [0, 1], 'clamp'),
  }));
  useAnimatedReaction(
    () => offset.get() >= threshold - 28,
    (next, previous) => {
      if (next !== previous) scheduleOnRN(setCompact, next);
    },
  );
  const scan = scans.find((item) => item.id === id);
  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, [scan, scroll]);
  if (!scan) {
    return (
      <View className="flex-1 justify-center items-center gap-5">
        <Text className="font-body text-ink text-[18px]">This scan is no longer available.</Text>
        <Button icon="back" label="Go back" onPress={goBack} />
      </View>
    );
  }
  const [first, ...others] = scan.matches;
  const unsure = first?.confidence === 'unsure';
  const addPhoto = (
    <Button
      icon="camera"
      label={!first ? 'Review and identify' : scan.photos.length < 3 ? 'Add another photo' : 'Edit photos'}
      onPress={() => router.push({ pathname: '/scan/[id]', params: { id } })}
    />
  );
  return (
    <View className="flex-1 bg-cream">
      {focused && <StatusBar style={compact ? 'dark' : 'light'} />}
      <Animated.ScrollView
        ref={scroll}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingBottom: bottom + 20 }}
        contentInsetAdjustmentBehavior="never"
      >
        <Photos key={JSON.stringify(scan.photos)} scan={scan} photoHeight={photoHeight} />
        <View className="bg-cream -mt-[28px] rounded-t-[30px] px-5 pt-6 gap-5">
          {scan.unsaved && <Notice>We couldn’t save this scan.</Notice>}
          {!first ? (
            <>
              <Text className="font-display text-[28px] text-ink">Awaiting identification</Text>
              <Text className="font-body text-[17px] text-moss leading-6">
                Your photos are here. Review them before sending them for identification.
              </Text>
              {addPhoto}
            </>
          ) : (
            <>
              {unsure ? (
                <View className="gap-4">
                  <Text
                    maxFontSizeMultiplier={1.5}
                    className="font-display text-[31px] tracking-[-0.8px] text-ink"
                    accessibilityRole="header"
                  >
                    We’re not sure
                  </Text>
                  <Text className="font-body text-[17px] text-moss leading-6">{explanations.unsure}</Text>
                  {addPhoto}
                  {scan.matches.some((match) => match.listing) && (
                    <Notice>
                      At least one possible match has a safety warning. Treat the plant as potentially toxic
                      until identified.
                    </Notice>
                  )}
                  <Text className="font-bold text-[19px] text-ink mt-2">
                    {others.length ? 'It could be one of these' : 'One possibility'}
                  </Text>
                  <PlantName match={first} />
                </View>
              ) : (
                <View className="gap-3">
                  <PlantName match={first} primary />
                  <Text className="font-body text-[17px] text-moss leading-6">
                    {explanations[first.confidence]}
                  </Text>
                </View>
              )}
              <View className="h-px bg-line" />
              <View className="gap-3">
                <Text
                  maxFontSizeMultiplier={1.5}
                  accessibilityRole="header"
                  className="font-display text-[22px] text-ink tracking-[-0.5px]"
                >
                  Toxicity
                </Text>
                <Toxicity match={first} />
              </View>
              {others.length > 0 && (
                <View className="gap-5">
                  {!unsure && (
                    <Text className="font-bold text-[19px] text-ink">Other possible matches</Text>
                  )}
                  {others.map((match) => (
                    <View key={match.scientific} className="gap-3">
                      <PlantName match={match} />
                      <Toxicity match={match} />
                    </View>
                  ))}
                </View>
              )}
              <SafetyNote />
              {!unsure && addPhoto}
            </>
          )}
        </View>
      </Animated.ScrollView>
      <View
        className="absolute top-0 left-0 right-0 flex-row items-center justify-between px-5 pb-2"
        pointerEvents="box-none"
        style={{ paddingTop: top + 8 }}
      >
        <Animated.View
          pointerEvents="none"
          style={[
            {
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: 0,
              right: 0,
              backgroundColor: colors.cream,
              borderBottomWidth: 0.5,
              borderColor: colors.line,
            },
            barStyle,
          ]}
        />
        <CircleButton label="Back" icon="back" tone={compact ? 'plain' : 'light'} onPress={goBack} />
        {compact && (
          <Text className="font-display text-ink text-[21px]" maxFontSizeMultiplier={1.4}>
            Scan result
          </Text>
        )}
        <CircleButton
          label="Delete scan"
          icon="trash"
          tone={compact ? 'plain' : 'light'}
          onPress={() => confirmDelete(scan, goBack)}
        />
      </View>
    </View>
  );
}
