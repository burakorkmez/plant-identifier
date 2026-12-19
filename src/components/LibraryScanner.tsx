import type { ComponentProps } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import colors from '@/colors.json';
import { Button, CircleButton, Icon, Tap } from './controls';
import { PhotoStrip } from './ScannerControls';
import { PlantPhoto } from './ScanPreview';

type Props = ComponentProps<typeof PhotoStrip> & {
  denied: boolean;
  hint: string;
  close: () => void;
  identify: () => void;
};

export function LibraryScanner({ denied, hint, close, identify, ...strip }: Props) {
  const { top, bottom } = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const { photos, choose, busy, scanId } = strip;
  const current = photos.at(-1);
  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        flexGrow: 1,
        paddingTop: top + 8,
        paddingHorizontal: 20,
        paddingBottom: Math.max(bottom, 22) + (scanId ? 0 : 20),
      }}
    >
      <View className="flex-row justify-between items-center gap-2">
        <CircleButton icon="close" label="Close scanner" tone="dark" onPress={close} />
        <Text className="font-display text-[23px] tracking-[-0.5px] text-paper">Plant scanner</Text>
        <CircleButton
          icon="info"
          label="Photo tips"
          tone="dark"
          onPress={() =>
            Alert.alert(
              'Photograph one plant',
              'Start with a leaf in daylight. Add a flower, fruit or wider view if you can. Tap a thumbnail to remove it.',
            )
          }
        />
      </View>
      <View className="flex-1 justify-center gap-5 py-6">
        {current ? (
          <>
            <View className="rounded-[28px] overflow-hidden bg-black/20" style={{ height: height * 0.34 }}>
              <PlantPhoto photo={current} scanId={scanId} label="Selected photo" contain />
            </View>
            <Text
              className="text-paper text-center font-strong text-[17px]"
              accessibilityLiveRegion="polite"
            >
              {hint}
            </Text>
            <PhotoStrip {...strip} />
          </>
        ) : (
          <>
            <Tap accessibilityLabel="Open photo library" onPress={choose} disabled={busy}>
              <View
                className="rounded-[30px] bg-white/5 border border-dashed border-white/40 items-center justify-center gap-5 px-6 py-8"
                style={{ minHeight: height * 0.36 }}
              >
                <View className="bg-sage w-[76px] h-[76px] items-center justify-center rounded-full">
                  {busy ? (
                    <ActivityIndicator color={colors.forest} />
                  ) : (
                    <Icon name="gallery" color={colors.forest} size={34} />
                  )}
                </View>
                <View className="gap-2">
                  <Text className="text-paper text-center font-display text-[26px] tracking-[-0.5px]">
                    {denied ? 'Camera access is off' : hint}
                  </Text>
                  <Text className="text-paper/85 text-center font-body text-[17px] leading-6">
                    {denied
                      ? 'Allow camera access to photograph a plant, or choose a photo from your library.'
                      : 'Choose up to three views of one plant. Natural light helps show fine details.'}
                  </Text>
                </View>
              </View>
            </Tap>
            {denied && (
              <Button label="Open settings" icon="external" onPress={() => Linking.openSettings()} />
            )}
          </>
        )}
      </View>
      <View className="gap-4">
        <Text className="font-body text-center text-[14px] text-paper/85">
          Identify sends your selected photos to OpenAI.
        </Text>
        {current ? (
          <Button label="Identify" icon="leaf" disabled={busy} onPress={identify} light />
        ) : (
          <Button label="Choose a photo" icon="plus" disabled={busy} onPress={choose} light />
        )}
      </View>
    </ScrollView>
  );
}
