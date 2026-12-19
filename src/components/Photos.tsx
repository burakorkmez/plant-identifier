import { type ComponentRef, useRef, useState } from 'react';
import { Modal, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CircleButton, Icon, Tap } from './controls';
import { PlantPhoto } from './ScanPreview';
import type { Scan } from '@/types';
import colors from '@/colors.json';

export default function Photos({ scan, photoHeight }: { scan: Scan; photoHeight: number }) {
  const { width } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const gallery = useRef<ComponentRef<typeof ScrollView>>(null);
  const [expanded, setExpanded] = useState(false);
  const [page, setPage] = useState(0);
  const index = Math.min(page, scan.photos.length - 1);

  return (
    <View style={{ height: photoHeight }} className="bg-pine">
      <ScrollView
        ref={gallery}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / width))}
      >
        {scan.photos.map((photo, i) => (
          <Tap
            key={i}
            accessibilityLabel={`Expand photo ${i + 1} of ${scan.photos.length}`}
            onPress={() => {
              setPage(i);
              setExpanded(true);
            }}
            contentStyle={{ width, height: photoHeight }}
          >
            <PlantPhoto photo={photo} scanId={scan.id} label={`Scan photo ${i + 1}`} />
          </Tap>
        ))}
      </ScrollView>
      <View
        className="absolute bottom-[44px] right-5 rounded-full bg-black/50 flex-row items-center gap-2 px-3 py-2"
        pointerEvents="none"
      >
        {scan.photos.length > 1 && (
          <Text className="text-paper font-strong text-[13px]">
            {index + 1} / {scan.photos.length}
          </Text>
        )}
        <Icon name="expand" size={16} color={colors.paper} />
      </View>
      <Modal
        visible={expanded}
        onRequestClose={() => setExpanded(false)}
        animationType={reduced ? 'none' : 'fade'}
      >
        <View className="flex-1 bg-black">
          <PlantPhoto
            photo={scan.photos[index]}
            label={`Scan photo ${index + 1}`}
            scanId={scan.id}
            contain
          />
          <View className="absolute right-5" style={{ top: top + 8 }}>
            <CircleButton
              label="Close photo"
              icon="close"
              tone="light"
              onPress={() => setExpanded(false)}
            />
          </View>
          {scan.photos.length > 1 && (
            <View className="absolute flex-row gap-3 self-center" style={{ bottom: bottom + 12 }}>
              {scan.photos.map((photo, i) => (
                <Tap
                  key={i}
                  accessibilityLabel={`Photo ${i + 1}`}
                  accessibilityState={{ selected: i === index }}
                  onPress={() => {
                    setPage(i);
                    gallery.current?.scrollTo({ x: i * width, animated: false });
                  }}
                  contentStyle={{
                    width: 60,
                    height: 60,
                    borderRadius: 12,
                    overflow: 'hidden',
                    borderWidth: 2,
                    borderColor: i === index ? colors.paper : 'transparent',
                  }}
                >
                  <PlantPhoto photo={photo} scanId={scan.id} label={`Photo ${i + 1}`} />
                </Tap>
              ))}
            </View>
          )}
        </View>
      </Modal>
    </View>
  );
}
