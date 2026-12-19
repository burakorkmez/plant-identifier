import { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, Tap } from './controls';
import { PlantPhoto } from './ScanPreview';
import colors from '@/colors.json';
import type { Photo } from '@/types';

export function Viewfinder() {
  const { width, height } = useWindowDimensions();
  const [available, setAvailable] = useState(height);
  const size = Math.max(0, Math.min(width - 80, height * 0.37, available - 32));
  return (
    <View
      pointerEvents="none"
      className="items-center justify-center flex-1"
      onLayout={(event) => setAvailable(event.nativeEvent.layout.height)}
    >
      <View style={{ width: size, aspectRatio: 1, opacity: size < 100 ? 0 : 1 }}>
        {[0, 1, 2, 3].map((i) => (
          <View
            key={i}
            style={[
              styles.corner,
              {
                top: i < 2 ? 0 : undefined,
                bottom: i >= 2 ? 0 : undefined,
                left: i % 2 === 0 ? 0 : undefined,
                right: i % 2 === 1 ? 0 : undefined,
                transform: [{ rotate: `${[0, 90, 270, 180][i]}deg` }],
              },
            ]}
          />
        ))}
      </View>
    </View>
  );
}

interface StripProps {
  photos: Photo[];
  scanId: string;
  remove: (i: number) => void;
  choose: () => void;
  busy: boolean;
}

export function PhotoStrip({ photos, scanId, remove, choose, busy }: StripProps) {
  return (
    <View className="flex-row gap-4 self-center">
      {[0, 1, 2].map((i) => {
        const photo = photos[i];
        const active = photos.length === i;
        if (photo)
          return (
            <Tap
              key={i}
              onPress={() => remove(i)}
              disabled={busy}
              accessibilityLabel={`Remove photo ${i + 1}`}
            >
              <View className="rounded-[14px] border-2 border-paper overflow-hidden w-[60px] h-[60px]">
                <PlantPhoto photo={photo} scanId={scanId} label={`Scan photo ${i + 1}`} />
              </View>
              <View className="absolute -top-[5px] -right-[5px] rounded-full bg-paper w-5 h-5 items-center justify-center">
                <Icon name="close" size={12} />
              </View>
            </Tap>
          );
        return (
          <Tap
            key={i}
            onPress={choose}
            disabled={busy}
            accessibilityLabel={`Add photo ${i + 1}`}
            contentStyle={{
              width: 60,
              height: 60,
              borderRadius: 14,
              alignItems: 'center',
              justifyContent: 'center',
              borderStyle: 'dashed',
              borderWidth: 1.5,
              borderColor: active ? colors.paper : '#FFFFFF66',
              backgroundColor: '#FFFFFF12',
            }}
          >
            <Icon name="plus" size={20} color={active ? colors.paper : '#FFFFFF88'} />
          </Tap>
        );
      })}
    </View>
  );
}

export function CameraDock({
  capture,
  identify,
  ready,
  ...strip
}: StripProps & {
  capture: () => void;
  identify: () => void;
  ready: boolean;
}) {
  const { bottom } = useSafeAreaInsets();
  const { fontScale, width } = useWindowDimensions();
  const max = strip.photos.length === 3;
  const canIdentify = strip.photos.length > 0 && !strip.busy;
  return (
    <View
      className="px-5"
      style={{
        paddingBottom: Math.max(bottom, 22) + (strip.scanId ? 0 : 20),
        paddingTop: 24,
        backgroundColor: '#10241B',
      }}
    >
      <PhotoStrip {...strip} />
      {strip.photos.length > 0 && (
        <Text className="text-paper font-body text-[13px] text-center mt-3">
          Identify sends these photos to OpenAI.
        </Text>
      )}
      <View className="flex-row items-center mt-6">
        <Tap
          onPress={strip.choose}
          disabled={max || strip.busy}
          accessibilityLabel="Choose a photo"
          style={{ flex: 1 }}
          contentStyle={{ alignItems: 'center', gap: 4, minHeight: 48 }}
        >
          <Icon name="gallery" size={26} color={colors.paper} />
          <Text maxFontSizeMultiplier={1.4} className="text-paper font-medium text-[14px]">
            Photos
          </Text>
        </Tap>
        <Tap
          onPress={capture}
          disabled={max || strip.busy || !ready}
          accessibilityLabel="Take a photo"
          style={{ flex: 1, alignItems: 'center' }}
          contentStyle={{
            width: 78,
            height: 78,
            borderRadius: 39,
            borderColor: colors.paper,
            borderWidth: 3,
            padding: 5,
          }}
        >
          <View className="flex-1 bg-paper rounded-full items-center justify-center">
            {strip.busy && <ActivityIndicator color={colors.forest} />}
          </View>
        </Tap>
        <Tap
          onPress={identify}
          accessibilityLabel="Identify"
          disabled={!canIdentify}
          style={{ flex: 1 }}
          contentStyle={{
            alignSelf: 'center',
            paddingHorizontal: fontScale > 1.05 ? 6 : width < 380 ? 12 : 18,
            justifyContent: 'center',
            minHeight: 48,
            borderRadius: 32,
            backgroundColor: '#DDEBBE',
          }}
        >
          <Text maxFontSizeMultiplier={1.35} className="text-pine font-bold text-[17px]">
            Identify
          </Text>
        </Tap>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  corner: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderTopLeftRadius: 23,
    borderLeftWidth: 3,
    borderTopWidth: 3,
    borderColor: colors.paper,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.24,
    shadowRadius: 3,
  },
});
